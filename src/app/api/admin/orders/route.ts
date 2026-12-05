import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth, logAdminAction } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await requireAdminAuth();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const paymentStatus = searchParams.get("paymentStatus");
    const city = searchParams.get("city");
    const search = searchParams.get("search");

    const where: any = {};
    if (status) where.status = status;
    if (paymentStatus) where.paymentStatus = paymentStatus;
    if (city) where.customer = { city };

    if (search && search.trim() !== "") {
      const q = search.trim();
      where.OR = [
        { orderNumber: { contains: q } },
        { customer: { fullName: { contains: q } } },
        { customer: { phone: { contains: q } } },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        customer: true,
        items: true,
        delivery: { include: { shippingCompany: true } },
        payments: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orders);
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const admin = await requireAdminAuth();
    const body = await req.json();
    const { orderId, status, paymentStatus, trackingNumber, shippingCompanyId, cancellationReason } = body;

    if (!orderId) {
      return NextResponse.json({ error: "orderId requis" }, { status: 400 });
    }

    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { delivery: true, payments: true },
    });

    if (!existingOrder) {
      return NextResponse.json({ error: "Commande introuvable" }, { status: 404 });
    }

    // Update order
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: status || existingOrder.status,
        paymentStatus: paymentStatus || existingOrder.paymentStatus,
        cancellationReason: cancellationReason || existingOrder.cancellationReason,
      },
    });

    // Update delivery if tracking or carrier provided
    if (existingOrder.delivery) {
      await prisma.delivery.update({
        where: { id: existingOrder.delivery.id },
        data: {
          trackingNumber: trackingNumber !== undefined ? trackingNumber : existingOrder.delivery.trackingNumber,
          shippingCompanyId: shippingCompanyId || existingOrder.delivery.shippingCompanyId,
          status: status || existingOrder.delivery.status,
          shippedAt: status === "SHIPPED" ? new Date() : existingOrder.delivery.shippedAt,
          deliveredAt: status === "DELIVERED" ? new Date() : existingOrder.delivery.deliveredAt,
        },
      });
    }

    // Update payment status if modified
    if (paymentStatus && existingOrder.payments.length > 0) {
      await prisma.payment.updateMany({
        where: { orderId: existingOrder.id },
        data: {
          status: paymentStatus,
          verifiedBy: paymentStatus === "PAID" ? admin.name : null,
          verifiedAt: paymentStatus === "PAID" ? new Date() : null,
        },
      });
    }

    await logAdminAction(
      admin.userId,
      "UPDATE_ORDER",
      "Order",
      orderId,
      `Statut passé à ${status || existingOrder.status}, Paiement: ${paymentStatus || existingOrder.paymentStatus}`
    );

    return NextResponse.json(updatedOrder);
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    return NextResponse.json({ error: "Erreur modification commande" }, { status: 500 });
  }
}
