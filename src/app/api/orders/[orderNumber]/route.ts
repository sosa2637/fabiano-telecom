import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: { orderNumber: string } }
) {
  try {
    const orderNumber = params.orderNumber.trim();

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        customer: {
          select: {
            fullName: true,
            phone: true,
            whatsapp: true,
            city: true,
            district: true,
          },
        },
        items: true,
        delivery: {
          include: {
            shippingCompany: true,
          },
        },
        payments: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Commande introuvable avec ce numéro de référence." },
        { status: 404 }
      );
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("Order lookup error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la recherche de la commande." },
      { status: 500 }
    );
  }
}
