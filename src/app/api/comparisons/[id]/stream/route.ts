import { handleApiError } from "@/lib/api-error";
import { requireAuth } from "@/lib/session";
import { comparisonService } from "@/server/services/comparison.service";
import type { SSEEvent } from "@/server/services/comparison.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

type RouteContext = { params: Promise<{ id: string }> };

function formatSSE(event: SSEEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;

    // Pre-validate access before opening the SSE stream
    await comparisonService.getForUser(id, session.user.id);

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        const emit = (event: SSEEvent) => {
          controller.enqueue(encoder.encode(formatSSE(event)));
        };

        // Prime the connection so the browser opens the EventSource and
        // intermediate events flush immediately instead of being buffered
        // until the stream closes.
        controller.enqueue(encoder.encode(": open\n\n"));

        try {
          await comparisonService.runStreaming(
            id,
            session.user.id,
            emit
          );
        } catch (err) {
          const message =
            err instanceof Error ? err.message : "Stream failed";
          emit({
            type: "error",
            comparisonId: id,
            responseId: "",
            provider: "",
            model: "",
            error: message,
          });
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        // Disable response buffering on proxies (nginx) and other
        // intermediaries so each delta reaches the client as it is produced.
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
