import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { User } from "@prisma/client";

export interface AuthResolution {
  user: User;
  isDevFallback: boolean;
  expires: string;
}

export function isDevAuthFallbackAllowed(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.DISABLE_DEV_AUTH_FALLBACK !== "true"
  );
}

export async function resolveSessionUser(): Promise<AuthResolution | null> {
  const defaultExpires = new Date(Date.now() + 86_400_000).toISOString();
  try {
    const session = await auth();
    if (session?.user?.id) {
      const user = await prisma.user.findUnique({ where: { id: session.user.id } });
      if (user) {
        return { user, isDevFallback: false, expires: session.expires || defaultExpires };
      }
    }
    if (session?.user?.email) {
      const user = await prisma.user.findUnique({ where: { email: session.user.email } });
      if (user) {
        return { user, isDevFallback: false, expires: session.expires || defaultExpires };
      }
    }
  } catch (error) {
    console.warn(
      "[auth-session] auth() failed:",
      error instanceof Error ? error.message : "unknown"
    );
  }

  if (!isDevAuthFallbackAllowed()) {
    return null;
  }

  try {
    const devUser =
      (await prisma.user.findFirst({ where: { name: "Makoto" } })) ??
      (await prisma.user.findFirst({ orderBy: { createdAt: "asc" } }));
    if (!devUser) return null;
    return { user: devUser, isDevFallback: true, expires: defaultExpires };
  } catch (error) {
    console.error("[auth-session] dev fallback DB error:", error);
    return null;
  }
}

export async function getSessionUser(): Promise<User | null> {
  const resolved = await resolveSessionUser();
  return resolved?.user ?? null;
}
