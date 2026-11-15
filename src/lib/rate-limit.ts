import "server-only";
import { createHash } from "crypto";
import { headers } from "next/headers";
import { prisma } from "./prisma";

/**
 * Simple DB-backed fixed-window rate limiter. Good enough for an enquiry form;
 * swap for Upstash Ratelimit if traffic grows.
 */
export async function rateLimit(
  action: string,
  identifier: string,
  { limit = 5, windowSeconds = 600 }: { limit?: number; windowSeconds?: number } = {},
): Promise<{ ok: boolean; remaining: number }> {
  const key = `${action}:${identifier}`;
  const now = new Date();
  const windowStartCutoff = new Date(now.getTime() - windowSeconds * 1000);

  try {
    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.rateLimit.findUnique({ where: { key } });
      if (!existing || existing.windowStart < windowStartCutoff) {
        await tx.rateLimit.upsert({
          where: { key },
          create: { key, count: 1, windowStart: now },
          update: { count: 1, windowStart: now },
        });
        return { ok: true, remaining: limit - 1 };
      }
      if (existing.count >= limit) {
        return { ok: false, remaining: 0 };
      }
      await tx.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } });
      return { ok: true, remaining: limit - existing.count - 1 };
    });
    // Opportunistic cleanup of stale rows (cheap, occasional).
    if (Math.random() < 0.02) {
      await prisma.rateLimit.deleteMany({ where: { windowStart: { lt: new Date(now.getTime() - 24 * 3600 * 1000) } } });
    }
    return result;
  } catch (err) {
    console.error("rateLimit error", err);
    // Fail open so a limiter outage never blocks genuine enquiries.
    return { ok: true, remaining: limit };
  }
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  const fwd = h.get("x-forwarded-for");
  const ip = fwd?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return ip;
}

export function hashIp(ip: string): string {
  const salt = process.env.AUTH_SECRET ?? "coe";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}
