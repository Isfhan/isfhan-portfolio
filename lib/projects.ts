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

export type ProjectsData = { repos: Repo[]; packages: Pkg[]; updatedAt: string; live?: boolean };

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

/** Loads both lists. A source that fails falls back to the saved copy. */
export async function fetchProjects(saved: ProjectsData): Promise<ProjectsData> {
  const [repos, packages] = await Promise.allSettled([fetchRepos(), fetchPackages()]);
  const ok = repos.status === "fulfilled" && packages.status === "fulfilled";
  return {
    repos: repos.status === "fulfilled" && repos.value.length ? repos.value : saved.repos,
    packages: packages.status === "fulfilled" && packages.value.length ? packages.value : saved.packages,
    updatedAt: new Date().toISOString(),
    live: ok,
  };
}
