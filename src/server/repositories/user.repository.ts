import type { PlatformRole, Prisma, SubscriptionPlan, UserStatus } from "@prisma/client";
import { db } from "@/lib/db";

export class UserRepository {
  async list(params: { q?: string; page: number; limit: number }) {
    const where: Prisma.UserWhereInput = params.q
      ? {
          OR: [
            { email: { contains: params.q, mode: "insensitive" } },
            { name: { contains: params.q, mode: "insensitive" } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      db.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (params.page - 1) * params.limit,
        take: params.limit,
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          platformRole: true,
          status: true,
          createdAt: true,
          subscription: {
            select: { plan: true, status: true },
          },
          _count: {
            select: { comparisons: true, memberships: true },
          },
        },
      }),
      db.user.count({ where }),
    ]);

    return { users, total, page: params.page, limit: params.limit };
  }

  async findById(id: string) {
    return db.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        platformRole: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        subscription: true,
        _count: {
          select: {
            comparisons: true,
            memberships: true,
            auditLogs: true,
          },
        },
        memberships: {
          take: 10,
          include: {
            workspace: { select: { id: true, name: true } },
          },
        },
      },
    });
  }

  async update(
    id: string,
    data: {
      platformRole?: PlatformRole;
      status?: UserStatus;
    }
  ) {
    return db.user.update({
      where: { id },
      data,
      select: {
        id: true,
        platformRole: true,
        status: true,
      },
    });
  }

  async countAdmins(excludeId?: string) {
    return db.user.count({
      where: {
        platformRole: "ADMIN",
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  async getUsageForUser(userId: string, days = 30) {
    const start = new Date();
    start.setUTCDate(start.getUTCDate() - days);
    start.setUTCHours(0, 0, 0, 0);

    const [dailyUsage, responses] = await Promise.all([
      db.usageDaily.findMany({
        where: { userId, date: { gte: start } },
        orderBy: { date: "asc" },
      }),
      db.modelResponse.findMany({
        where: {
          status: "completed",
          comparison: { userId, createdAt: { gte: start } },
        },
        select: {
          provider: true,
          model: true,
          tokenUsage: true,
          cost: true,
          responseTime: true,
          comparison: { select: { createdAt: true } },
        },
      }),
    ]);

    let totalTokens = 0;
    let totalCost = 0;
    const providerTotals: Record<string, { count: number; tokens: number; cost: number }> =
      {};

    for (const r of responses) {
      const tokens = r.tokenUsage ?? 0;
      const cost = Number(r.cost ?? 0);
      totalTokens += tokens;
      totalCost += cost;
      if (!providerTotals[r.provider]) {
        providerTotals[r.provider] = { count: 0, tokens: 0, cost: 0 };
      }
      providerTotals[r.provider].count += 1;
      providerTotals[r.provider].tokens += tokens;
      providerTotals[r.provider].cost += cost;
    }

    return {
      dailyUsage,
      totalTokens,
      totalCost,
      responseCount: responses.length,
      providerTotals,
    };
  }

  async getTopUsersByCost(limit: number, days = 30) {
    const start = new Date();
    start.setDate(start.getDate() - days);

    const rows = await db.$queryRaw<
      { userId: string; email: string; name: string | null; totalCost: number }[]
    >`
      SELECT u.id as "userId", u.email, u.name,
        COALESCE(SUM(m.cost), 0)::float as "totalCost"
      FROM "User" u
      INNER JOIN "Comparison" c ON c."userId" = u.id
      INNER JOIN "ModelResponse" m ON m."comparisonId" = c.id
      WHERE c."createdAt" >= ${start} AND m.status = 'completed'
      GROUP BY u.id, u.email, u.name
      ORDER BY "totalCost" DESC
      LIMIT ${limit}
    `;

    return rows;
  }

  async updateSubscriptionPlan(userId: string, plan: SubscriptionPlan) {
    return db.subscription.upsert({
      where: { userId },
      create: { userId, plan, status: "ACTIVE" },
      update: { plan },
    });
  }
}

export const userRepository = new UserRepository();
