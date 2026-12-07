import type {
  PaintProgress,
  PaintProgressCallback,
  PaintRequest,
} from "@/types/paint";

/**
 * Paints contributions to a repository
 * @param request - Paint request parameters
 * @param onProgress - Optional callback for progress updates
 * @param signal - Optional AbortSignal to cancel the operation
 * @returns Promise that resolves when painting is complete
 */
export async function paintContributions(
  request: PaintRequest,
  onProgress?: PaintProgressCallback,
  signal?: AbortSignal
): Promise<void> {
  const response = await fetch("/api/paint", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    signal,
    body: JSON.stringify({
      owner: request.owner,
      repo: request.repo,
      cells: request.cells,
      incremental: request.incremental,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to start painting");
  }

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();

  if (!reader) {
    throw new Error("No response stream");
  }

  let buffer = "";

  const processLine = (rawLine: string): boolean => {
    const line = rawLine.trimEnd();
    if (!line.startsWith("data: ")) return false;

    try {
      const data: PaintProgress = JSON.parse(line.slice(6));
      if (onProgress) {
        onProgress(data);
      }
      return Boolean(data.done);
    } catch (parseError) {
      console.warn("Failed to parse SSE event:", {
        line: line.substring(0, 100),
        error:
          parseError instanceof Error ? parseError.message : String(parseError),
      });
      return false;
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (processLine(line)) {
        return;
      }
    }
  }

  buffer += decoder.decode();
  if (buffer.length > 0) {
    for (const line of buffer.split("\n")) {
      if (processLine(line)) {
        return;
      }
    }
  }
}
