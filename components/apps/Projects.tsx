"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useOS, useTarget } from "@/components/os/context";
import { Glyph } from "@/components/os/Icons";
import { person } from "@/lib/data";
import { useProjects } from "@/lib/useProjects";
import type { Pkg, Repo } from "@/lib/projects";

type View = "featured" | "all" | "npm" | `lang:${string}`;

const LANG_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#e0b81f",
  Python: "#3572a5",
  PHP: "#4f5d95",
  HTML: "#e34c26",
  CSS: "#663399",
  "Jupyter Notebook": "#da5b0b",
};

const num = new Intl.NumberFormat("en-US");
const month = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

export default function Projects() {
  const os = useOS();
  const { repos, packages, live } = useProjects();
  const [view, setView] = useState<View>("featured");
  const [sel, setSel] = useState<string | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  const languages = useMemo(() => {
    const count = new Map<string, number>();
    for (const r of repos) if (r.language) count.set(r.language, (count.get(r.language) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1]);
  }, [repos]);

  const shown = useMemo(() => {
    if (view === "featured") return repos.filter((r) => r.featured);
    if (view.startsWith("lang:")) return repos.filter((r) => r.language === view.slice(5));
    return repos;
  }, [repos, view]);

  const downloads = packages.reduce((n, p) => n + (p.downloads ?? 0), 0);
  const stars = repos.reduce((n, r) => n + r.stars, 0);

  // Spotlight and the terminal open this app at "repo:<name>" or "npm:<name>"
  useTarget("projects", (key) => {
    const [kind, name] = key.split(/:(.*)/s);
    if (kind === "view" && name === "npm") { setView("npm"); setSel(null); return; }
    if (kind === "npm") setView("npm");
    else if (kind === "repo") {
      const r = repos.find((x) => x.name.toLowerCase() === name.toLowerCase());
      if (!r) return;
      setView(r.featured ? "featured" : "all");
      setSel(`repo:${r.name}`);
      return;
    } else return;
    setSel(`${kind}:${name}`);
  });

  useEffect(() => {
    if (!sel) return;
    const el = mainRef.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(sel)}"]`);
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [sel, view]);

  const title =
    view === "featured" ? "Pinned" : view === "all" ? "All repositories" : view === "npm" ? "npm packages" : view.slice(5);

  const side = (v: View, label: string, count: number, dot?: string) => (
    <li>
      <button type="button" className={view === v ? "is-sel" : ""} aria-pressed={view === v} onClick={() => { setView(v); setSel(null); }}>
        {dot ? <i className="lang-dot" style={{ background: dot }} /> : null}
        <span>{label}</span>
        <span className="proj-count">{count}</span>
      </button>
    </li>
  );

  return (
    <div className="app proj">
      <nav className="proj-side" aria-label="Project folders">
        <p className="proj-side-h">Favorites</p>
        <ul>
          {side("featured", "Pinned", repos.filter((r) => r.featured).length)}
          {side("all", "All repositories", repos.length)}
          {side("npm", "npm packages", packages.length)}
        </ul>
        <p className="proj-side-h">Languages</p>
        <ul>
          {languages.map(([l, n]) => side(`lang:${l}`, l, n, LANG_COLORS[l] ?? "#9a907f"))}
        </ul>
      </nav>

      <section className="proj-main" ref={mainRef} aria-live="polite">
        <header className="proj-head">
          <h1>{title}</h1>
          <p className="muted">
            {num.format(stars)} stars on GitHub · {num.format(downloads)} npm downloads last month
            {!live && <span className="proj-saved"> · saved copy</span>}
          </p>
        </header>

        {view === "npm" ? (
          <ul className="proj-grid">
            {packages.map((p) => <PkgCard key={p.name} p={p} sel={sel === `npm:${p.name}`} />)}
          </ul>
        ) : (
          <ul className="proj-grid">
            {shown.map((r) => (
              <RepoCard key={r.name} r={r} sel={sel === `repo:${r.name}`} onBurger={() => os.open("burger-api")} />
            ))}
          </ul>
        )}

        <p className="proj-foot muted">
          Everything here loads from{" "}
          <a href={`https://github.com/${person.githubUsername}?tab=repositories`} target="_blank" rel="noopener">GitHub</a> and{" "}
          <a href={`https://www.npmjs.com/~isfhan`} target="_blank" rel="noopener">npm</a>.
        </p>
      </section>
    </div>
  );
}

function RepoCard({ r, sel, onBurger }: { r: Repo; sel: boolean; onBurger: () => void }) {
  return (
    <li className={"proj-card" + (sel ? " is-sel" : "")} data-key={`repo:${r.name}`}>
      <div className="proj-card-top">
        <h2>{r.name}</h2>
        {r.featured && <span className="proj-pin">Pinned</span>}
      </div>
      <p className="proj-desc">{r.description || <span className="muted">No description yet.</span>}</p>
      <p className="proj-meta">
        {r.language && <span><i className="lang-dot" style={{ background: LANG_COLORS[r.language] ?? "#9a907f" }} />{r.language}</span>}
        <span aria-label={`${r.stars} stars`}>★ {num.format(r.stars)}</span>
        {r.forks > 0 && <span aria-label={`${r.forks} forks`}>⑂ {r.forks}</span>}
        <span>Updated {month.format(new Date(r.pushedAt))}</span>
      </p>
      <div className="proj-links">
        <a className="btn small" href={r.url} target="_blank" rel="noopener">Code {Glyph.external}</a>
        {r.homepage && <a className="btn small" href={r.homepage} target="_blank" rel="noopener">Live {Glyph.external}</a>}
        {r.name === "burger-api" && <button type="button" className="btn small primary" onClick={onBurger}>Open BurgerAPI</button>}
      </div>
    </li>
  );
}

function PkgCard({ p, sel }: { p: Pkg; sel: boolean }) {
  return (
    <li className={"proj-card" + (sel ? " is-sel" : "")} data-key={`npm:${p.name}`}>
      <div className="proj-card-top">
        <h2><code>{p.name}</code></h2>
        <span className="proj-ver">v{p.version}</span>
      </div>
      <p className="proj-desc">{p.description}</p>
      <p className="proj-meta">
        {p.downloads !== null && <span>{num.format(p.downloads)} downloads last month</span>}
      </p>
      <div className="proj-links">
        <a className="btn small" href={p.url} target="_blank" rel="noopener">npm {Glyph.external}</a>
        {p.repo && <a className="btn small" href={p.repo} target="_blank" rel="noopener">Code {Glyph.external}</a>}
        <code className="proj-install">bun add {p.name}</code>
      </div>
    </li>
  );
}
