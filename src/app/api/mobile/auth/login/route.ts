import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { handleApiError } from "@/lib/api-error";
import { signMobileToken } from "@/lib/mobile-token";
import { rateLimit, getRateLimitHeaders } from "@/lib/rate-limit";
import { getClientIp, getUserAgent } from "@/lib/request-meta";
import { loginSchema } from "@/lib/validations/auth";
import { auditService } from "@/server/services/audit.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request) ?? "unknown";
    const rl = await rateLimit(`mobile-login:${ip}`, 10, 900_000);
    if (!rl.success) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        { status: 429, headers: getRateLimitHeaders(rl) }
      );
    }

    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    const user = await db.user.findUnique({ where: { email } });
    if (!user?.passwordHash) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    if (user.status === "SUSPENDED") {
      return NextResponse.json(
        { error: "Account is suspended" },
        { status: 403 }
      );
    }

    const token = signMobileToken(user.id, user.email);

    await auditService.log({
      userId: user.id,
      action: "auth.mobile.login",
      resource: "user",
      resourceId: user.id,
      ip: getClientIp(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
        platformRole: user.platformRole,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
