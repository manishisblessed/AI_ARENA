import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { handleApiError } from "@/lib/api-error";
import { assertSignupsEnabled } from "@/lib/feature-flags";
import { signMobileToken } from "@/lib/mobile-token";
import { rateLimit, getRateLimitHeaders } from "@/lib/rate-limit";
import { getClientIp, getUserAgent } from "@/lib/request-meta";
import { registerSchema } from "@/lib/validations/auth";
import { auditService } from "@/server/services/audit.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request) ?? "unknown";
    const rl = await rateLimit(`mobile-register:${ip}`, 5, 900_000);
    if (!rl.success) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429, headers: getRateLimitHeaders(rl) }
      );
    }

    await assertSignupsEnabled();
    const body = await request.json();
    const data = registerSchema.parse(body);

    const existing = await db.user.findUnique({ where: { email: data.email } });
    if (existing) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await db.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: data.name,
          email: data.email,
          passwordHash,
        },
      });

      await tx.workspace.create({
        data: {
          name: `${data.name}'s Workspace`,
          ownerId: created.id,
          members: {
            create: { userId: created.id, role: "OWNER" },
          },
        },
      });

      await tx.subscription.create({
        data: {
          userId: created.id,
          plan: "FREE",
          status: "ACTIVE",
        },
      });

      return created;
    });

    await auditService.log({
      userId: user.id,
      action: "auth.mobile.register",
      resource: "user",
      resourceId: user.id,
      ip: getClientIp(request),
      userAgent: getUserAgent(request),
    });

    const token = signMobileToken(user.id, user.email);

    return NextResponse.json(
      {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          platformRole: user.platformRole,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
