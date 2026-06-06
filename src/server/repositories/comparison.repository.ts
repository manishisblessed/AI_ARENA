import type { ComparisonStatus, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import type { AIProviderId } from "@/server/providers/types";
import type {
  HistoryQueryInput,
  ModelSelection,
} from "@/lib/validations/comparison";

export class ComparisonRepository {
  async createWithPrompt(params: {
    workspaceId: string;
    userId: string;
    prompt: string;
    models: ModelSelection[];
    parentId?: string;
  }) {
    return db.$transaction(async (tx) => {
      const promptRecord = await tx.prompt.create({
        data: {
          workspaceId: params.workspaceId,
          userId: params.userId,
          content: params.prompt,
        },
      });

      const comparison = await tx.comparison.create({
        data: {
          promptId: promptRecord.id,
          userId: params.userId,
          parentId: params.parentId ?? null,
          status: "PENDING",
          models: params.models as unknown as Prisma.InputJsonValue,
          modelResponses: {
            create: params.models.map((m) => ({
              provider: m.provider,
              model: m.model,
              status: "pending",
            })),
          },
        },
        include: {
          modelResponses: true,
          prompt: true,
        },
      });

      return comparison;
    });
  }

  /**
   * Returns the ancestor comparisons of a comparison, ordered from the
   * conversation root down to (but excluding) the comparison itself.
   * Each entry includes the user prompt and each model's completed response,
   * used to rebuild per-model chat history for follow-up turns.
   */
  async getAncestorChain(comparisonId: string): Promise<
    Array<{
      promptContent: string;
      responses: Array<{
        provider: string;
        model: string;
        response: string | null;
      }>;
    }>
  > {
    const chain: Array<{
      promptContent: string;
      responses: Array<{
        provider: string;
        model: string;
        response: string | null;
      }>;
    }> = [];

    const current = await db.comparison.findUnique({
      where: { id: comparisonId },
      select: { parentId: true },
    });

    let parentId = current?.parentId ?? null;
    let guard = 0;
    while (parentId && guard < 50) {
      guard += 1;
      const parent = await db.comparison.findUnique({
        where: { id: parentId },
        include: { prompt: true, modelResponses: true },
      });
      if (!parent) break;
      chain.unshift({
        promptContent: parent.prompt.content,
        responses: parent.modelResponses.map((r) => ({
          provider: r.provider,
          model: r.model,
          response: r.response,
        })),
      });
      parentId = parent.parentId;
    }

    return chain;
  }

  /**
   * Returns every comparison in a conversation thread, ordered oldest-first,
   * given the id of any comparison in that thread.
   */
  async getThread(comparisonId: string) {
    const ancestors = await this.getAncestorChainIds(comparisonId);
    const rootId = ancestors[0] ?? comparisonId;

    const all: Awaited<ReturnType<typeof this.findById>>[] = [];
    let frontier = [rootId];
    const seen = new Set<string>();
    let guard = 0;

    while (frontier.length && guard < 100) {
      guard += 1;
      const nextFrontier: string[] = [];
      for (const id of frontier) {
        if (seen.has(id)) continue;
        seen.add(id);
        const node = await this.findById(id);
        if (!node) continue;
        all.push(node);
        const children = await db.comparison.findMany({
          where: { parentId: id },
          select: { id: true },
          orderBy: { createdAt: "asc" },
        });
        nextFrontier.push(...children.map((c) => c.id));
      }
      frontier = nextFrontier;
    }

    return all
      .filter((c): c is NonNullable<typeof c> => Boolean(c))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  private async getAncestorChainIds(comparisonId: string): Promise<string[]> {
    const ids: string[] = [];
    let current = await db.comparison.findUnique({
      where: { id: comparisonId },
      select: { parentId: true },
    });
    let parentId = current?.parentId ?? null;
    let guard = 0;
    while (parentId && guard < 50) {
      guard += 1;
      ids.unshift(parentId);
      current = await db.comparison.findUnique({
        where: { id: parentId },
        select: { parentId: true },
      });
      parentId = current?.parentId ?? null;
    }
    return ids;
  }

  async findById(id: string) {
    return db.comparison.findUnique({
      where: { id },
      include: {
        modelResponses: { orderBy: { createdAt: "asc" } },
        prompt: true,
        aiJudgement: true,
        manualSelection: true,
      },
    });
  }

  async findByShareToken(shareToken: string) {
    return db.comparison.findFirst({
      where: { shareToken, isPublic: true },
      include: {
        modelResponses: { orderBy: { createdAt: "asc" } },
        prompt: true,
        aiJudgement: true,
        manualSelection: true,
      },
    });
  }

  async enableSharing(comparisonId: string, shareToken: string) {
    return db.comparison.update({
      where: { id: comparisonId },
      data: { shareToken, isPublic: true },
    });
  }

  async disableSharing(comparisonId: string) {
    return db.comparison.update({
      where: { id: comparisonId },
      data: { isPublic: false },
    });
  }

  async getJudgement(comparisonId: string) {
    return db.aIJudgement.findUnique({
      where: { comparisonId },
    });
  }

  async saveJudgement(data: {
    comparisonId: string;
    winnerProvider: string;
    winnerModel: string;
    score: number;
    reasoning: string;
    rankings: unknown;
    judgeModel: string;
  }) {
    return db.aIJudgement.create({
      data: {
        comparisonId: data.comparisonId,
        winnerProvider: data.winnerProvider,
        winnerModel: data.winnerModel,
        score: data.score,
        reasoning: data.reasoning,
        rankings: data.rankings as Prisma.InputJsonValue,
        judgeModel: data.judgeModel,
      },
    });
  }

  async saveManualWinner(data: {
    comparisonId: string;
    provider: string;
    model: string;
    userId: string;
  }) {
    return db.manualSelection.upsert({
      where: { comparisonId: data.comparisonId },
      create: {
        comparisonId: data.comparisonId,
        provider: data.provider,
        model: data.model,
        userId: data.userId,
      },
      update: {
        provider: data.provider,
        model: data.model,
        userId: data.userId,
      },
    });
  }

  async updateStatus(id: string, status: ComparisonStatus) {
    return db.comparison.update({
      where: { id },
      data: { status },
    });
  }

  async updateModelResponse(
    id: string,
    data: {
      response?: string;
      error?: string;
      tokenUsage?: number;
      inputTokens?: number;
      outputTokens?: number;
      responseTime?: number;
      cost?: number;
      status: string;
    }
  ) {
    return db.modelResponse.update({
      where: { id },
      data: {
        response: data.response,
        error: data.error,
        tokenUsage: data.tokenUsage,
        inputTokens: data.inputTokens,
        outputTokens: data.outputTokens,
        responseTime: data.responseTime,
        cost: data.cost,
        status: data.status,
      },
    });
  }

  async listByWorkspace(workspaceId: string, limit = 20) {
    return this.searchHistory({ workspaceId, page: 1, limit });
  }

  async searchHistory(query: HistoryQueryInput) {
    const { workspaceId, page, limit, search, provider, model, from, to } =
      query;
    const skip = (page - 1) * limit;

    const where: Prisma.ComparisonWhereInput = {
      prompt: {
        workspaceId,
        ...(search
          ? { content: { contains: search, mode: "insensitive" } }
          : {}),
      },
      ...(from || to
        ? {
            createdAt: {
              ...(from ? { gte: new Date(from) } : {}),
              ...(to ? { lte: new Date(to) } : {}),
            },
          }
        : {}),
      ...(provider || model
        ? {
            modelResponses: {
              some: {
                ...(provider ? { provider } : {}),
                ...(model ? { model } : {}),
              },
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      db.comparison.findMany({
        where,
        include: {
          prompt: true,
          modelResponses: true,
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      db.comparison.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  async getMetricsForWorkspace(workspaceId: string, userId: string) {
    const responses = await db.modelResponse.findMany({
      where: {
        comparison: { prompt: { workspaceId }, userId },
        status: "completed",
      },
      select: {
        provider: true,
        model: true,
        tokenUsage: true,
        responseTime: true,
        cost: true,
      },
    });

    const comparisonCount = await db.comparison.count({
      where: { prompt: { workspaceId }, userId },
    });

    let totalTokens = 0;
    let totalCost = 0;
    let totalResponseTime = 0;
    let responseCount = 0;
    const modelCounts: Record<string, number> = {};
    const providerCounts: Record<string, number> = {};

    for (const r of responses) {
      totalTokens += r.tokenUsage ?? 0;
      totalCost += Number(r.cost ?? 0);
      if (r.responseTime) {
        totalResponseTime += r.responseTime;
        responseCount += 1;
      }
      const modelKey = `${r.provider}:${r.model}`;
      modelCounts[modelKey] = (modelCounts[modelKey] ?? 0) + 1;
      providerCounts[r.provider] = (providerCounts[r.provider] ?? 0) + 1;
    }

    const mostUsedModel = Object.entries(modelCounts).sort(
      (a, b) => b[1] - a[1]
    )[0];
    const mostUsedProvider = Object.entries(providerCounts).sort(
      (a, b) => b[1] - a[1]
    )[0];

    const [provider, model] = mostUsedModel
      ? (mostUsedModel[0].split(":") as [AIProviderId, string])
      : [null, null];

    return {
      comparisonCount,
      totalTokens,
      totalCost,
      avgResponseTimeMs:
        responseCount > 0 ? Math.round(totalResponseTime / responseCount) : 0,
      mostUsedModel: model,
      mostUsedProvider: provider,
      mostUsedModelCount: mostUsedModel?.[1] ?? 0,
      mostUsedProviderName: mostUsedProvider?.[0] ?? null,
      providerBreakdown: Object.entries(providerCounts).map(([p, count]) => ({
        provider: p,
        count,
      })),
    };
  }
}

export const comparisonRepository = new ComparisonRepository();
