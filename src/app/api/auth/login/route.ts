import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { comparePassword, createAdminToken, COOKIE_NAME, logAdminAction } from "@/lib/auth";
import { checkRateLimit, recordFailedAttempt, resetRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const ip = getClientIp(req);

  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password || typeof email !== "string" || typeof password !== "string") {
      return NextResponse.json(
        { error: "Veuillez fournir un e-mail et un mot de passe valides." },
        { status: 400 }
      );
    }

    const cleanEmail = email.toLowerCase().trim();
    const rateLimitKey = `login:${ip}:${cleanEmail}`;

    // 1. Vérification du verrouillage par force brute
    const rateCheck = checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000);
    if (rateCheck.isBlocked) {
      await logAdminAction(
        null,
        "LOGIN_BLOCKED",
        "Security",
        null,
        `Tentative de connexion bloquée pour ${cleanEmail} (Force brute suspectée)`,
        ip
      );
      return NextResponse.json(
        {
          error:
            rateCheck.message ||
            "Trop de tentatives infructueuses. Accès temporairement verrouillé pendant 15 minutes.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateCheck.retryAfterSeconds),
          },
        }
      );
    }

    // 2. Recherche de l'utilisateur
    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
      include: { role: true },
    });

    if (!user || !user.isActive) {
      // Enregistrer l'échec et incrémenter le compteur
      const failRecord = recordFailedAttempt(rateLimitKey, 5, 15 * 60 * 1000);
      await logAdminAction(
        null,
        "LOGIN_FAILED",
        "User",
        null,
        `Échec de connexion (utilisateur introuvable ou inactif) : ${cleanEmail}`,
        ip
      );

      const remainingMsg =
        failRecord.remainingAttempts > 0
          ? ` (${failRecord.remainingAttempts} tentative(s) restante(s))`
          : " (Compte désormais temporairement verrouillé)";

      return NextResponse.json(
        { error: `Identifiants incorrects ou compte inactif.${remainingMsg}` },
        { status: 401 }
      );
    }

    // 3. Vérification du mot de passe
    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      const failRecord = recordFailedAttempt(rateLimitKey, 5, 15 * 60 * 1000);
      await logAdminAction(
        user.id,
        "LOGIN_FAILED",
        "User",
        user.id,
        `Mot de passe incorrect pour le compte admin ${cleanEmail}`,
        ip
      );

      const remainingMsg =
        failRecord.remainingAttempts > 0
          ? ` (${failRecord.remainingAttempts} tentative(s) restante(s))`
          : " (Compte désormais temporairement verrouillé)";

      return NextResponse.json(
        { error: `Identifiants incorrects.${remainingMsg}` },
        { status: 401 }
      );
    }

    // 4. Succès : réinitialiser le rate limit
    resetRateLimit(rateLimitKey);

    // Mettre à jour la date de dernière connexion
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = await createAdminToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role.name,
    });

    await logAdminAction(
      user.id,
      "LOGIN_SUCCESS",
      "User",
      user.id,
      `Connexion réussie au tableau de bord pour ${user.email} (${user.role.name})`,
      ip
    );

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role.name,
      },
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 jours
    });

    return response;
  } catch (error: any) {
    console.error("Login route error:", error);
    return NextResponse.json(
      { error: "Une erreur interne est survenue lors de la tentative de connexion." },
      { status: 500 }
    );
  }
}
