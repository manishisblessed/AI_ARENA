import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-error";
import { requireAdmin } from "@/lib/session";
import { auditService } from "@/server/services/audit.service";

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  userId: z.string().cuid().optional(),
  action: z.string().optional(),
});

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse({
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
      userId: searchParams.get("userId") ?? undefined,
      action: searchParams.get("action") ?? undefined,
    });
    const result = await auditService.listAll(query);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
