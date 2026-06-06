import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-error";
import { requireAdmin } from "@/lib/session";
import { adminService } from "@/server/services/admin.service";

const querySchema = z.object({
  days: z.coerce.number().int().min(1).max(90).default(30),
});

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const { days } = querySchema.parse({
      days: searchParams.get("days") ?? undefined,
    });
    const usage = await adminService.getPlatformUsage(days);
    return NextResponse.json({ usage });
  } catch (error) {
    return handleApiError(error);
  }
}
