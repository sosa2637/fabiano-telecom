import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const brands = await prisma.brand.findMany({
      orderBy: [{ isPopular: "desc" }, { name: "asc" }],
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
    });

    return NextResponse.json(brands);
  } catch (error) {
    return NextResponse.json({ error: "Erreur récupération marques" }, { status: 500 });
  }
}
