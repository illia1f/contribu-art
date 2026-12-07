import { NextResponse } from "next/server";
import { getTotalCommits } from "@/lib/contributions";
import { requireGitHubSession } from "@/server/auth";
import { paintContributionGraph } from "@/server/github/paint";
import type { PaintProgress, PaintRequest } from "@/types/paint";

export async function POST(request: Request) {
  const { session, errorResponse } = await requireGitHubSession();
  if (errorResponse) return errorResponse;

  const {
    owner,
    repo,
    cells,
    incremental = false,
  }: PaintRequest = await request.json();

  if (!owner || !repo || !cells || cells.length === 0) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  if (getTotalCommits(cells) === 0) {
    return NextResponse.json(
      {
        error:
          "No commits needed - all selected cells are already at or above target levels",
      },
      { status: 400 }
    );
  }

  const encoder = new TextEncoder();
  const abortController = new AbortController();
  const onAbort = () => abortController.abort();

  if (request.signal.aborted) {
    abortController.abort();
  } else {
    request.signal.addEventListener("abort", onAbort, { once: true });
  }

  let isClosed = false;

  const stream = new ReadableStream({
    async start(controller) {
      const sendProgress = (event: PaintProgress) => {
        if (isClosed) return;
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(event)}\n\n`)
          );
        } catch {
          isClosed = true;
        }
      };

      try {
        await paintContributionGraph({
          accessToken: session.accessToken,
          authorName: session.user?.name || session.username,
          authorEmail:
            session.user?.email ||
            `${session.username}@users.noreply.github.com`,
          owner,
          repo,
          cells,
          incremental,
          signal: abortController.signal,
          onProgress: sendProgress,
        });
      } finally {
        request.signal.removeEventListener("abort", onAbort);
        if (!isClosed) {
          isClosed = true;
          try {
            controller.close();
          } catch {
            // Stream was already closed or cancelled by the client.
          }
        }
      }
    },
    cancel() {
      isClosed = true;
      abortController.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
