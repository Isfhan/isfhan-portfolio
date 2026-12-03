/**
 * The text-only profile card. `curl -L isfhan-portfolio.vercel.app` gets it with ANSI
 * colours (see middleware.ts and app/api/card), and the browser terminal prints the
 * same card with `curl -L isfhan-portfolio.vercel.app`.
 */
import { SITE_URL, activeSocials, burgerApi, jobs, person } from "@/lib/data";
import type { BurgerStats } from "@/lib/projects";

export type Tone = "acc" | "ok" | "dim" | "link" | "bold" | "border";
export type Seg = { t: string; tone?: Tone };
export type Line = Seg[];

const plain = (s: string) => s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
const width = (l: Line) => l.reduce((n, s) => n + [...s.t].length, 0);

/** The card's text, without a frame. The browser terminal frames it with CSS. */
export function cardBody(burger?: BurgerStats | null): Line[] {
  const years = new Date().getFullYear() - person.startedCoding;
  const label = (k: string): Seg => ({ t: k.padEnd(11, " "), tone: "dim" });
  const current = jobs.filter((j) => j.current).map((j) => j.company).join(", ");

  const body: Line[] = [
    [{ t: person.name, tone: "acc" }],
    [{ t: `${person.title} · ${person.location}` }],
    [{ t: plain(person.tagline) }],
    [],
    [label("Work"), { t: current }],
    [label("Writing"), { t: `${years} years of ${person.languages.join(", ")}` }],
  ];
  if (burger?.downloads) {
    body.push([
      label("BurgerAPI"),
      { t: `★ ${burger.stars}`, tone: "ok" },
      { t: " stars · " },
      { t: burger.downloads.toLocaleString("en-US"), tone: "ok" },
      { t: " npm downloads in 30 days" },
    ]);
  }
  body.push([], [label("Web"), { t: SITE_URL, tone: "link" }]);
  for (const s of activeSocials) body.push([label(s.name), { t: s.url, tone: "link" }]);
  body.push(
    [label("Email"), { t: person.email, tone: "link" }],
    [],
    [{ t: "Try BurgerAPI  ", tone: "bold" }, { t: burgerApi.create, tone: "acc" }],
  );

  return body;
}

export const cardFooter: Line = [{ t: `Open ${SITE_URL} for the full desktop.`, tone: "dim" }];

/** The card framed with box-drawing characters, for real terminals. */
export function profileCard(burger?: BurgerStats | null): Line[] {
  const body = cardBody(burger);
  const inner = Math.max(...body.map(width)) + 6;
  const row = (l: Line): Line => [
    { t: "│", tone: "border" },
    { t: "   " },
    ...l,
    { t: " ".repeat(inner - width(l) - 3) },
    { t: "│", tone: "border" },
  ];
  return [
    [{ t: `╭${"─".repeat(inner)}╮`, tone: "border" }],
    row([]),
    ...body.map(row),
    row([]),
    [{ t: `╰${"─".repeat(inner)}╯`, tone: "border" }],
    [{ t: "  " }, ...cardFooter],
  ];
}

const ANSI: Record<Tone, string> = {
  acc: "\x1b[1;38;5;178m",
  ok: "\x1b[38;5;114m",
  dim: "\x1b[38;5;245m",
  link: "\x1b[4;38;5;110m",
  bold: "\x1b[1m",
  border: "\x1b[38;5;29m",
};

export function toAnsi(lines: Line[]): string {
  return "\n" + lines.map((l) => l.map((s) => (s.tone ? `${ANSI[s.tone]}${s.t}\x1b[0m` : s.t)).join("")).join("\n") + "\n\n";
}

export function toPlain(lines: Line[]): string {
  return "\n" + lines.map((l) => l.map((s) => s.t).join("")).join("\n") + "\n\n";
}
