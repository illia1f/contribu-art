import { NextResponse } from "next/server";
import { requireGitHubSession } from "@/server/auth";
import {
  createUserRepository,
  GitHubServiceError,
  listOwnedRepositories,
} from "@/server/github/repos";

export async function GET() {
  const { session, errorResponse } = await requireGitHubSession();
  if (errorResponse) return errorResponse;

  try {
    const repos = await listOwnedRepositories(session.accessToken);
    return NextResponse.json(repos);
  } catch (error) {
    console.error("Error fetching repositories:", error);
    return NextResponse.json(
      { error: "Failed to fetch repositories" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireGitHubSession();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const newRepo = await createUserRepository(session.accessToken, {
      name: body.name,
      private: body.private,
    });
    return NextResponse.json(newRepo, { status: 201 });
  } catch (error) {
    if (error instanceof GitHubServiceError) {
      if (error.status >= 500) {
        console.error("Error creating repository:", error);
      }
      return NextResponse.json(
        { error: error.message },
        { status: error.status }
      );
    }

    console.error("Error creating repository:", error);
    return NextResponse.json(
      { error: "Failed to create repository. Please try again." },
      { status: 500 }
    );
  }
}
