import {
  getCommitsNeeded,
  getTargetCommitsForIntensity,
  getTotalCommits,
} from "@/lib/contributions";
import { withRetry } from "@/server/retry";
import type { PaintCell, PaintProgressCallback } from "@/types/paint";
import { createOctokit } from "./client";

export interface PaintGraphParams {
  accessToken: string;
  authorName: string;
  authorEmail: string;
  owner: string;
  repo: string;
  cells: PaintCell[];
  incremental: boolean;
  signal: AbortSignal;
  onProgress: PaintProgressCallback;
}

/**
 * Creates backdated commits in the target GitHub repository to paint the
 * selected contribution cells, reporting progress after each step.
 */
export async function paintContributionGraph({
  accessToken,
  authorName,
  authorEmail,
  owner,
  repo,
  cells,
  incremental,
  signal,
  onProgress,
}: PaintGraphParams): Promise<void> {
  const octokit = createOctokit(accessToken);
  const totalCommits = getTotalCommits(cells);
  let completedCommits = 0;

  try {
    const { data: repoData } = await withRetry(() =>
      octokit.repos.get({
        owner,
        repo,
      })
    );

    const { data: refData } = await withRetry(() =>
      octokit.git.getRef({
        owner,
        repo,
        ref: `heads/${repoData.default_branch}`,
      })
    );

    let latestCommitSha = refData.object.sha;
    const branchRef = refData.ref.replace("refs/", "");

    const { data: commitData } = await withRetry(() =>
      octokit.git.getCommit({
        owner,
        repo,
        commit_sha: latestCommitSha,
      })
    );
    let treeSha = commitData.tree.sha;

    onProgress({
      message: "Starting to paint...",
      progress: 0,
      total: totalCommits,
      done: false,
    });

    for (const cell of cells) {
      const { date, intensity, existingCount } = cell;
      const commitsNeeded = getCommitsNeeded(intensity, existingCount);

      if (commitsNeeded === 0) {
        onProgress({
          message: `Skipped ${date} (already at ${existingCount} commits, target: ${getTargetCommitsForIntensity(intensity)})`,
          progress: completedCommits,
          total: totalCommits,
          done: false,
        });
        continue;
      }

      for (let i = 0; i < commitsNeeded; i++) {
        if (signal.aborted) {
          onProgress({
            message: "Cancelled by user",
            progress: completedCommits,
            total: totalCommits,
            done: true,
          });
          return;
        }

        const filename = `.contribu-art/${date.replace(/-/g, "")}_${i}.txt`;
        const { data: newTree } = await withRetry(() =>
          octokit.git.createTree({
            owner,
            repo,
            base_tree: treeSha,
            tree: [
              {
                path: filename,
                mode: "100644",
                type: "blob",
                content: `Contribu-Art\nDate: ${date}\nCommit: ${i + 1}/${commitsNeeded}\nTimestamp: ${Date.now()}\n`,
              },
            ],
          })
        );

        const commitDate = new Date(`${date}T12:00:00Z`).toISOString();
        const identity = {
          name: authorName,
          email: authorEmail,
          date: commitDate,
        };

        const { data: newCommit } = await withRetry(() =>
          octokit.git.createCommit({
            owner,
            repo,
            message: `🎨 Contribu-Art: ${date}`,
            tree: newTree.sha,
            parents: [latestCommitSha],
            author: identity,
            committer: identity,
          })
        );

        latestCommitSha = newCommit.sha;
        treeSha = newTree.sha;
        completedCommits++;

        onProgress({
          message: `Painted ${date} (${i + 1}/${commitsNeeded})`,
          progress: completedCommits,
          total: totalCommits,
          done: false,
        });
      }

      if (incremental) {
        await withRetry(() =>
          octokit.git.updateRef({
            owner,
            repo,
            ref: branchRef,
            sha: latestCommitSha,
          })
        );
      }
    }

    if (!incremental) {
      await withRetry(() =>
        octokit.git.updateRef({
          owner,
          repo,
          ref: branchRef,
          sha: latestCommitSha,
        })
      );
    }

    onProgress({
      message: "Complete! Your graph has been painted.",
      progress: totalCommits,
      total: totalCommits,
      done: true,
    });
  } catch (error) {
    console.error("Error painting:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    onProgress({
      message: `Error: ${errorMessage}`,
      progress: completedCommits,
      total: totalCommits,
      done: true,
      isError: true,
    });
  }
}
