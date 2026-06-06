import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export class AuditRepository {
  async create(data: {
    userId?: string;
    action: string;
    resource: string;
    resourceId?: string;
    metadata?: Record<string, unknown>;
    ip?: string;
    userAgent?: string;
  }) {
    return db.auditLog.create({
      data: {
        userId: data.userId,
        action: data.action,
        resource: data.resource,
        resourceId: data.resourceId,
        metadata: data.metadata as Prisma.InputJsonValue | undefined,
        ip: data.ip,
        userAgent: data.userAgent,
      },
    });
  }

  async listForUser(userId: string, limit = 50) {
    return db.auditLog.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  async listAll(params: {
    page: number;
    limit: number;
    userId?: string;
    action?: string;
  }) {
    const where = {
      ...(params.userId ? { userId: params.userId } : {}),
      ...(params.action
        ? { action: { contains: params.action, mode: "insensitive" as const } }
        : {}),
    };

    const [items, total] = await Promise.all([
      db.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (params.page - 1) * params.limit,
        take: params.limit,
        include: {
          user: { select: { id: true, email: true, name: true } },
        },
      }),
      db.auditLog.count({ where }),
    ]);

    return { items, total, page: params.page, limit: params.limit };
  }
}

export const auditRepository = new AuditRepository();
