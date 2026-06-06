import { auditRepository } from "@/server/repositories/audit.repository";

export type AuditAction =
  | "comparison.create"
  | "comparison.share"
  | "comparison.export"
  | "comparison.judge"
  | "comparison.winner"
  | "auth.register"
  | "billing.checkout";

export class AuditService {
  async log(params: {
    userId?: string;
    action: AuditAction | string;
    resource: string;
    resourceId?: string;
    metadata?: Record<string, unknown>;
    ip?: string;
    userAgent?: string;
  }) {
    try {
      return await auditRepository.create(params);
    } catch (err) {
      console.error("[AuditLog]", err);
      return null;
    }
  }

  async getUserLogs(userId: string, limit = 50) {
    return auditRepository.listForUser(userId, limit);
  }

  async listAll(params: {
    page: number;
    limit: number;
    userId?: string;
    action?: string;
  }) {
    return auditRepository.listAll(params);
  }
}

export const auditService = new AuditService();
