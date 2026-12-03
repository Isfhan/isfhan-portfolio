"use client";

import { useEffect, useState } from "react";
import saved from "@/data/projects.json";
import type { ProjectsData } from "@/lib/projects";

const base: ProjectsData = { ...(saved as ProjectsData), live: false };
let cache: ProjectsData | null = null;
let inflight: Promise<ProjectsData> | null = null;

export function loadProjects(): Promise<ProjectsData> {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = fetch("/api/projects")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: ProjectsData) => (d?.repos?.length ? d : base))
      .catch(() => base)
      .then((d) => (cache = d));
  }
  return inflight;
}

/** Starts with the saved copy so the app renders instantly, then swaps in live data. */
export function useProjects() {
  const [data, setData] = useState<ProjectsData>(cache ?? base);
  useEffect(() => {
    let on = true;
    loadProjects().then((d) => on && setData(d));
    return () => { on = false; };
  }, []);
  return data;
}

export const savedProjects = base;

/** Whatever is loaded right now, without waiting: live data if it has arrived, else the saved copy. */
export const peekProjects = (): ProjectsData => cache ?? base;
