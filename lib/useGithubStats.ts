"use client";

import { useEffect, useState } from "react";
import fallback from "@/data/github-stats.json";

export type GithubStats = {
  followers: number;
  publicRepos: number;
  totalStars: number;
  totalForks: number;
  topLanguages: string[];
  live: boolean;
};

let cache: GithubStats | null = null;
let inflight: Promise<GithubStats> | null = null;

const base: GithubStats = { ...fallback, live: false };

export function loadGithubStats(): Promise<GithubStats> {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = fetch("/api/github-stats")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d): GithubStats => (d && d.publicRepos > 0 ? { ...base, ...d, live: true } : base))
      .catch((): GithubStats => base)
      .then((s) => (cache = s));
  }
  return inflight;
}

export function useGithubStats() {
  const [stats, setStats] = useState<GithubStats>(cache ?? base);
  useEffect(() => {
    let on = true;
    loadGithubStats().then((s) => on && setStats(s));
    return () => { on = false; };
  }, []);
  return stats;
}
