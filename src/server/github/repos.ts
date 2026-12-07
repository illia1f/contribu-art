import type { CreateRepositoryInput, Repository } from "@/types/repos";
import { createOctokit } from "./client";

const REPO_NAME_REGEX = /^[a-zA-Z0-9._-]+$/;

export class GitHubServiceError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "GitHubServiceError";
  }
}

interface RawGitHubRepo {
  id: number;
  name: string;
  full_name: string;
  default_branch?: string;
  private: boolean;
  fork: boolean;
}

function mapRepository(repo: RawGitHubRepo): Repository {
  return {
    id: repo.id,
    name: repo.name,
    full_name: repo.full_name,
    default_branch: repo.default_branch || "main",
    private: repo.private,
    fork: repo.fork,
  };
}

export function validateRepositoryName(name: unknown): string {
  if (!name || typeof name !== "string" || name.trim().length === 0) {
    throw new GitHubServiceError("Repository name is required", 400);
  }

  const trimmed = name.trim();
  if (!REPO_NAME_REGEX.test(trimmed)) {
    throw new GitHubServiceError(
      "Repository name can only contain alphanumeric characters, hyphens, underscores, and dots",
      400
    );
  }

  return trimmed;
}

export async function listOwnedRepositories(
  accessToken: string
): Promise<Repository[]> {
  const octokit = createOctokit(accessToken);
  const { data: repos } = await octokit.repos.listForAuthenticatedUser({
    affiliation: "owner",
    sort: "updated",
    per_page: 100,
  });

  const ownedRepos: Repository[] = [];
  for (const repo of repos) {
    if (repo.fork) continue;
    ownedRepos.push(mapRepository(repo));
  }

  return ownedRepos;
}

export async function createUserRepository(
  accessToken: string,
  input: CreateRepositoryInput
): Promise<Repository> {
  const validatedName = validateRepositoryName(input.name);
  const octokit = createOctokit(accessToken);

  try {
    const { data: repo } = await octokit.repos.createForAuthenticatedUser({
      name: validatedName,
      private: input.private === true,
      auto_init: true,
    });

    return mapRepository(repo);
  } catch (error: unknown) {
    throw translateCreateRepoError(error, validatedName);
  }
}

function translateCreateRepoError(
  error: unknown,
  repoName: string
): GitHubServiceError {
  const err = error as {
    status?: number;
    response?: {
      data?: { errors?: { message?: string }[]; message?: string };
    };
    message?: string;
  };

  if (err.status === 422) {
    const message = err.response?.data?.errors?.[0]?.message || err.message;
    if (
      message?.includes("already exists") ||
      message?.includes("name already exists")
    ) {
      return new GitHubServiceError(
        `A repository with the name "${repoName}" already exists`,
        422
      );
    }
    return new GitHubServiceError(
      message || "Invalid repository name or settings",
      422
    );
  }

  if (err.status === 403) {
    const message = err.response?.data?.message || "";
    if (message.includes("rate limit")) {
      return new GitHubServiceError(
        "GitHub API rate limit exceeded. Please try again in a few minutes.",
        429
      );
    }
    return new GitHubServiceError(
      "You don't have permission to create repositories. Please check your GitHub account settings.",
      403
    );
  }

  if (err.status === 401) {
    return new GitHubServiceError(
      "Authentication failed. Please sign in again.",
      401
    );
  }

  return new GitHubServiceError(
    err.message || "Failed to create repository. Please try again.",
    500
  );
}
