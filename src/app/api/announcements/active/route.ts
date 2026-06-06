import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { announcementRepository } from "@/server/repositories/announcement.repository";

export async function GET() {
  try {
    const all = await announcementRepository.list(false);
    return NextResponse.json({ announcements: all });
  } catch (error) {
    return handleApiError(error);
  }
}
