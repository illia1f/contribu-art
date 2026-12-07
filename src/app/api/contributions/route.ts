import { NextResponse } from "next/server";
import { requireGitHubSession } from "@/server/auth";
import { fetchUserContributions } from "@/server/github/contributions";

export async function GET(request: Request) {
  const { session, errorResponse } = await requireGitHubSession();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const rawYear = searchParams.get("year");
  const currentYear = new Date().getFullYear();
  const year =
    rawYear === null || rawYear.trim() === "" ? currentYear : Number(rawYear);

  if (!Number.isInteger(year) || year < 2000 || year > currentYear + 1) {
    return NextResponse.json(
      { error: "Invalid year parameter" },
      { status: 400 }
    );
  }

  try {
    const calendar = await fetchUserContributions(
      session.accessToken,
      session.username,
      year
    );
    return NextResponse.json(calendar);
  } catch (error) {
    console.error("Error fetching contributions:", error);
    return NextResponse.json(
      { error: "Failed to fetch contributions" },
      { status: 500 }
    );
  }
}
