import crypto from "node:crypto";

// Self-contained HS256 JWT for mobile clients. Reuses NEXTAUTH_SECRET so
// no extra env var is needed. Web stays on NextAuth cookies — this is only
// for native (Expo) clients that send `Authorization: Bearer <jwt>`.

const ISSUER = "ai-arena-mobile";
const DEFAULT_TTL_DAYS = 30;

interface MobileTokenPayload {
  sub: string;
  email: string;
  iat: number;
  exp: number;
  iss: string;
}

function getSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error(
      "NEXTAUTH_SECRET (or AUTH_SECRET) is required for mobile auth"
    );
  }
  return secret;
}

function base64UrlEncode(input: Buffer | string): string {
  const buf = typeof input === "string" ? Buffer.from(input) : input;
  return buf
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): Buffer {
  const pad = 4 - (input.length % 4);
  const padded =
    pad === 4 ? input : input + "=".repeat(pad);
  return Buffer.from(padded.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

export function signMobileToken(
  userId: string,
  email: string,
  ttlSeconds = DEFAULT_TTL_DAYS * 24 * 60 * 60
): string {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const payload: MobileTokenPayload = {
    sub: userId,
    email,
    iat: now,
    exp: now + ttlSeconds,
    iss: ISSUER,
  };

  const headerB64 = base64UrlEncode(JSON.stringify(header));
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const data = `${headerB64}.${payloadB64}`;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(data)
    .digest();
  return `${data}.${base64UrlEncode(sig)}`;
}

export function verifyMobileToken(
  token: string
): MobileTokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, sigB64] = parts;

    const expected = crypto
      .createHmac("sha256", getSecret())
      .update(`${headerB64}.${payloadB64}`)
      .digest();
    const provided = base64UrlDecode(sigB64);
    if (
      expected.length !== provided.length ||
      !crypto.timingSafeEqual(expected, provided)
    ) {
      return null;
    }

    const payload = JSON.parse(
      base64UrlDecode(payloadB64).toString("utf8")
    ) as MobileTokenPayload;

    if (payload.iss !== ISSUER) return null;
    if (typeof payload.exp !== "number") return null;
    if (Math.floor(Date.now() / 1000) >= payload.exp) return null;

    return payload;
  } catch {
    return null;
  }
}

export function extractBearerToken(headerValue: string | null): string | null {
  if (!headerValue) return null;
  const match = /^Bearer\s+(.+)$/i.exec(headerValue.trim());
  return match?.[1] ?? null;
}
