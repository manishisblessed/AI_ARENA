import { ComparisonStatus } from "@prisma/client";
import {
  ForbiddenError,
  hasMinimumRole,
  NotFoundError,
} from "@/lib/rbac";
import type { CreateComparisonInput } from "@/lib/validations/comparison";
import { comparisonRepository } from "@/server/repositories/comparison.repository";
import { workspaceRepository } from "@/server/repositories/workspace.repository";
import { getProvider, initProviders } from "@/server/providers/registry";
import type { AIProviderId, ChatMessage } from "@/server/providers/types";
import type { ModelSelection } from "@/lib/validations/comparison";
import { assertComparisonsEnabled } from "@/lib/feature-flags";
import { auditService } from "@/server/services/audit.service";
import { subscriptionService } from "@/server/services/subscription.service";

export type SSEEvent =
  | {
      type: "delta";
      comparisonId: string;
      responseId: string;
      provider: string;
      model: string;
      content: string;
    }
  | {
      type: "done";
      comparisonId: string;
      responseId: string;
      provider: string;
      model: string;
      metrics: {
        responseTimeMs: number;
        tokenUsage: number;
        cost: number;
      };
    }
  | {
      type: "error";
      comparisonId: string;
      responseId: string;
      provider: string;
      model: string;
      error: string;
    }
  | {
      type: "comparison-complete";
      comparisonId: string;
      status: ComparisonStatus;
    };

export class ComparisonService {
  async assertWorkspaceAccess(
    workspaceId: string,
    userId: string,
    minRole: "VIEWER" | "MEMBER" = "MEMBER"
  ) {
    const membership = await workspaceRepository.findMembership(
      workspaceId,
      userId
    );
    if (!membership) {
      throw new ForbiddenError("You do not have access to this workspace");
    }
    if (!hasMinimumRole(membership.role, minRole)) {
      throw new ForbiddenError("Insufficient permissions");
    }
    return membership;
  }

  async create(
    userId: string,
    input: CreateComparisonInput,
    meta?: { ip?: string; userAgent?: string }
  ) {
    await assertComparisonsEnabled();
    await this.assertWorkspaceAccess(input.workspaceId, userId, "MEMBER");
    await subscriptionService.assertCanCreateComparison(
      userId,
      input.models.length
    );
    initProviders();

    for (const m of input.models) {
      const provider = getProvider(m.provider as AIProviderId);
      if (!provider.supportedModels().includes(m.model)) {
        throw new Error(
          `Model "${m.model}" is not supported by ${m.provider}`
        );
      }
    }

    const comparison = await comparisonRepository.createWithPrompt({
      workspaceId: input.workspaceId,
      userId,
      prompt: input.prompt,
      models: input.models,
    });

    await subscriptionService.recordPromptUsage(userId);

    await auditService.log({
      userId,
      action: "comparison.create",
      resource: "comparison",
      resourceId: comparison.id,
      metadata: {
        workspaceId: input.workspaceId,
        modelCount: input.models.length,
      },
      ip: meta?.ip,
      userAgent: meta?.userAgent,
    });

    return comparison;
  }

  /**
   * Rebuilds the chat history for a single model from the conversation's
   * ancestor turns. Only turns where this model produced a response are
   * included, guaranteeing clean user/assistant alternation.
   */
  private buildMessageHistory(
    ancestors: Array<{
      promptContent: string;
      responses: Array<{
        provider: string;
        model: string;
        response: string | null;
      }>;
    }>,
    provider: string,
    model: string,
    currentPrompt: string
  ): ChatMessage[] {
    const messages: ChatMessage[] = [];

    for (const turn of ancestors) {
      const answer = turn.responses.find(
        (r) => r.provider === provider && r.model === model
      );
      if (answer?.response) {
        messages.push({ role: "user", content: turn.promptContent });
        messages.push({ role: "assistant", content: answer.response });
      }
    }

    messages.push({ role: "user", content: currentPrompt });
    return messages;
  }

  async continueConversation(
    parentId: string,
    userId: string,
    prompt: string,
    meta?: { ip?: string; userAgent?: string }
  ) {
    await assertComparisonsEnabled();

    const parent = await comparisonRepository.findById(parentId);
    if (!parent) throw new NotFoundError("Comparison not found");

    await this.assertWorkspaceAccess(
      parent.prompt.workspaceId,
      userId,
      "MEMBER"
    );

    const models = (parent.models as unknown as ModelSelection[]) ?? [];
    if (models.length === 0) {
      throw new Error("Parent comparison has no models to continue");
    }

    await subscriptionService.assertCanCreateComparison(userId, models.length);
    initProviders();

    const comparison = await comparisonRepository.createWithPrompt({
      workspaceId: parent.prompt.workspaceId,
      userId,
      prompt,
      models,
      parentId,
    });

    await subscriptionService.recordPromptUsage(userId);

    await auditService.log({
      userId,
      action: "comparison.continue",
      resource: "comparison",
      resourceId: comparison.id,
      metadata: { parentId, modelCount: models.length },
      ip: meta?.ip,
      userAgent: meta?.userAgent,
    });

    return comparison;
  }

