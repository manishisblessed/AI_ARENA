import { comparisonRepository } from "@/server/repositories/comparison.repository";
import { comparisonService } from "@/server/services/comparison.service";

export class MetricsService {
  async getWorkspaceMetrics(workspaceId: string, userId: string) {
    await comparisonService.assertWorkspaceAccess(
      workspaceId,
      userId,
      "VIEWER"
    );
    return comparisonRepository.getMetricsForWorkspace(workspaceId, userId);
  }
}

export const metricsService = new MetricsService();
