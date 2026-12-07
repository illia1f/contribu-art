import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getTotalCommits } from "@/lib/contributions";
import { paintContributions } from "@/services/paint";
import type { ContributionWeek } from "@/types/contributions";
import type { CommitMode } from "@/types/paint";
import { toast } from "sonner";

interface UsePaintArgs {
  selectedCells: Map<string, number>;
  weeks: ContributionWeek[];
  /** Called when the modal closes after a successful paint. */
  onSuccess: () => void;
  /** Called when the modal closes after an error with partial progress saved. */
  onPartialError?: () => void;
  /** GitHub username, used by `viewProfile`. */
  username?: string;
}

interface PaintArgs {
  selectedRepo: string | null;
  commitMode: CommitMode;
}

/**
 * The paint state machine: streams progress from the paint API, owns the
 * abort controller, and maps network errors to friendly messages.
 */
export function usePaint({
  selectedCells,
  weeks,
  onSuccess,
  onPartialError,
  username,
}: UsePaintArgs) {
  const [isPainting, setIsPainting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [total, setTotal] = useState(0);
  const [message, setMessage] = useState("");
  const [isDone, setIsDone] = useState(false);
  const [isError, setIsError] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const existingContributions = useMemo(() => {
    const map = new Map<string, number>();
    for (const week of weeks) {
      for (const day of week.contributionDays) {
        map.set(day.date, day.contributionCount);
      }
    }
    return map;
  }, [weeks]);

  const { cells, commitCount } = useMemo(() => {
    const cells = Array.from(selectedCells, ([date, intensity]) => ({
      date,
      intensity,
      existingCount: existingContributions.get(date) || 0,
    }));

    return { cells, commitCount: getTotalCommits(cells) };
  }, [selectedCells, existingContributions]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const paint = useCallback(
    async ({ selectedRepo, commitMode }: PaintArgs) => {
      if (!selectedRepo || commitCount === 0) return;

      const [owner, repo] = selectedRepo.split("/");

      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      setIsPainting(true);
      setProgress(0);
      setTotal(commitCount);
      setMessage("Initializing...");
      setIsDone(false);
      setIsError(false);

      let lastProgress = 0;
      let lastTotal = commitCount;
      let receivedDone = false;

      try {
        await paintContributions(
          {
            owner,
            repo,
            cells,
            incremental: commitMode === "incremental",
          },
          (progressEvent) => {
            lastProgress = progressEvent.progress || 0;
            lastTotal = progressEvent.total || 0;
            setProgress(lastProgress);
            setTotal(lastTotal);
            setMessage(progressEvent.message || "");
            if (progressEvent.isError) {
              setIsError(true);
            }
            if (progressEvent.done) {
              receivedDone = true;
              setIsDone(true);
            }
          },
          abortController.signal
        );

        if (!receivedDone) {
          const progressInfo =
            lastTotal > 0
              ? ` (${lastProgress}/${lastTotal} commits completed)`
              : "";
          setMessage(
            `Error: Connection lost during painting${progressInfo}. Please try again - completed commits are saved.`
          );
          setIsError(true);
          setIsDone(true);
        }
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          console.debug("Paint operation aborted (user navigated away)");
          setIsPainting(false);
          return;
        }
        console.error("Paint error:", error);
        toast.error("Paint operation failed");
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";
        let friendlyMessage = errorMessage;
        if (
          errorMessage.includes("ECONNRESET") ||
          errorMessage.includes("fetch failed")
        ) {
          friendlyMessage =
            "Connection to GitHub was lost. Please check your internet and try again.";
        } else if (errorMessage.includes("ETIMEDOUT")) {
          friendlyMessage =
            "Request timed out. GitHub may be slow - please try again.";
        }
        setMessage(`Error: ${friendlyMessage}`);
        setIsError(true);
        setIsDone(true);
      } finally {
        abortControllerRef.current = null;
      }
    },
    [cells, commitCount]
  );

  const close = useCallback(() => {
    setIsPainting(false);
    if (isDone && !isError) {
      onSuccess();
    } else if (isDone && isError && progress > 0) {
      onPartialError?.();
    }
  }, [isDone, isError, progress, onSuccess, onPartialError]);

  const viewProfile = useCallback(() => {
    if (username) {
      window.open(`https://github.com/${username}`, "_blank");
    }
    close();
  }, [username, close]);

  return {
    commitCount,
    isPainting,
    progress,
    total,
    message,
    isDone,
    isError,
    paint,
    close,
    viewProfile,
  };
}
