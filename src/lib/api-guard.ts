import { NextResponse } from "next/server";
import { rateLimit, getRateLimitHeaders } from "@/lib/rate-limit";
import { PlanLimitError } from "@/lib/rbac";
import { captureException } from "@/lib/sentry";
import { apiLogService } from "@/server/services/api-log.service";

export async function withRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  handler: () => Promise<NextResponse>,
  logContext?: {
    request: Request;
    userId?: string;
    path: string;
  }
): Promise<NextResponse> {
  const result = await rateLimit(key, limit, windowMs);

  if (!result.success) {
    if (logContext) {
      apiLogService.log({
        userId: logContext.userId,
        method: logContext.request.method,
        path: logContext.path,
        statusCode: 429,
        rateLimited: true,
        request: logContext.request,
      });
    }
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429, headers: getRateLimitHeaders(result) }
    );
  }

  try {
    const response = await handler();
    const headers = getRateLimitHeaders(result);
    Object.entries(headers).forEach(([k, v]) => {
      response.headers.set(k, v);
    });
    return response;
  } catch (error) {
    if (error instanceof PlanLimitError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
          upgradeRequired: error.upgradeRequired,
        },
        { status: 402 }
      );
    }
    captureException(error, { rateLimitKey: key });
    throw error;
  }
}

export async function withApiLog(
  request: Request,
  userId: string | undefined,
  handler: () => Promise<NextResponse>
): Promise<NextResponse> {
  const url = new URL(request.url);
  const path = url.pathname;
  const start = Date.now();

  try {
    const response = await handler();
    apiLogService.log({
      userId,
      method: request.method,
      path,
      statusCode: response.status,
      durationMs: Date.now() - start,
      request,
    });
    return response;
  } catch (error) {
    apiLogService.log({
      userId,
      method: request.method,
      path,
      statusCode: 500,
      durationMs: Date.now() - start,
      request,
    });
    throw error;
  }
}

export async function withLoggedRoute(
  request: Request,
  userId: string | undefined,
  handler: () => Promise<NextResponse>
): Promise<NextResponse> {
  return withApiLog(request, userId, handler);
}
