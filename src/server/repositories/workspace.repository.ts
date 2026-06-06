import type { WorkspaceRole } from "@prisma/client";
import { db } from "@/lib/db";

export class WorkspaceRepository {
  async findMembership(workspaceId: string, userId: string) {
    const member = await db.workspaceMember.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
      include: { workspace: true },
    });
    if (member) return member;

    const owned = await db.workspace.findFirst({
      where: { id: workspaceId, ownerId: userId },
    });
    if (owned) {
      return {
        id: `owner-${owned.id}`,
        workspaceId: owned.id,
        userId,
        role: "OWNER" as WorkspaceRole,
        createdAt: owned.createdAt,
        workspace: owned,
      };
    }
    return null;
  }

  async listForUser(userId: string) {
    const [owned, memberships] = await Promise.all([
      db.workspace.findMany({
        where: { ownerId: userId },
        orderBy: { createdAt: "desc" },
      }),
      db.workspaceMember.findMany({
        where: { userId },
        include: { workspace: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const seen = new Set<string>();
    const workspaces: Array<{
      id: string;
      name: string;
      role: WorkspaceRole;
      createdAt: Date;
    }> = [];

    for (const w of owned) {
      if (!seen.has(w.id)) {
        seen.add(w.id);
        workspaces.push({
          id: w.id,
          name: w.name,
          role: "OWNER",
          createdAt: w.createdAt,
        });
      }
    }

    for (const m of memberships) {
      if (!seen.has(m.workspaceId)) {
        seen.add(m.workspaceId);
        workspaces.push({
          id: m.workspace.id,
          name: m.workspace.name,
          role: m.role,
          createdAt: m.workspace.createdAt,
        });
      }
    }

    return workspaces;
  }

  async create(name: string, ownerId: string) {
    return db.workspace.create({
      data: {
        name,
        ownerId,
        members: {
          create: { userId: ownerId, role: "OWNER" },
        },
      },
    });
  }

  async getById(id: string) {
    return db.workspace.findUnique({ where: { id } });
  }
}

export const workspaceRepository = new WorkspaceRepository();
