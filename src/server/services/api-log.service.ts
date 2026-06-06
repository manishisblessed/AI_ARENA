import { getClientIp, getUserAgent } from "@/lib/request-meta";
import { apiLogRepository } from "@/server/repositories/api-log.repository";

export class ApiLogService {
  log(params: {
    userId?: string;
    method: string;
    path: string;
    statusCode: number;
    durationMs?: number;
    rateLimited?: boolean;
    request?: Request;
  }) {
    const ip = params.request ? getClientIp(params.request) : undefined;
    const userAgent = params.request ? getUserAgent(params.request) : undefined;

    void apiLogRepository
      .create({
        userId: params.userId,
        method: params.method,
        path: params.path,
        statusCode: params.statusCode,
        durationMs: params.durationMs,
        rateLimited: params.rateLimited ?? false,
        ip,
        userAgent,
      })
      .catch((err) => console.error("[ApiRequestLog]", err));
  }
}

export const apiLogService = new ApiLogService();
