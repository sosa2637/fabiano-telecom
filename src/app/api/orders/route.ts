import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateOrderNumber } from "@/lib/utils";
import { createOrderConfirmationWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

const PAYMENT_METHODS = new Set(["PAYMENT_ON_CONFIRMATION"]);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      customer: custData,
      items,
      deliveryType,
      deliveryZoneId,
      paymentMethod,
      promoCode,
      notes,
    } = body;

    if (!PAYMENT_METHODS.has(paymentMethod)) {
      return NextResponse.json({ error: "Mode de paiement non disponible. Veuillez choisir le paiement à confirmer avec Fabiano Telecom." }, { status: 400 });
    }

    if (!custData?.fullName || !custData?.phone || !custData?.city) {
      return NextResponse.json(
        { error: "Veuillez renseigner votre nom, téléphone et ville de livraison." },
        { status: 400 }
      );
    }

    if (!items || !items.length) {
      return NextResponse.json(
        { error: "Votre panier est vide." },
        { status: 400 }
      );
    }

    // 1. Calculate items total and fetch products
    let subtotal = 0;
    const orderItemsData: any[] = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        return NextResponse.json(
          { error: `Produit introuvable : ${item.name}` },
          { status: 400 }
        );
      }

      const unitPrice = product.promoPrice && product.promoPrice > 0 ? product.promoPrice : product.price;
      const itemTotal = unitPrice * item.quantity;
      subtotal += itemTotal;

      orderItemsData.push({
        productId: product.id,
        productName: product.name,
        productPrice: unitPrice,
        quantity: item.quantity,
        variantName: item.variantName || null,
        total: itemTotal,
      });

      // Update stock
      if (product.stock >= item.quantity) {
        await prisma.product.update({
          where: { id: product.id },
          data: { stock: { decrement: item.quantity } },
        });

        await prisma.stockMovement.create({
          data: {
            productId: product.id,
            type: "OUT",
            quantity: item.quantity,
            previousStock: product.stock,
            newStock: product.stock - item.quantity,
            reason: "Vente en ligne (Commande client)",
          },
        });
      }
    }

    // 2. Shipping fee
    let shippingFee = 0;
    if (deliveryType === "YAOUNDE_DELIVERY") {
      shippingFee = 1500;
    } else if (deliveryType === "REGIONAL_SHIPPING") {
      shippingFee = 3000;
      // If deliveryZoneId provided, use zone fee
      if (deliveryZoneId) {
        const zone = await prisma.deliveryZone.findUnique({ where: { id: deliveryZoneId } });
        if (zone) shippingFee = zone.fee;
      }
    } else if (deliveryType === "STORE_PICKUP") {
      shippingFee = 0;
    }

    // 3. Discount if promo
    let discount = 0;
    if (promoCode) {
      const promo = await prisma.promoCode.findUnique({ where: { code: promoCode.toUpperCase().trim() } });
      if (promo && promo.isActive) {
        if (promo.discountType === "PERCENTAGE") {
          discount = (subtotal * promo.discountValue) / 100;
        } else {
          discount = promo.discountValue;
        }
        await prisma.promoCode.update({
          where: { id: promo.id },
          data: { usageCount: { increment: 1 } },
        });
      }
    }

    const totalAmount = Math.max(0, subtotal + shippingFee - discount);

    // 4. Upsert Customer
    let customer = await prisma.customer.findFirst({
      where: { phone: custData.phone.trim() },
    });

    if (customer && customer.isBlocked) {
      return NextResponse.json(
        {
          error:
            "Ce numéro de client a été restreint. Veuillez contacter notre boutique directement sur WhatsApp (+237 6 95 35 66 40).",
        },
        { status: 403 }
      );
    }

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          fullName: custData.fullName.trim(),
          phone: custData.phone.trim(),
          whatsapp: custData.whatsapp ? custData.whatsapp.trim() : custData.phone.trim(),
          email: custData.email ? custData.email.trim() : null,
          city: custData.city.trim(),
          district: custData.district ? custData.district.trim() : null,
          address: custData.address ? custData.address.trim() : null,
          totalOrders: 1,
          totalSpent: totalAmount,
        },
      });
    } else {
      customer = await prisma.customer.update({
        where: { id: customer.id },
        data: {
          fullName: custData.fullName.trim(),
          whatsapp: custData.whatsapp ? custData.whatsapp.trim() : customer.whatsapp,
          email: custData.email ? custData.email.trim() : customer.email,
          city: custData.city.trim(),
          district: custData.district ? custData.district.trim() : customer.district,
          address: custData.address ? custData.address.trim() : customer.address,
          totalOrders: { increment: 1 },
          totalSpent: { increment: totalAmount },
        },
      });
    }

    // 5. Generate Order Number
    const orderNumber = generateOrderNumber();

    // 6. Create Order
    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerId: customer.id,
        subtotal,
        shippingFee,
        discount,
        totalAmount,
        status: "PENDING",
        paymentStatus: "PENDING",
        paymentMethod: paymentMethod || "PAYMENT_ON_CONFIRMATION",
        deliveryType: deliveryType || "YAOUNDE_DELIVERY",
        promoCode: promoCode || null,
        notes: notes || null,
        items: {
          create: orderItemsData,
        },
        payments: {
          create: [
            {
              method: paymentMethod || "PAYMENT_ON_CONFIRMATION",
              amount: totalAmount,
              status: "PENDING",
              payerPhone: custData.phone.trim(),
            },
          ],
        },
        delivery: {
          create: {
            recipientName: custData.fullName.trim(),
            recipientPhone: custData.phone.trim(),
            city: custData.city.trim(),
            district: custData.district ? custData.district.trim() : null,
            fullAddress: custData.address ? custData.address.trim() : `${custData.city} - ${custData.district || ""}`,
            status: "PENDING",
            deliveryZoneId: deliveryZoneId || null,
          },
        },
      },
      include: {
        items: true,
        customer: true,
        delivery: true,
      },
    });

    // 7. Create Admin Notification
    await prisma.notification.create({
      data: {
        title: `Nouvelle commande : #${order.orderNumber}`,
        message: `${custData.fullName} de ${custData.city} a commandé pour ${new Intl.NumberFormat("fr-FR").format(totalAmount)} FCFA.`,
        type: "NEW_ORDER",
        link: `/admin/commandes`,
      },
    });

    // 8. Generate WhatsApp link for customer
    const whatsappUrl = createOrderConfirmationWhatsAppUrl({
      orderNumber: order.orderNumber,
      customerName: customer.fullName,
      totalAmount: order.totalAmount,
      city: customer.city,
      paymentMethod: order.paymentMethod,
      items: order.items.map((i) => ({
        productName: i.productName,
        quantity: i.quantity,
        variantName: i.variantName,
      })),
    });

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        whatsappUrl,
      },
    });
  } catch (error: any) {
    console.error("Order creation error:", error);
    return NextResponse.json(
      { error: "Impossible d'enregistrer la commande. Veuillez réessayer." },
      { status: 500 }
    );
  }
}
