import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { requireAdmin } from "@/lib/session";
import { adminUsersQuerySchema } from "@/lib/validations/admin";
import { adminService } from "@/server/services/admin.service";

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const query = adminUsersQuerySchema.parse({
      q: searchParams.get("q") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await adminService.listUsers(query);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
