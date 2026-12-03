/**
 * Loads Isfhan's GitHub repos and npm packages.
 * Used by /api/projects (cached for an hour) and by scripts/update-projects.ts,
 * which saves a copy to data/projects.json for when the APIs are unreachable.
 */
import { person, projectsConfig } from "@/lib/data";

export type Repo = {
  name: string;
  description: string;
  url: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  forks: number;
  topics: string[];
  pushedAt: string;
  featured: boolean;
};

export type Pkg = {
  name: string;
  version: string;
  description: string;
  url: string;
  repo: string | null;
  /** downloads in the last 30 days, null if npm didn't say */
  downloads: number | null;
};

/** BurgerAPI at a glance: the repo plus every package it publishes (burger-api and @burger-api/*). */
export type BurgerStats = {
  stars: number;
  forks: number;
  version: string;
  /** downloads across all BurgerAPI packages in the last 30 days */
  downloads: number;
  /** the same, per day, oldest first */
  daily: { day: string; downloads: number }[];
  packages: string[];
};

export type ProjectsData = { repos: Repo[]; packages: Pkg[]; burger: BurgerStats; updatedAt: string; live?: boolean };

export const isBurgerPackage = (name: string) => name === "burger-api" || name.startsWith("@burger-api/");

type GhRepo = {
  name: string; description: string | null; html_url: string; homepage: string | null; language: string | null;
  stargazers_count: number; forks_count: number; topics?: string[]; pushed_at: string; fork: boolean; archived: boolean;
};

const REVALIDATE = 3600;

function ghHeaders(): HeadersInit {
  const h: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "isfhanos" };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, next: { revalidate: REVALIDATE } } as RequestInit);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json() as Promise<T>;
}

export function shapeRepos(raw: GhRepo[]): Repo[] {
  const { featured, hidden, limit, notes } = projectsConfig;
  const hide = new Set(hidden.map((h) => h.toLowerCase()));
  const own = raw.filter((r) => !r.fork && !r.archived && !hide.has(r.name.toLowerCase()));
  const rank = (name: string) => {
    const i = featured.indexOf(name);
    return i === -1 ? Infinity : i;
  };
  own.sort((a, b) =>
    rank(a.name) - rank(b.name) ||
    b.stargazers_count - a.stargazers_count ||
    Date.parse(b.pushed_at) - Date.parse(a.pushed_at),
  );
  return own.slice(0, limit).map((r) => ({
    name: r.name,
    description: notes[r.name] ?? (r.description ?? "").trim(),
    url: r.html_url,
    homepage: r.homepage || null,
    language: r.language,
    stars: r.stargazers_count,
    forks: r.forks_count,
    topics: r.topics ?? [],
    pushedAt: r.pushed_at,
    featured: featured.includes(r.name),
  }));
}

export async function fetchRepos(): Promise<Repo[]> {
  const pages = await Promise.all(
    [1, 2].map((p) =>
      getJson<GhRepo[]>(`https://api.github.com/users/${person.githubUsername}/repos?per_page=100&page=${p}&sort=pushed`, { headers: ghHeaders() }),
    ),
  );
  return shapeRepos(pages.flat());
}

type NpmSearch = { objects: { package: { name: string; version: string; description?: string; links: { npm: string; repository?: string } } }[] };

export async function fetchPackages(): Promise<Pkg[]> {
  const search = await getJson<NpmSearch>(
    `https://registry.npmjs.org/-/v1/search?text=maintainer:${projectsConfig.npmMaintainer}&size=50`,
  );
  const pkgs = search.objects.map(({ package: p }) => ({
    name: p.name,
    version: p.version,
    description: p.description ?? "",
    url: p.links.npm,
    repo: p.links.repository?.replace(/^git\+/, "").replace(/\.git$/, "") ?? null,
  }));
  const downloads = await Promise.all(
    pkgs.map((p) =>
      getJson<{ downloads: number }>(`https://api.npmjs.org/downloads/point/last-month/${p.name}`)
        .then((d) => d.downloads)
        .catch(() => null),
    ),
  );
  return pkgs
    .map((p, i) => ({ ...p, downloads: downloads[i] }))
    .sort((a, b) => (b.downloads ?? -1) - (a.downloads ?? -1));
}

type NpmRange = { downloads: { day: string; downloads: number }[] };

/** Daily downloads for every BurgerAPI package over the last 30 days, added up per day. */
export async function fetchBurger(repos: Repo[], packages: Pkg[]): Promise<BurgerStats> {
  const names = packages.map((p) => p.name).filter(isBurgerPackage);
  const ranges = await Promise.all(
    names.map((n) => getJson<NpmRange>(`https://api.npmjs.org/downloads/range/last-month/${n}`)),
  );
  const byDay = new Map<string, number>();
  for (const r of ranges) for (const d of r.downloads) byDay.set(d.day, (byDay.get(d.day) ?? 0) + d.downloads);
  const daily = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, downloads]) => ({ day, downloads }));
  const repo = repos.find((r) => r.name === "burger-api");
  return {
    stars: repo?.stars ?? 0,
    forks: repo?.forks ?? 0,
    version: packages.find((p) => p.name === "burger-api")?.version ?? "",
    downloads: daily.reduce((n, d) => n + d.downloads, 0),
    daily,
    packages: names,
  };
}

/** Loads everything. A source that fails falls back to the saved copy. */
export async function fetchProjects(saved: ProjectsData): Promise<ProjectsData> {
  const [r, p] = await Promise.allSettled([fetchRepos(), fetchPackages()]);
  const repos = r.status === "fulfilled" && r.value.length ? r.value : saved.repos;
  const packages = p.status === "fulfilled" && p.value.length ? p.value : saved.packages;
  const burger = await fetchBurger(repos, packages).then(
    (b) => (b.daily.length ? b : saved.burger),
    () => saved.burger,
  );
  return {
    repos,
    packages,
    burger,
    updatedAt: new Date().toISOString(),
    live: r.status === "fulfilled" && p.status === "fulfilled" && burger !== saved.burger,
  };
}
