import { graphql } from "@octokit/graphql";
import { Octokit } from "@octokit/rest";

export function createOctokit(accessToken: string) {
  return new Octokit({ auth: accessToken });
}

export function createGitHubGraphQL(accessToken: string) {
  return graphql.defaults({
    headers: {
      authorization: `token ${accessToken}`,
    },
  });
}
