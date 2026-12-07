import type { ContributionCalendar } from "@/types/contributions";
import { createGitHubGraphQL } from "./client";

interface ContributionsGraphQLResponse {
  user: {
    contributionsCollection: {
      contributionCalendar: ContributionCalendar;
    };
  };
}

const CONTRIBUTIONS_QUERY = `
  query($username: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $username) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }
`;

export async function fetchUserContributions(
  accessToken: string,
  username: string,
  year: number
): Promise<ContributionCalendar> {
  const graphqlClient = createGitHubGraphQL(accessToken);

  const response = await graphqlClient<ContributionsGraphQLResponse>(
    CONTRIBUTIONS_QUERY,
    {
      username,
      from: `${year}-01-01T00:00:00Z`,
      to: `${year}-12-31T23:59:59Z`,
    }
  );

  return response.user.contributionsCollection.contributionCalendar;
}
