import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const expected = process.env.DB_DIAGNOSTIC_TOKEN;
  if (!expected) {
    return NextResponse.json({ error: "Diagnostic temporaire non configuré." }, { status: 503 });
  }

  let body: { token?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  const supplied = typeof body.token === "string" ? body.token : "";
  if (supplied.length !== expected.length || supplied !== expected) {
    return NextResponse.json({ error: "Code de diagnostic invalide." }, { status: 401 });
  }

  try {
    const tables = await prisma.$queryRaw<Array<{ table_name: string }>>`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `;

    const tableNames = tables.map((row) => row.table_name);
    const hasUserTable = tableNames.includes("User");
    const hasRoleTable = tableNames.includes("Role");

    let admin: { exists: boolean; active?: boolean; role?: string | null } = { exists: false };
    if (hasUserTable && hasRoleTable) {
      const user = await prisma.user.findUnique({
        where: { email: "admin@fabianotelecom.cm" },
        select: { isActive: true, role: { select: { name: true } } },
      });
      admin = user
        ? { exists: true, active: user.isActive, role: user.role?.name ?? null }
        : { exists: false };
    }

    return NextResponse.json({
      success: true,
      databaseConnection: "connected",
      tablesCount: tableNames.length,
      tables: tableNames,
      expectedApplicationTablesPresent: hasUserTable && hasRoleTable,
      admin,
      note: "Diagnostic en lecture seule. Aucune donnée n'a été modifiée.",
    });
  } catch (error) {
    console.error("Temporary DB diagnostic failed:", error);
    return NextResponse.json({
      success: false,
      databaseConnection: "failed_or_schema_unavailable",
      error: "La connexion ou la lecture du schéma a échoué. Consultez les journaux serveur pour le détail technique.",
    }, { status: 500 });
  }
}
