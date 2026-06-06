import type { PlatformRole, SubscriptionPlan, UserStatus } from "@prisma/client";
import { PROVIDER_META } from "@/config/providers";
import { ForbiddenError, NotFoundError } from "@/lib/rbac";
import { db } from "@/lib/db";
import type { AIProviderId } from "@/server/providers/types";
import { announcementRepository } from "@/server/repositories/announcement.repository";
import { apiLogRepository } from "@/server/repositories/api-log.repository";
import { featureFlagRepository } from "@/server/repositories/feature-flag.repository";
import { userRepository } from "@/server/repositories/user.repository";
import { auditService } from "@/server/services/audit.service";

const COST_ALERT_USD = Number(process.env.ADMIN_COST_ALERT_USD ?? "50");

function startOfUtcDay(d = new Date()): Date {
  return new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  );
}

export class AdminService {
  async getOverview() {
    const today = startOfUtcDay();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      adminCount,
      signupsToday,
      comparisonsToday,
      comparisonsTotal,
      planBreakdown,
      platformCost,
      apiStats,
    ] = await Promise.all([
      db.user.count(),
      db.user.count({ where: { status: "ACTIVE" } }),
      db.user.count({ where: { status: "SUSPENDED" } }),
      db.user.count({ where: { platformRole: "ADMIN" } }),
      db.user.count({ where: { createdAt: { gte: today } } }),
      db.comparison.count({ where: { createdAt: { gte: today } } }),
      db.comparison.count(),
      db.subscription.groupBy({
        by: ["plan"],
        _count: true,
      }),
      db.modelResponse.aggregate({
        where: {
          status: "completed",
          comparison: { createdAt: { gte: thirtyDaysAgo } },
        },
        _sum: { cost: true, tokenUsage: true },
        _count: true,
      }),
      apiLogRepository.getStats(
        new Date(Date.now() - 24 * 60 * 60 * 1000)
      ),
    ]);

