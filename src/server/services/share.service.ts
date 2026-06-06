import { nanoid } from "nanoid";
import { NotFoundError } from "@/lib/rbac";
import { comparisonRepository } from "@/server/repositories/comparison.repository";
import { comparisonService } from "@/server/services/comparison.service";

export class ShareService {
  async createShareLink(comparisonId: string, userId: string) {
    await comparisonService.getForUser(comparisonId, userId);

    const comparison = await comparisonRepository.findById(comparisonId);
    if (!comparison) throw new NotFoundError("Comparison not found");

    if (comparison.shareToken && comparison.isPublic) {
      return {
        shareToken: comparison.shareToken,
        shareUrl: this.buildShareUrl(comparison.shareToken),
      };
    }

    const shareToken = nanoid(12);
    await comparisonRepository.enableSharing(comparisonId, shareToken);

    return {
      shareToken,
      shareUrl: this.buildShareUrl(shareToken),
    };
  }

  async revokeShare(comparisonId: string, userId: string) {
    await comparisonService.getForUser(comparisonId, userId);
    await comparisonRepository.disableSharing(comparisonId);
    return { success: true };
  }

  async getPublicComparison(shareToken: string) {
    const comparison =
      await comparisonRepository.findByShareToken(shareToken);
    if (!comparison || !comparison.isPublic) {
      throw new NotFoundError("Shared comparison not found");
    }
    return comparison;
  }

  private buildShareUrl(shareToken: string): string {
    const base =
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    return `${base}/compare/shared/${shareToken}`;
  }
}

export const shareService = new ShareService();
