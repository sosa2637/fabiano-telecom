import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth, logAdminAction } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await prisma.settings.findMany();
    const settingsMap: Record<string, string> = {};
    for (const s of settings) {
      settingsMap[s.key] = s.value;
    }
    return NextResponse.json(settingsMap);
  } catch (error) {
    return NextResponse.json({ error: "Erreur récupération réglages" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const admin = await requireAdminAuth();
    const body = await req.json(); // { [key: string]: string }

    for (const [key, value] of Object.entries(body)) {
      if (typeof value === "string") {
        await prisma.settings.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        });
      }
    }

    await logAdminAction(admin.userId, "UPDATE_SETTINGS", "Settings", null, "Mise à jour des paramètres du site");

    return NextResponse.json({ success: true, message: "Paramètres mis à jour." });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    return NextResponse.json({ error: "Erreur enregistrement réglages" }, { status: 500 });
  }
}
