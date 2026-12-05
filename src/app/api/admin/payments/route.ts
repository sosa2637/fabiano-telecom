import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth, logAdminAction } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminAuth();
    const payments = await prisma.payment.findMany({
      include: {
        order: {
          include: {
            customer: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(payments);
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
    const { paymentId, status, transactionRef, notes } = body;

    if (!paymentId) {
      return NextResponse.json({ error: "paymentId requis" }, { status: 400 });
    }

    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: { order: true },
    });

    if (!payment) {
      return NextResponse.json({ error: "Paiement non trouvé" }, { status: 404 });
    }

    const updated = await prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: status || payment.status,
        transactionRef: transactionRef !== undefined ? transactionRef : payment.transactionRef,
        notes: notes !== undefined ? notes : payment.notes,
        verifiedBy: status === "PAID" ? admin.name : payment.verifiedBy,
        verifiedAt: status === "PAID" ? new Date() : payment.verifiedAt,
      },
    });

    // Also update order payment status
    if (status && payment.order) {
      await prisma.order.update({
        where: { id: payment.order.id },
        data: { paymentStatus: status },
      });
    }

    await logAdminAction(
      admin.userId,
      "VERIFY_PAYMENT",
      "Payment",
      paymentId,
      `Paiement passé à ${status}. Ref: ${transactionRef || "N/A"}`
    );

    return NextResponse.json(updated);
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    return NextResponse.json({ error: "Erreur mise à jour paiement" }, { status: 500 });
  }
}
