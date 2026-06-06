import { db } from "@/lib/db";
import { comparisonRepository } from "@/server/repositories/comparison.repository";
import { usageRepository } from "@/server/repositories/usage.repository";
import { comparisonService } from "@/server/services/comparison.service";
import { subscriptionService } from "@/server/services/subscription.service";

export class AnalyticsService {
  async getDashboard(workspaceId: string, userId: string) {
    await comparisonService.assertWorkspaceAccess(
      workspaceId,
      userId,
      "VIEWER"
    );

    const planInfo = await subscriptionService.getUserPlan(userId);
    const overview = await comparisonRepository.getMetricsForWorkspace(
      workspaceId,
      userId
    );

    const basic = {
      overview,
      plan: planInfo.plan,
    };

    if (!planInfo.limits.advancedAnalytics) {
      return {
        ...basic,
        advanced: null,
        upgradeRequired: true,
      };
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const comparisons = await db.comparison.findMany({
      where: {
        userId,
        prompt: { workspaceId },
        createdAt: { gte: thirtyDaysAgo },
      },
      include: {
        modelResponses: {
          select: {
            provider: true,
            model: true,
            tokenUsage: true,
            cost: true,
            responseTime: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    const dailyMap = new Map<
      string,
      { date: string; comparisons: number; tokens: number; cost: number }
    >();

    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dailyMap.set(key, { date: key, comparisons: 0, tokens: 0, cost: 0 });
    }

    const providerTotals: Record<string, number> = {};
    const modelTotals: Record<string, number> = {};

    for (const c of comparisons) {
      const key = c.createdAt.toISOString().slice(0, 10);
      const day = dailyMap.get(key);
      if (day) {
        day.comparisons += 1;
        for (const r of c.modelResponses) {
          if (r.status === "completed") {
            day.tokens += r.tokenUsage ?? 0;
            day.cost += Number(r.cost ?? 0);
            providerTotals[r.provider] =
              (providerTotals[r.provider] ?? 0) + 1;
            const mk = `${r.provider}:${r.model}`;
            modelTotals[mk] = (modelTotals[mk] ?? 0) + 1;
          }
        }
      }
    }

    const usageDaily = await usageRepository.getDailyUsageSeries(userId, 30);

    return {
      ...basic,
      upgradeRequired: false,
      advanced: {
        dailyActivity: Array.from(dailyMap.values()),
        promptUsage: usageDaily.map((u) => ({
          date: u.date.toISOString().slice(0, 10),
          prompts: u.promptCount,
        })),
        providerUsage: Object.entries(providerTotals).map(
          ([provider, count]) => ({ provider, count })
        ),
        modelUsage: Object.entries(modelTotals)
          .map(([key, count]) => {
            const [provider, model] = key.split(":");
            return { provider, model, count };
          })
          .sort((a, b) => b.count - a.count)
          .slice(0, 10),
        monthly: {
          comparisons: comparisons.length,
          tokens: comparisons.reduce(
            (sum, c) =>
              sum +
              c.modelResponses.reduce(
                (s, r) => s + (r.tokenUsage ?? 0),
                0
              ),
            0
          ),
          cost: comparisons.reduce(
            (sum, c) =>
              sum +
              c.modelResponses.reduce(
                (s, r) => s + Number(r.cost ?? 0),
                0
              ),
            0
          ),
        },
      },
    };
  }
}

export const analyticsService = new AnalyticsService();
