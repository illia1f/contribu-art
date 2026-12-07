"use client";

import { useEffect, useState } from "react";
import { fetchGitHubRepoInfo } from "@/services/github";

export function useRepoStarCount(owner: string, repo: string) {
  const [starCount, setStarCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    fetchGitHubRepoInfo(owner, repo)
      .then((data) => {
        if (active && data.stargazers_count !== undefined) {
          setStarCount(data.stargazers_count);
        }
      })
      .catch((error) => {
        console.error("Failed to fetch star count:", error);
      });

    return () => {
      active = false;
    };
  }, [owner, repo]);

  return starCount;
}