    const totalCost30d = Number(platformCost._sum.cost ?? 0);
    const costAlert = totalCost30d >= COST_ALERT_USD;

    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        suspended: suspendedUsers,
        admins: adminCount,
        signupsToday,
      },
      comparisons: {
        today: comparisonsToday,
        total: comparisonsTotal,
      },
      plans: planBreakdown.map((p) => ({
        plan: p.plan,
        count: p._count,
      })),
      usage30d: {
        totalCost: totalCost30d,
        totalTokens: platformCost._sum.tokenUsage ?? 0,
        responses: platformCost._count,
        costAlert,
        costAlertThreshold: COST_ALERT_USD,
      },
      api24h: apiStats,
    };
  }

  async getPlatformUsage(days = 30) {
    const start = new Date();
    start.setDate(start.getDate() - days);

    const [providerRows, topUsers, dailyComparisons] = await Promise.all([
      db.modelResponse.groupBy({
        by: ["provider"],
        where: {
          status: "completed",
          comparison: { createdAt: { gte: start } },
        },
        _sum: { tokenUsage: true, cost: true },
        _count: true,
      }),
      userRepository.getTopUsersByCost(10, days),
      db.$queryRaw<{ date: Date; count: bigint }[]>`
        SELECT DATE(c."createdAt") as date, COUNT(*)::bigint as count
        FROM "Comparison" c
        WHERE c."createdAt" >= ${start}
        GROUP BY DATE(c."createdAt")
        ORDER BY date ASC
      `,
    ]);

    return {
      providerBreakdown: providerRows.map((r) => ({
        provider: r.provider,
        name:
          PROVIDER_META[r.provider as AIProviderId]?.name ?? r.provider,
        count: r._count,
        tokens: r._sum.tokenUsage ?? 0,
        cost: Number(r._sum.cost ?? 0),
      })),
      topUsersByCost: topUsers.map((u) => ({
        userId: u.userId,
        email: u.email,
        name: u.name,
        totalCost: Number(u.totalCost),
      })),
      dailyComparisons: dailyComparisons.map((d) => ({
        date: d.date,
        count: Number(d.count),
      })),
    };
  }

  getProviderStatus() {
    const keys: Record<string, string | undefined> = {
      openai: process.env.OPENAI_API_KEY,
      anthropic: process.env.ANTHROPIC_API_KEY,
      gemini: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
      grok: process.env.XAI_API_KEY,
      deepseek: process.env.DEEPSEEK_API_KEY,
      mistral: process.env.MISTRAL_API_KEY,
    };

    return Object.entries(PROVIDER_META).map(([id, meta]) => ({
      id,
      name: meta.name,
      configured: Boolean(keys[id]),
      defaultModel: meta.defaultModel,
    }));
  }

  async listUsers(params: { q?: string; page: number; limit: number }) {
    return userRepository.list(params);
  }

  async getUser(id: string) {
    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError("User not found");
    const usage = await userRepository.getUsageForUser(id, 30);
    return { user, usage };
  }

  async updateUser(
    adminId: string,
    targetId: string,
    data: {
      status?: UserStatus;
      platformRole?: PlatformRole;
      plan?: SubscriptionPlan;
    },
    meta?: { ip?: string; userAgent?: string }
  ) {
    if (adminId === targetId) {
      if (data.status === "SUSPENDED") {
        throw new ForbiddenError("Cannot suspend your own account");
      }
      if (data.platformRole === "USER") {
        throw new ForbiddenError("Cannot demote your own admin role");
      }
    }

    const existing = await userRepository.findById(targetId);
    if (!existing) throw new NotFoundError("User not found");

    if (
      data.platformRole === "USER" &&
      existing.platformRole === "ADMIN"
    ) {
      const otherAdmins = await userRepository.countAdmins(targetId);
      if (otherAdmins === 0) {
        throw new ForbiddenError("Cannot remove the last platform admin");
      }
    }

    const updated = await userRepository.update(targetId, {
      status: data.status,
      platformRole: data.platformRole,
    });

    if (data.plan) {
      await userRepository.updateSubscriptionPlan(targetId, data.plan);
    }

    await auditService.log({
      userId: adminId,
      action: "admin.user.update",
      resource: "user",
      resourceId: targetId,
      metadata: data,
      ip: meta?.ip,
      userAgent: meta?.userAgent,
    });

    return updated;
  }

  async getFeatureFlags() {
    return featureFlagRepository.list();
  }

  async updateFeatureFlag(
    adminId: string,
    key: string,
    data: { enabled?: boolean; description?: string },
    meta?: { ip?: string; userAgent?: string }
  ) {
    const updated = await featureFlagRepository.update(key, data);
    await auditService.log({
      userId: adminId,
      action: "admin.feature_flag.update",
      resource: "feature_flag",
      resourceId: key,
      metadata: data,
      ip: meta?.ip,
      userAgent: meta?.userAgent,
    });
    return updated;
  }

  async createFeatureFlag(
    adminId: string,
    data: { key: string; enabled: boolean; description?: string },
    meta?: { ip?: string; userAgent?: string }
  ) {
    const created = await featureFlagRepository.upsert(data);
    await auditService.log({
      userId: adminId,
      action: "admin.feature_flag.create",
      resource: "feature_flag",
      resourceId: data.key,
      metadata: data,
      ip: meta?.ip,
      userAgent: meta?.userAgent,
    });
    return created;
  }

  async listAnnouncements() {
    return announcementRepository.list(true);
  }

  async createAnnouncement(
    adminId: string,
    data: { title: string; message: string; active?: boolean },
    meta?: { ip?: string; userAgent?: string }
  ) {
    const created = await announcementRepository.create({
      ...data,
      createdBy: adminId,
    });
    await auditService.log({
      userId: adminId,
      action: "admin.announcement.create",
      resource: "announcement",
      resourceId: created.id,
      metadata: { title: data.title },
      ip: meta?.ip,
      userAgent: meta?.userAgent,
    });
    return created;
  }

  async updateAnnouncement(
    adminId: string,
    id: string,
    data: { title?: string; message?: string; active?: boolean },
    meta?: { ip?: string; userAgent?: string }
  ) {
    const updated = await announcementRepository.update(id, data);
    await auditService.log({
      userId: adminId,
      action: "admin.announcement.update",
      resource: "announcement",
      resourceId: id,
      metadata: data,
      ip: meta?.ip,
      userAgent: meta?.userAgent,
    });
    return updated;
  }

  async deleteAnnouncement(
    adminId: string,
    id: string,
    meta?: { ip?: string; userAgent?: string }
  ) {
    await announcementRepository.delete(id);
    await auditService.log({
      userId: adminId,
      action: "admin.announcement.delete",
      resource: "announcement",
      resourceId: id,
      ip: meta?.ip,
      userAgent: meta?.userAgent,
    });
  }
}

export const adminService = new AdminService();
