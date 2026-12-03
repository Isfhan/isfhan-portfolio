/**
 * Share images (1200×630) for every app: /og/home, /og/about, /og/terminal…
 * They are drawn once at build time and linked from each page's Open Graph and Twitter tags.
 */
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import { APPS, appById, type AppId } from "@/lib/apps";
import { AppIcon } from "@/components/os/Icons";
import { burgerApi, certificates, jobs, person, skills } from "@/lib/data";
import saved from "@/data/projects.json";
import type { ProjectsData } from "@/lib/projects";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ id: "home" }, ...APPS.map((a) => ({ id: a.id }))];
}

const W = 1200;
const H = 630;
const C = {
  green: "#0D3B2B", deep: "#061A12", mustard: "#E0A21F", cream: "#F8F3EA", bar: "#EFE6D4",
  ink: "#221F1A", muted: "#6B6254", line: "rgba(34,31,26,0.13)", term: "#17140F", termBar: "#221E18",
  termInk: "#EDE5D4", termDim: "#91877A", ketchup: "#C9442E", lettuce: "#4FA35F", ok: "#8BD49A", acc: "#F3C969",
};

const root = process.cwd();
const asset = (p: string) => readFile(join(root, p));
const dataUri = async (p: string, type: string) => `data:${type};base64,${(await asset(p)).toString("base64")}`;

const num = new Intl.NumberFormat("en-US");
const years = new Date().getFullYear() - person.startedCoding;
const projects = saved as ProjectsData;
const downloads = projects.packages.reduce((n, p) => n + (p.downloads ?? 0), 0);
const burgerStars = projects.repos.find((r) => r.name === "burger-api")?.stars ?? 0;
const skillCount = skills.reduce((n, g) => n + g.items.length, 0);

/** Headline and supporting line for each card. */
function copy(id: AppId | "home"): { title: string; window: string; line: string; chips: string[] } {
  switch (id) {
    case "home":
      return { title: person.name, window: "About Isfhan", line: `${person.title} from ${person.location}. ${person.tagline}.`, chips: ["TypeScript", "Bun", "Node.js", "PHP", "Python"] };
    case "about":
      return { title: person.name, window: "About Isfhan", line: person.bio[0], chips: [person.location, `${years} years of code`] };
    case "experience":
      return { title: `${years} years of shipping`, window: "Experience", line: `${jobs[0].role} at ${jobs[0].company}. Before that ${jobs.slice(1, 4).map((j) => j.company).join(", ")} and more.`, chips: jobs.slice(0, 4).map((j) => j.company) };
    case "burger-api":
      return { title: "BurgerAPI", window: "BurgerAPI", line: `${burgerApi.tagline}. Pakistan’s first Bun.js framework.`, chips: [`${burgerStars} GitHub stars`, `${num.format(downloads)} npm downloads/mo`] };
    case "projects":
      return { title: "Projects", window: "Projects", line: "Open source repos and npm packages, live from GitHub and npm.", chips: [`${projects.repos.length} repos`, `${projects.packages.length} npm packages`, `${num.format(downloads)} downloads/mo`] };
    case "skills":
      return { title: "Skills", window: "Skills", line: `${skillCount} packages installed, from TypeScript and Bun to Laravel, Postgres and TensorFlow.`, chips: skills.map((g) => `@isfhan/${g.group}`).slice(0, 4) };
    case "education":
      return { title: "Education", window: "Education", line: `Diplomas in AI and cloud computing, plus ${certificates.length} verified certificates.`, chips: ["PIAIC", "UIT University", "freeCodeCamp", "MongoDB"] };
    case "contact":
      return { title: "Let’s build something", window: "Contact", line: `Open to full stack and backend work. Write to ${person.email}.`, chips: ["Remote", "Karachi, Pakistan"] };
    case "resume":
      return { title: "Résumé", window: "Résumé.pdf", line: `${person.name}, ${person.title.toLowerCase()}. Download the PDF.`, chips: ["PDF"] };
    case "terminal":
      return { title: "Terminal", window: "Terminal", line: appById("terminal")!.description, chips: [] };
  }
}

const Lights = () => (
  <div style={{ display: "flex", gap: 10 }}>
    {[C.ketchup, C.mustard, C.lettuce].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
  </div>
);

function Frame({ logo, children }: { logo: string; children: ReactNode }) {
  return (
    <div
      style={{
        width: W, height: H, display: "flex", flexDirection: "column", position: "relative", overflow: "hidden",
        background: `radial-gradient(circle at 30% 20%, #145a40 0%, ${C.green} 45%, ${C.deep} 100%)`, fontFamily: "Bricolage",
      }}
    >
      {/* wallpaper wordmark */}
      <div style={{ position: "absolute", left: -20, bottom: -120, fontSize: 380, fontWeight: 700, color: "rgba(255,255,255,0.045)", letterSpacing: -12 }}>
        isfhan
      </div>
      {/* menubar */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, height: 56, padding: "0 32px", background: "rgba(4,18,12,0.55)", color: C.cream, fontSize: 24 }}>
        <img src={logo} width={34} height={34} style={{ borderRadius: 17, border: `2px solid ${C.mustard}` }} />
        <span style={{ fontWeight: 700 }}>IsfhanOS</span>
        <span style={{ marginLeft: "auto", color: "#F5CF73", fontWeight: 700 }}>isfhan-portfolio.vercel.app</span>
      </div>
      {children}
    </div>
  );
}

