import type { ContributionCalendar } from "@/types/contributions";

export async function fetchContributions(
  year: number
): Promise<ContributionCalendar> {
  const res = await fetch(`/api/contributions?year=${year}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    const error = await res
      .json()
      .catch(() => ({ error: "Failed to fetch contributions" }));
    throw new Error(error.error || "Failed to fetch contributions");
  }

  return res.json();
}
