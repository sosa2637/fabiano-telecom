import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { code, subtotal } = await req.json();

    if (!code) {
      return NextResponse.json({ valid: false, error: "Veuillez entrer un code promo." }, { status: 400 });
    }

    const promo = await prisma.promoCode.findUnique({
      where: { code: code.toUpperCase().trim() },
    });

    if (!promo || !promo.isActive) {
      return NextResponse.json({ valid: false, error: "Code promo invalide ou inactif." }, { status: 404 });
    }

    if (promo.maxUsage && promo.usageCount >= promo.maxUsage) {
      return NextResponse.json({ valid: false, error: "Ce code promo a atteint sa limite d'utilisation." }, { status: 400 });
    }

    if (subtotal && subtotal < promo.minSpend) {
      return NextResponse.json(
        {
          valid: false,
          error: `Le montant minimum pour ce code est de ${new Intl.NumberFormat("fr-FR").format(promo.minSpend)} FCFA.`,
        },
        { status: 400 }
      );
    }

    let discountAmount = 0;
    if (promo.discountType === "PERCENTAGE") {
      discountAmount = (subtotal * promo.discountValue) / 100;
    } else {
      discountAmount = promo.discountValue;
    }

    return NextResponse.json({
      valid: true,
      promo: {
        code: promo.code,
        discountType: promo.discountType,
        discountValue: promo.discountValue,
        description: promo.description,
        discountAmount,
      },
    });
  } catch (error) {
    return NextResponse.json({ valid: false, error: "Erreur vérification code promo." }, { status: 500 });
  }
}
