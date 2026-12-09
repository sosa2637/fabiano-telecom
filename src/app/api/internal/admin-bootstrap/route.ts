import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { timingSafeEqual } from "node:crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const expected = process.env.DB_DIAGNOSTIC_TOKEN;
  if (!expected) return NextResponse.json({ error: "Configuration temporaire indisponible." }, { status: 503 });

  let body: { token?: unknown; password?: unknown; name?: unknown };
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: "Requête invalide." }, { status: 400 }); }

  const supplied = typeof body.token === "string" ? body.token : "";
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Code temporaire invalide." }, { status: 401 });
  }

  const password = typeof body.password === "string" ? body.password : "";
  const name = typeof body.name === "string" && body.name.trim() ? body.name.trim().slice(0, 100) : "Direction Fabiano Telecom";
  if (password.length < 12 || password.length > 200) {
    return NextResponse.json({ error: "Choisis un mot de passe de 12 à 200 caractères." }, { status: 400 });
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email: "admin@fabianotelecom.cm" }, select: { id: true } });
    if (existing) return NextResponse.json({ error: "Le compte administrateur existe déjà. Aucun changement effectué." }, { status: 409 });

    const passwordHash = await hashPassword(password);
    await prisma.$transaction(async (tx) => {
      // Unique marker makes this bootstrap action one-time, even if requests arrive concurrently.
      await tx.settings.create({
        data: {
          key: "ADMIN_BOOTSTRAP_COMPLETED",
          value: new Date().toISOString(),
          description: "One-time admin bootstrap guard",
        },
      });

      const role = await tx.role.upsert({
        where: { name: "SUPER_ADMIN" },
        update: {},
        create: {
          name: "SUPER_ADMIN",
          description: "Accès total à toutes les fonctionnalités et paramètres du magasin.",
          permissions: "*",
        },
      });

      const user = await tx.user.create({
        data: {
          name,
          email: "admin@fabianotelecom.cm",
          password: passwordHash,
          roleId: role.id,
          isActive: true,
        },
      });

      await tx.adminLog.create({
        data: {
          userId: user.id,
          action: "ADMIN_BOOTSTRAP_CREATED",
          entity: "User",
          entityId: user.id,
          details: "Création initiale du compte SUPER_ADMIN via procédure temporaire sécurisée.",
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Compte administrateur créé. La procédure est désormais verrouillée.",
      email: "admin@fabianotelecom.cm",
      role: "SUPER_ADMIN",
    });
  } catch (error) {
    console.error("Admin bootstrap failed:", error);
    return NextResponse.json({
      error: "La création n'a pas abouti. La transaction a été annulée; aucune création partielle n'a été conservée.",
    }, { status: 500 });
  }
}
