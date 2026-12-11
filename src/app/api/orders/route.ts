import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateOrderNumber } from "@/lib/utils";
import { createOrderConfirmationWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

const PAYMENT_METHODS = new Set([
  "MOMO",
  "ORANGE_MONEY",
  "CASH_ON_DELIVERY",
  "BANK_TRANSFER",
  "IN_STORE",
]);
const DELIVERY_TYPES = new Set([
  "STORE_PICKUP",
  "YAOUNDE_DELIVERY",
  "REGIONAL_SHIPPING",
]);

class OrderError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "OrderError";
    this.status = status;
  }
}

function cleanText(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim();
  return cleaned.length > 0 && cleaned.length <= maxLength ? cleaned : null;
}

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new OrderError("Données de commande invalides.");
    }

    const data = body as Record<string, any>;
    const custData = data.customer;
    const fullName = cleanText(custData?.fullName, 120);
    const phone = cleanText(custData?.phone, 32);
    const city = cleanText(custData?.city, 100);
    const district = cleanText(custData?.district, 100);
    const address = cleanText(custData?.address, 300);
    const whatsapp = cleanText(custData?.whatsapp, 32) || phone;
    const email = cleanText(custData?.email, 254);
    const deliveryType = cleanText(data.deliveryType, 40) || "YAOUNDE_DELIVERY";
    const paymentMethod = cleanText(data.paymentMethod, 40) || "MOMO";
    const deliveryZoneId = cleanText(data.deliveryZoneId, 100);
    const promoCode = cleanText(data.promoCode, 40)?.toUpperCase() || null;
    const notes = cleanText(data.notes, 1000);

    if (!fullName || !phone || !city) {
      throw new OrderError("Veuillez renseigner votre nom, téléphone et ville de livraison.");
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new OrderError("Veuillez fournir une adresse e-mail valide.");
    }
    if (!DELIVERY_TYPES.has(deliveryType)) {
      throw new OrderError("Mode de livraison invalide.");
    }
    if (!PAYMENT_METHODS.has(paymentMethod)) {
      throw new OrderError("Mode de paiement invalide.");
    }

    if (!Array.isArray(data.items) || data.items.length === 0 || data.items.length > 20) {
      throw new OrderError("Votre panier est vide ou contient trop d'articles.");
    }

    // Regrouper les lignes identiques évite de contourner le contrôle de stock.
    const normalizedItems: Array<{ productId: string; quantity: number; variantName: string | null }> = [];
    const quantitiesByProduct = new Map<string, number>();
    for (const item of data.items) {
      const productId = cleanText(item?.productId, 100);
      const quantity = Number(item?.quantity);
      const variantName = cleanText(item?.variantName, 120);
      if (!productId || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 20) {
        throw new OrderError("Un article du panier contient une quantité ou une référence invalide.");
      }
      const nextQuantity = (quantitiesByProduct.get(productId) || 0) + quantity;
      if (nextQuantity > 20) {
        throw new OrderError("La quantité maximale autorisée par produit est de 20 unités.");
      }
      quantitiesByProduct.set(productId, nextQuantity);
      normalizedItems.push({ productId, quantity, variantName });
    }

    const result = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const orderItemsData: Array<{
        productId: string;
        productName: string;
        productPrice: number;
        quantity: number;
        variantName: string | null;
        total: number;
      }> = [];

      for (const item of normalizedItems) {
        const { productId, quantity, variantName } = item;
        const product = await tx.product.findUnique({ where: { id: productId } });
        if (!product || !product.isActive) {
          throw new OrderError("Un produit de votre panier n'est plus disponible.", 409);
        }

        // Décrément atomique : deux commandes simultanées ne peuvent pas vendre
        // les mêmes dernières unités.
        const stockUpdate = await tx.product.updateMany({
          where: { id: product.id, isActive: true, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (stockUpdate.count !== 1) {
          throw new OrderError(`Stock insuffisant pour : ${product.name}.`, 409);
        }

        const unitPrice = product.isPromo && product.promoPrice && product.promoPrice > 0
          ? product.promoPrice
          : product.price;
        const itemTotal = unitPrice * quantity;
        subtotal += itemTotal;

        orderItemsData.push({
          productId: product.id,
          productName: product.name,
          productPrice: unitPrice,
          quantity,
          variantName,
          total: itemTotal,
        });

        // Maintenir le tableau de stock synchronisé avec le stock produit.
        const remainingStock = product.stock - quantity;
        await tx.stock.upsert({
          where: { productId: product.id },
          update: { quantity: remainingStock },
          create: { productId: product.id, quantity: remainingStock, alertThreshold: 3 },
        });

        await tx.stockMovement.create({
          data: {
            productId: product.id,
            type: "OUT",
            quantity,
            previousStock: product.stock,
            newStock: remainingStock,
            reason: "Vente en ligne (commande client)",
          },
        });
      }

      let shippingFee = 0;
      if (deliveryType === "YAOUNDE_DELIVERY") shippingFee = 1500;
      if (deliveryType === "REGIONAL_SHIPPING") shippingFee = 3000;

      if (deliveryZoneId) {
        const zone = await tx.deliveryZone.findFirst({
          where: { id: deliveryZoneId, isActive: true },
        });
        if (!zone) throw new OrderError("La zone de livraison sélectionnée n'est plus disponible.", 409);
        if (deliveryType === "REGIONAL_SHIPPING") shippingFee = zone.fee;
      }

      let discount = 0;
      if (promoCode) {
        const promo = await tx.promoCode.findUnique({ where: { code: promoCode } });
        const now = new Date();
        const isWithinDates =
          (!promo?.startDate || promo.startDate <= now) &&
          (!promo?.endDate || promo.endDate >= now);
        const hasUsageLeft = !promo?.maxUsage || (promo.usageCount < promo.maxUsage);
        if (!promo || !promo.isActive || !isWithinDates || !hasUsageLeft || subtotal < promo.minSpend) {
          throw new OrderError("Ce code promotionnel est invalide, expiré ou non applicable.");
        }
        discount = promo.discountType === "PERCENTAGE"
          ? (subtotal * promo.discountValue) / 100
          : promo.discountValue;
        discount = Math.min(Math.max(0, discount), subtotal + shippingFee);
        await tx.promoCode.update({
          where: { id: promo.id },
          data: { usageCount: { increment: 1 } },
        });
      }

      const totalAmount = Math.max(0, subtotal + shippingFee - discount);
      let customer = await tx.customer.findFirst({ where: { phone } });
      if (customer?.isBlocked) {
        throw new OrderError("Ce numéro de client a été restreint. Veuillez contacter la boutique.", 403);
      }

      if (!customer) {
        customer = await tx.customer.create({
          data: {
            fullName,
            phone,
            whatsapp,
            email,
            city,
            district,
            address,
            totalOrders: 1,
            totalSpent: totalAmount,
          },
        });
      } else {
        customer = await tx.customer.update({
          where: { id: customer.id },
          data: {
            fullName,
            whatsapp,
            email: email || customer.email,
            city,
            district,
            address,
            totalOrders: { increment: 1 },
            totalSpent: { increment: totalAmount },
          },
        });
      }

      const orderNumber = generateOrderNumber();
      const order = await tx.order.create({
        data: {
          orderNumber,
          customerId: customer.id,
          subtotal,
          shippingFee,
          discount,
          totalAmount,
          status: "PENDING",
          paymentStatus: "PENDING",
          paymentMethod,
          deliveryType,
          promoCode,
          notes,
          items: { create: orderItemsData },
          payments: {
            create: [{
              method: paymentMethod,
              amount: totalAmount,
              status: "PENDING",
              payerPhone: phone,
            }],
          },
          delivery: {
            create: {
              recipientName: fullName,
              recipientPhone: phone,
              city,
              district,
              fullAddress: address || [city, district].filter(Boolean).join(" - "),
              status: "PENDING",
              deliveryZoneId: deliveryZoneId || null,
            },
          },
        },
        include: { items: true, customer: true, delivery: true },
      });

      await tx.notification.create({
        data: {
          title: `Nouvelle commande : #${order.orderNumber}`,
          message: `${fullName} de ${city} a commandé pour ${new Intl.NumberFormat("fr-FR").format(totalAmount)} FCFA.`,
          type: "NEW_ORDER",
          link: "/admin/commandes",
        },
      });

      return order;
    }, { isolationLevel: "Serializable" });

    const whatsappUrl = createOrderConfirmationWhatsAppUrl({
      orderNumber: result.orderNumber,
      customerName: result.customer.fullName,
      totalAmount: result.totalAmount,
      city: result.customer.city,
      paymentMethod: result.paymentMethod,
      items: result.items.map((item) => ({
        productName: item.productName,
        quantity: item.quantity,
        variantName: item.variantName,
      })),
    });

    return NextResponse.json({
      success: true,
      order: {
        id: result.id,
        orderNumber: result.orderNumber,
        totalAmount: result.totalAmount,
        status: result.status,
        paymentStatus: result.paymentStatus,
        paymentMethod: result.paymentMethod,
        whatsappUrl,
      },
    }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof OrderError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    // Une transaction sérialisable peut échouer en cas de commandes simultanées.
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2034") {
      return NextResponse.json(
        { error: "Une commande simultanée est en cours. Veuillez réessayer." },
        { status: 409 }
      );
    }
    console.error("Order creation error:", error);
    return NextResponse.json(
      { error: "Impossible d'enregistrer la commande. Veuillez réessayer." },
      { status: 500 }
    );
  }
}
