import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth, logAdminAction } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminAuth();
    const [zones, shippingCompanies] = await Promise.all([
      prisma.deliveryZone.findMany({ orderBy: { region: "asc" } }),
      prisma.shippingCompany.findMany({ orderBy: { name: "asc" } }),
    ]);

    return NextResponse.json({ zones, shippingCompanies });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdminAuth();
    const body = await req.json();
    const { type, data } = body; // type: "ZONE" or "COMPANY"

    if (type === "ZONE") {
      const zone = await prisma.deliveryZone.create({
        data: {
          name: data.name,
          region: data.region,
          cities: data.cities,
          fee: parseFloat(data.fee),
          estimatedHours: data.estimatedHours,
          isActive: true,
        },
      });
      await logAdminAction(admin.userId, "CREATE_ZONE", "DeliveryZone", zone.id, `Zone ${zone.name}`);
      return NextResponse.json(zone);
    } else if (type === "COMPANY") {
      const company = await prisma.shippingCompany.create({
        data: {
          name: data.name,
          phone: data.phone || null,
          contactPerson: data.contactPerson || null,
          address: data.address || null,
          isActive: true,
        },
      });
      await logAdminAction(admin.userId, "CREATE_CARRIER", "ShippingCompany", company.id, `Transporteur ${company.name}`);
      return NextResponse.json(company);
    }

    return NextResponse.json({ error: "Type inconnu" }, { status: 400 });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    return NextResponse.json({ error: "Erreur enregistrement" }, { status: 500 });
  }
}
