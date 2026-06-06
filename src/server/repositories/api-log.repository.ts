import { db } from "@/lib/db";

export class ApiLogRepository {
  async create(data: {
    userId?: string;
    method: string;
    path: string;
    statusCode: number;
    durationMs?: number;
    rateLimited?: boolean;
    ip?: string;
    userAgent?: string;
  }) {
    return db.apiRequestLog.create({ data });
  }

  async list(params: {
    path?: string;
    userId?: string;
    statusCode?: number;
    page: number;
    limit: number;
  }) {
    const where = {
      ...(params.path ? { path: { contains: params.path } } : {}),
      ...(params.userId ? { userId: params.userId } : {}),
      ...(params.statusCode != null ? { statusCode: params.statusCode } : {}),
    };

    const [items, total] = await Promise.all([
      db.apiRequestLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (params.page - 1) * params.limit,
        take: params.limit,
        include: {
          user: { select: { id: true, email: true, name: true } },
        },
      }),
      db.apiRequestLog.count({ where }),
    ]);

    return { items, total, page: params.page, limit: params.limit };
  }

  async getStats(since: Date) {
    const [total, rateLimited, byStatus, byPath] = await Promise.all([
      db.apiRequestLog.count({ where: { createdAt: { gte: since } } }),
      db.apiRequestLog.count({
        where: { createdAt: { gte: since }, rateLimited: true },
      }),
      db.apiRequestLog.groupBy({
        by: ["statusCode"],
        where: { createdAt: { gte: since } },
        _count: true,
      }),
      db.apiRequestLog.groupBy({
        by: ["path"],
        where: { createdAt: { gte: since } },
        _count: true,
      }),
    ]);

    const avgDuration = await db.apiRequestLog.aggregate({
      where: { createdAt: { gte: since }, durationMs: { not: null } },
      _avg: { durationMs: true },
    });

    const topPaths = [...byPath]
      .sort((a, b) => b._count - a._count)
      .slice(0, 10)
      .map((p) => ({ path: p.path, count: p._count }));

    return {
      total,
      rateLimited,
      avgDurationMs: Math.round(avgDuration._avg.durationMs ?? 0),
      byStatus: byStatus.map((s) => ({
        statusCode: s.statusCode,
        count: s._count,
      })),
      topPaths,
    };
  }
}

export const apiLogRepository = new ApiLogRepository();
