import postgres from "postgres";
import { createPostgresJSExecutor } from "@prisma/studio-core/data/postgresjs";
import { serializeError } from "@prisma/studio-core/data/bff";
import { getSessionAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

let executor: ReturnType<typeof createPostgresJSExecutor> | null = null;

function getStudioExecutor() {
  if (executor) return executor;

  const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("La connexion PostgreSQL n'est pas configurée.");
  }

  const sql = postgres(connectionString, {
    max: 1,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
  });

  executor = createPostgresJSExecutor(sql);
  return executor;
}

async function authorize(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return { response: Response.json({ error: "Authentification requise." }, { status: 401 }) };
  if (admin.role !== "SUPER_ADMIN") {
    return { response: Response.json({ error: "Accès réservé au super administrateur." }, { status: 403 }) };
  }

  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).origin !== new URL(request.url).origin) {
    return { response: Response.json({ error: "Origine de requête non autorisée." }, { status: 403 }) };
  }

  return { admin };
}

export async function GET(request: Request) {
  const access = await authorize(request);
  if ("response" in access) return access.response;
  return Response.json({ ready: true, database: "PostgreSQL" });
}

export async function POST(request: Request) {
  const access = await authorize(request);
  if ("response" in access) return access.response;

  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || !("query" in body) || !body.query) {
      return Response.json([serializeError(new Error("Requête Studio manquante."))], { status: 400 });
    }

    const [error, results] = await getStudioExecutor().execute(body.query);
    if (error) {
      return Response.json([serializeError(error)]);
    }

    return Response.json([null, results]);
  } catch (error) {
    return Response.json([serializeError(error)], { status: 400 });
  }
}
