"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { APPS } from "@/lib/apps";
import { activeSocials, certificates, education, jobs, person, skills } from "@/lib/data";
import { COMMANDS } from "@/lib/terminal/commands";
import { useProjects } from "@/lib/useProjects";
import { useOS } from "./context";
import { AppIcon, Glyph, OSLogo } from "./Icons";

type Item = {
  id: string;
  group: string;
  title: string;
  sub?: string;
  /** extra words that should match but aren't shown */
  keywords?: string;
  icon: ReactNode;
  go: () => void;
};

const GROUPS = ["Apps", "Projects", "npm packages", "Experience", "Skills", "Commands", "Education", "Certificates", "Links", "Actions"];
const PER_GROUP = 5;

const Tile = ({ children, mono }: { children: ReactNode; mono?: boolean }) => (
  <span className={"spot-tile" + (mono ? " is-mono" : "")} aria-hidden="true">{children}</span>
);

const openUrl = (url: string) => window.open(url, "_blank", "noopener");

/** 0 means no match. Every word of the query has to match the title, subtitle or keywords. */
function score(q: string, it: Item): number {
  const title = it.title.toLowerCase();
  const rest = `${it.sub ?? ""} ${it.keywords ?? ""}`.toLowerCase();
  let total = 0;
  for (const w of q.split(/\s+/).filter(Boolean)) {
    let s = 0;
    if (title.startsWith(w)) s = 100;
    else if (new RegExp(`[\\s\\-_/.@(]${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(title)) s = 80;
    else if (title.includes(w)) s = 60;
    else if (rest.includes(w)) s = 35;
    if (!s) return 0;
    total += s;
  }
  return total;
}


export default function Spotlight({ onClose }: { onClose: () => void }) {
  const os = useOS();
  const { repos, packages } = useProjects();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const uid = useId();

  const items = useMemo<Item[]>(() => {
    const out: Item[] = [];
    for (const a of APPS)
      out.push({ id: `app-${a.id}`, group: "Apps", title: a.title, sub: a.description, icon: <AppIcon id={a.id} size={26} />, go: () => os.open(a.id) });
    for (const r of repos)
      out.push({
        id: `repo-${r.name}`, group: "Projects", title: r.name, sub: r.description || undefined,
        keywords: [r.language, ...r.topics, r.featured ? "pinned featured" : ""].join(" "),
        icon: <AppIcon id="projects" size={26} />, go: () => os.open("projects", `repo:${r.name}`),
      });
    for (const p of packages)
      out.push({
        id: `npm-${p.name}`, group: "npm packages", title: p.name, sub: p.description, keywords: "npm package library",
        icon: <Tile mono>npm</Tile>, go: () => os.open("projects", `npm:${p.name}`),
      });
    for (const j of jobs)
      out.push({
        id: `job-${j.id}`, group: "Experience", title: `${j.role}`, sub: `${j.company}, ${j.period}`,
        keywords: `${j.company} ${j.stack.join(" ")} job work`, icon: <AppIcon id="experience" size={26} />,
        go: () => os.open("experience", j.id),
      });
    for (const g of skills)
      for (const s of g.items)
        out.push({ id: `skill-${s}`, group: "Skills", title: s, sub: g.note, keywords: g.group, icon: <AppIcon id="skills" size={26} />, go: () => os.open("skills") });
    for (const [k, c] of Object.entries(COMMANDS))
      if (!c.hidden)
        out.push({
          id: `cmd-${k}`, group: "Commands", title: c.usage ?? k, sub: c.desc, keywords: "terminal command run",
          icon: <Tile mono>$</Tile>, go: () => os.run(k),
        });
    for (const e of education)
      out.push({ id: `edu-${e.title}`, group: "Education", title: e.title, sub: `${e.school}, ${e.period}`, keywords: "study school diploma", icon: <AppIcon id="education" size={26} />, go: () => os.open("education") });
    for (const c of certificates)
      out.push({ id: `cert-${c.title}`, group: "Certificates", title: c.title, sub: `${c.by}, opens the certificate`, keywords: "certificate certification verified", icon: <AppIcon id="education" size={26} />, go: () => openUrl(c.url) });
    for (const s of activeSocials)
      out.push({ id: `link-${s.name}`, group: "Links", title: s.name, sub: s.url.replace(/^https?:\/\/(www\.)?/, ""), keywords: "social profile", icon: <Tile>{Glyph.external}</Tile>, go: () => openUrl(s.url) });
    out.push(
      { id: "act-mail", group: "Actions", title: "Email Isfhan", sub: person.email, keywords: "contact hire message mail", icon: <AppIcon id="contact" size={26} />, go: () => os.open("contact") },
      { id: "act-copy", group: "Actions", title: "Copy email address", sub: person.email, keywords: "clipboard contact", icon: <Tile>{Glyph.copy}</Tile>, go: () => navigator.clipboard?.writeText(person.email) },
      { id: "act-cv", group: "Actions", title: "Download résumé", sub: "PDF", keywords: "resume cv download", icon: <AppIcon id="resume" size={26} />, go: () => os.open("resume") },
      { id: "act-burger", group: "Actions", title: "Create a BurgerAPI app", sub: "Runs the CLI in the terminal", keywords: "bun bunx scaffold new project", icon: <Tile mono>$</Tile>, go: () => os.run("bunx @burger-api/cli create my-api") },
      { id: "act-restart", group: "Actions", title: "Restart IsfhanOS", sub: "Play the boot screen again", keywords: "reboot reload", icon: <OSLogo size={26} />, go: () => os.restart() },
      { id: "act-src", group: "Actions", title: "View this site’s source", sub: "github.com/Isfhan/isfhan-portfolio", keywords: "code repo github", icon: <Tile>{Glyph.external}</Tile>, go: () => openUrl("https://github.com/Isfhan/isfhan-portfolio") },
    );
    return out;
  }, [os, repos, packages]);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return items.filter((i) => i.group === "Apps" || ["act-mail", "act-cv", "act-burger"].includes(i.id));
    const scored = items.map((it) => ({ it, s: score(query, it) })).filter((x) => x.s > 0);
    // best group first, then keep each group's best few
    const best = new Map<string, number>();
    for (const { it, s } of scored) best.set(it.group, Math.max(best.get(it.group) ?? 0, s));
    const groups = [...best.keys()].sort((a, b) => best.get(b)! - best.get(a)! || GROUPS.indexOf(a) - GROUPS.indexOf(b));
    return groups.flatMap((g) =>
      scored.filter((x) => x.it.group === g).sort((a, b) => b.s - a.s).slice(0, PER_GROUP).map((x) => x.it),
    );
  }, [items, q]);

  useEffect(() => setActive(0), [q]);
  useEffect(() => inputRef.current?.focus(), []);
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (it: Item | undefined) => {
    if (!it) return;
    onClose();
    it.go();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (results.length ? (a + 1) % results.length : 0)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (results.length ? (a - 1 + results.length) % results.length : 0)); }
    else if (e.key === "Enter") { e.preventDefault(); choose(results[active]); }
    else if (e.key === "Escape") { e.preventDefault(); onClose(); }
  };

  const optId = (i: number) => `${uid}-opt-${i}`;
  let lastGroup = "";

  return (
    <div className="spot-wrap" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="spot" role="dialog" aria-modal="true" aria-label="Search IsfhanOS">
        <div className="spot-field">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2.2" fill="none" /><path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKey}
            placeholder="Search apps, projects, jobs, skills, commands…"
            role="combobox"
            aria-expanded="true"
            aria-controls={`${uid}-list`}
            aria-activedescendant={results[active] ? optId(active) : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="spot-esc">esc</kbd>
        </div>
        <ul className="spot-list" id={`${uid}-list`} role="listbox" ref={listRef} aria-label="Results">
          {results.length === 0 && (
            <li className="spot-empty" role="presentation">
              Nothing for “{q}”. <button type="button" onClick={() => { onClose(); os.run(q.trim()); }}>Run it in the terminal</button>
            </li>
          )}
          {results.map((it, i) => {
            const head = it.group !== lastGroup ? (lastGroup = it.group) : null;
            return (
              <li key={it.id} role="presentation">
                {head && <p className="spot-group" role="presentation">{head}</p>}
                <div
                  id={optId(i)}
                  data-i={i}
                  role="option"
                  aria-selected={i === active}
                  className={"spot-item" + (i === active ? " is-active" : "")}
                  onPointerMove={() => i !== active && setActive(i)}
                  onClick={() => choose(it)}
                >
                  {it.icon}
                  <span className="spot-text">
                    <span className="spot-title">{it.title}</span>
                    {it.sub && <span className="spot-sub">{it.sub}</span>}
                  </span>
                  {i === active && <kbd className="spot-enter" aria-hidden="true">↵</kbd>}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="spot-foot" aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> to move <kbd>↵</kbd> to open <kbd>esc</kbd> to close</p>
      </div>
    </div>
  );
}
