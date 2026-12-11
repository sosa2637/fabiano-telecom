import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export const COOKIE_NAME = "fabiano_admin_token";

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(password, salt);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export interface AdminPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
}

export async function createAdminToken(payload: AdminPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getJwtSecret());
}

export async function verifyAdminToken(token: string): Promise<AdminPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), { algorithms: ["HS256"] });
    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.role !== "string"
    ) return null;
    return {
      userId: payload.userId,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

/** Revalidate every session against the database so disabled/deleted users lose access immediately. */
export async function getSessionAdmin(): Promise<AdminPayload | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifyAdminToken(token);
    if (!payload) return null;

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { role: true },
    });

    if (!user || !user.isActive || user.email !== payload.email) return null;

    return {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role.name,
    };
  } catch {
    return null;
  }
}

export async function requireAdminAuth(): Promise<AdminPayload> {
  const admin = await getSessionAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");
  return admin;
}

export async function requireSuperAdmin(): Promise<AdminPayload> {
  const admin = await requireAdminAuth();
  if (admin.role !== "SUPER_ADMIN") throw new Error("FORBIDDEN");
  return admin;
}

export async function requireAdminRole(allowedRoles: string[]): Promise<AdminPayload> {
  const admin = await requireAdminAuth();
  if (!allowedRoles.includes(admin.role)) throw new Error("FORBIDDEN");
  return admin;
}

export async function logAdminAction(
  userId: string | null,
  action: string,
  entity: string,
  entityId?: string | null,
  details?: string | null,
  ipAddress?: string | null
) {
  try {
    await prisma.adminLog.create({
      data: {
        userId,
        action,
        entity,
        entityId: entityId || null,
        details: details || null,
        ipAddress: ipAddress || null,
      },
    });
  } catch (e) {
    console.error("Failed to write admin log:", e);
  }
}
