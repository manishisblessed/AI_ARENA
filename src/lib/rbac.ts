import { WorkspaceRole } from "@prisma/client";

const ROLE_RANK: Record<WorkspaceRole, number> = {
  VIEWER: 0,
  MEMBER: 1,
  ADMIN: 2,
  OWNER: 3,
};

export function hasMinimumRole(
  userRole: WorkspaceRole,
  required: WorkspaceRole
): boolean {
  return ROLE_RANK[userRole] >= ROLE_RANK[required];
}

export class ForbiddenError extends Error {
  constructor(message = "Forbidden") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends Error {
  constructor(message = "Not found") {
    super(message);
    this.name = "NotFoundError";
  }
}

export class UnauthorizedError extends Error {
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class PlanLimitError extends Error {
  readonly code = "PLAN_LIMIT";
  readonly upgradeRequired = true;

  constructor(message: string) {
    super(message);
    this.name = "PlanLimitError";
  }
}
