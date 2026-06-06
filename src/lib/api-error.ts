import { NextResponse } from "next/server";
import {
  ForbiddenError,
  NotFoundError,
  PlanLimitError,
  UnauthorizedError,
} from "@/lib/rbac";
import { ZodError } from "zod";
import { captureException } from "@/lib/sentry";

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof UnauthorizedError) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
  if (error instanceof ForbiddenError) {
    return NextResponse.json({ error: error.message }, { status: 403 });
  }
  if (error instanceof PlanLimitError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
        upgradeRequired: error.upgradeRequired,
      },
      { status: 402 }
    );
  }
  if (error instanceof NotFoundError) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }
  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Validation failed", details: error.flatten() },
      { status: 400 }
    );
  }
  if (error instanceof SyntaxError) {
    return NextResponse.json(
      { error: "Invalid JSON in request body" },
      { status: 400 }
    );
  }
  if (error instanceof Error) {
    console.error("[API Error]", error);
    captureException(error);
    const message =
      process.env.NODE_ENV === "development"
        ? error.message || "Internal server error"
        : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}
