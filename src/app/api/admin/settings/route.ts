import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin, logAdminAction } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireSuperAdmin();
    const settings = await prisma.settings.findMany();
    const settingsMap: Record<string, string> = {};
    for (const setting of settings) settingsMap[setting.key] = setting.value;
    return NextResponse.json(settingsMap, {
      headers: { "Cache-Control": "no-store, private" },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Accès réservé au super administrateur." }, { status: 403 });
    }
    console.error("Settings GET failed:", error);
    return NextResponse.json({ error: "Erreur récupération réglages" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const admin = await requireSuperAdmin();
    const body: unknown = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Format des paramètres invalide." }, { status: 400 });
    }

    const entries = Object.entries(body);
    if (entries.length > 100 || entries.some(([key, value]) =>
      !/^[A-Z0-9_]{2,80}$/.test(key) || typeof value !== "string" || value.length > 10000
    )) {
      return NextResponse.json({ error: "Paramètres invalides ou trop volumineux." }, { status: 400 });
    }

    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.settings.upsert({
          where: { key },
          update: { value: value as string },
          create: { key, value: value as string },
        })
      )
    );

    await logAdminAction(admin.userId, "UPDATE_SETTINGS", "Settings", null, "Mise à jour des paramètres du site");
    return NextResponse.json({ success: true, message: "Paramètres mis à jour." });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Accès réservé au super administrateur." }, { status: 403 });
    }
    console.error("Settings PUT failed:", error);
    return NextResponse.json({ error: "Erreur enregistrement réglages" }, { status: 500 });
  }
}
