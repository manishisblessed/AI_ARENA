import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/session";
import { workspaceSchema } from "@/lib/validations/auth";
import { workspaceRepository } from "@/server/repositories/workspace.repository";

export async function GET() {
  try {
    const session = await requireAuth();
    const workspaces = await workspaceRepository.listForUser(
      session.user.id
    );
    return NextResponse.json({ workspaces });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const { name } = workspaceSchema.parse(body);

    const workspace = await workspaceRepository.create(
      name,
      session.user.id
    );

    return NextResponse.json({ workspace }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