  async getThread(comparisonId: string, userId: string) {
    const comparison = await this.getForUser(comparisonId, userId);
    return comparisonRepository.getThread(comparison.id);
  }

  async getForUser(comparisonId: string, userId: string) {
    const comparison = await comparisonRepository.findById(comparisonId);
    if (!comparison) throw new NotFoundError("Comparison not found");

    await this.assertWorkspaceAccess(
      comparison.prompt.workspaceId,
      userId,
      "VIEWER"
    );

    return comparison;
  }

  async setManualWinner(
    comparisonId: string,
    userId: string,
    provider: string,
    model: string
  ) {
    const comparison = await this.getForUser(comparisonId, userId);

    const match = comparison.modelResponses.find(
      (r) => r.provider === provider && r.model === model && r.response
    );
    if (!match) {
      throw new Error("Selected model does not have a completed response");
    }

    return comparisonRepository.saveManualWinner({
      comparisonId,
      provider,
      model,
      userId,
    });
  }

  async getDiff(
    comparisonId: string,
    userId: string,
    leftResponseId: string,
    rightResponseId: string
  ) {
    const comparison = await this.getForUser(comparisonId, userId);
    const left = comparison.modelResponses.find((r) => r.id === leftResponseId);
    const right = comparison.modelResponses.find(
      (r) => r.id === rightResponseId
    );

    if (!left || !right) {
      throw new NotFoundError("Response not found");
    }
    if (!left.response || !right.response) {
      throw new Error("Both responses must be completed to diff");
    }

    const { diffService } = await import("@/server/services/diff.service");
    return diffService.compare(
      left.response,
      right.response,
      `${left.provider} / ${left.model}`,
      `${right.provider} / ${right.model}`
    );
  }

  async runStreaming(
    comparisonId: string,
    userId: string,
    emit: (event: SSEEvent) => void
  ): Promise<void> {
    const comparison = await this.getForUser(comparisonId, userId);

    if (comparison.status !== "PENDING") {
      emit({
        type: "comparison-complete",
        comparisonId,
        status: comparison.status,
      });
      return;
    }

    await comparisonRepository.updateStatus(comparisonId, "RUNNING");

    const promptText = comparison.prompt.content;
    const ancestors = await comparisonRepository.getAncestorChain(comparisonId);

    const results = await Promise.all(
      comparison.modelResponses.map(async (modelResponse) => {
        const provider = getProvider(
          modelResponse.provider as AIProviderId
        );

        const messages = this.buildMessageHistory(
          ancestors,
          modelResponse.provider,
          modelResponse.model,
          promptText
        );

        try {
          const result = await provider.streamResponse(
            messages,
            modelResponse.model,
            async (chunk) => {
              if (chunk.type === "delta" && chunk.content) {
                emit({
                  type: "delta",
                  comparisonId,
                  responseId: modelResponse.id,
                  provider: modelResponse.provider,
                  model: modelResponse.model,
                  content: chunk.content,
                });
              }
            }
          );

          await comparisonRepository.updateModelResponse(modelResponse.id, {
            response: result.content,
            tokenUsage: result.usage.totalTokens,
            inputTokens: result.usage.inputTokens,
            outputTokens: result.usage.outputTokens,
            responseTime: result.responseTimeMs,
            cost: result.estimatedCostUsd,
            status: "completed",
          });

          emit({
            type: "done",
            comparisonId,
            responseId: modelResponse.id,
            provider: modelResponse.provider,
            model: modelResponse.model,
            metrics: {
              responseTimeMs: result.responseTimeMs,
              tokenUsage: result.usage.totalTokens,
              cost: result.estimatedCostUsd,
            },
          });

          return { ok: true };
        } catch (err) {
          const message =
            err instanceof Error ? err.message : "Unknown error";

          await comparisonRepository.updateModelResponse(modelResponse.id, {
            error: message,
            status: "failed",
          });

          emit({
            type: "error",
            comparisonId,
            responseId: modelResponse.id,
            provider: modelResponse.provider,
            model: modelResponse.model,
            error: message,
          });

          return { ok: false };
        }
      })
    );

    const successCount = results.filter((r) => r.ok).length;
    const total = results.length;
    let status: ComparisonStatus = "COMPLETED";
    if (successCount === 0) status = "FAILED";
    else if (successCount < total) status = "PARTIAL";

    await comparisonRepository.updateStatus(comparisonId, status);

    emit({
      type: "comparison-complete",
      comparisonId,
      status,
    });
  }
}

export const comparisonService = new ComparisonService();