function Card({ id, title, windowTitle, line, chips, logo, burger }: { id: AppId | "home"; title: string; windowTitle: string; line: string; chips: string[]; logo: string; burger: string }) {
  const art =
    id === "home" || id === "about" ? (
      <img src={logo} width={220} height={220} style={{ borderRadius: 110, border: `6px solid ${C.mustard}` }} />
    ) : id === "burger-api" ? (
      <img src={burger} width={230} height={230} />
    ) : id === "resume" ? (
      // the résumé icon uses SVG text, which the image renderer can't draw, so build it from boxes
      <div style={{ display: "flex", position: "relative", width: 170, height: 220, background: "#fff", border: "3px solid #BDB3A2", borderRadius: 8, flexDirection: "column", padding: "40px 26px", gap: 16 }}>
        {[100, 80, 92, 64].map((w, i) => <div key={i} style={{ width: `${w}%`, height: 9, borderRadius: 5, background: "#C9BFAE" }} />)}
        <div style={{ position: "absolute", left: -26, bottom: 26, display: "flex", padding: "8px 18px", borderRadius: 8, background: C.ketchup, color: "#fff", fontSize: 30, fontWeight: 700 }}>PDF</div>
      </div>
    ) : (
      <AppIcon id={id} size={220} />
    );

  return (
    <div style={{ display: "flex", flex: 1, padding: "44px 64px 56px" }}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, borderRadius: 22, background: C.cream, overflow: "hidden", boxShadow: "0 40px 80px -20px rgba(0,0,0,0.6)" }}>
        <div style={{ display: "flex", alignItems: "center", height: 54, padding: "0 22px", background: C.bar, borderBottom: `1px solid ${C.line}`, position: "relative" }}>
          <Lights />
          <div style={{ position: "absolute", left: 0, right: 0, display: "flex", justifyContent: "center", fontSize: 22, fontWeight: 700, color: C.ink }}>{windowTitle}</div>
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "center", padding: "0 56px", gap: 48 }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontSize: title.length > 18 ? 64 : 80, fontWeight: 700, color: C.ink, letterSpacing: -2, lineHeight: 1 }}>{title}</div>
            <div style={{ fontSize: 29, color: C.muted, marginTop: 20, lineHeight: 1.35 }}>{line}</div>
            {chips.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 26 }}>
                {chips.map((c) => (
                  <div key={c} style={{ display: "flex", fontSize: 21, padding: "6px 14px", borderRadius: 10, background: "#F1E9DA", border: `1px solid ${C.line}`, color: C.ink }}>{c}</div>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: "flex", width: 240, justifyContent: "center", alignItems: "center" }}>{art}</div>
        </div>
      </div>
    </div>
  );
}

function TerminalCard() {
  const P = () => (
    <span style={{ display: "flex" }}>
      <span style={{ color: C.ok }}>visitor@isfhanos</span><span>:</span><span style={{ color: C.acc }}>~</span><span>$&nbsp;</span>
    </span>
  );
  const rows: [string, string][] = [
    ["OS", "IsfhanOS 1.0"], ["Host", person.location], ["Runtime", "Bun, Node.js"],
    ["Framework", "BurgerAPI (author)"], ["Uptime", `${years} years of shipping`],
  ];
  return (
    <div style={{ display: "flex", flex: 1, padding: "44px 64px 56px" }}>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, borderRadius: 22, background: C.term, overflow: "hidden", boxShadow: "0 40px 80px -20px rgba(0,0,0,0.6)", fontFamily: "Mono" }}>
        <div style={{ display: "flex", alignItems: "center", height: 54, padding: "0 22px", background: C.termBar, position: "relative" }}>
          <Lights />
          <div style={{ position: "absolute", left: 0, right: 0, display: "flex", justifyContent: "center", fontSize: 22, color: C.termInk, fontFamily: "Bricolage", fontWeight: 700 }}>Terminal</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", padding: "24px 34px", fontSize: 24, color: C.termInk, gap: 5 }}>
          <div style={{ display: "flex" }}><P /><span>neofetch</span></div>
          <div style={{ display: "flex", color: C.acc, marginTop: 6 }}>isfhan@karachi</div>
          {rows.map(([k, v]) => (
            <div key={k} style={{ display: "flex" }}>
              <span style={{ color: C.acc, width: 170 }}>{k}</span><span>{v}</span>
            </div>
          ))}
          <div style={{ display: "flex", marginTop: 10 }}><P /><span>bunx @burger-api/cli create my-api</span></div>
          <div style={{ display: "flex" }}><span style={{ color: C.ok }}>[ok]</span><span style={{ color: C.termDim }}>&nbsp;Created my-api. Try it yourself in the browser.</span></div>
        </div>
      </div>
    </div>
  );
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: raw } = await params;
  const id = (raw === "home" ? "home" : appById(raw)?.id) as AppId | "home" | undefined;
  if (!id) return new Response("Not found", { status: 404 });

  const [bold, regular, mono, logo, burger] = await Promise.all([
    asset("assets/fonts/bricolage-grotesque-latin-700-normal.woff"),
    asset("assets/fonts/bricolage-grotesque-latin-400-normal.woff"),
    asset("assets/fonts/jetbrains-mono-latin-400-normal.woff"),
    dataUri("public/os-logo.png", "image/png"),
    dataUri("public/burgerapi-logo.png", "image/png"),
  ]);

  const c = copy(id);
  return new ImageResponse(
    (
      <Frame logo={logo}>
        {id === "terminal" ? <TerminalCard /> : <Card id={id} title={c.title} windowTitle={c.window} line={c.line} chips={c.chips} logo={logo} burger={burger} />}
      </Frame>
    ),
    {
      width: W,
      height: H,
      fonts: [
        { name: "Bricolage", data: regular, weight: 400, style: "normal" },
        { name: "Bricolage", data: bold, weight: 700, style: "normal" },
        { name: "Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
