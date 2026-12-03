import type { ReactNode } from "react";
import { APPS, appById, type AppId } from "@/lib/apps";
import { SITE_URL, activeSocials, burgerApi, certificates, education, jobs, person, skills } from "@/lib/data";
import { loadGithubStats } from "@/lib/useGithubStats";
import { loadProjects, peekProjects } from "@/lib/useProjects";
import { cardBody, cardFooter, type Line } from "@/lib/card";
import { Matrix, Snake } from "@/components/apps/TerminalFx";

export type Ctx = {
  print: (node: ReactNode) => void;
  clear: () => void;
  open: (id: AppId, target?: string) => void;
  exit: () => void;
  run: (cmd: string) => void;
  cwd: string;
  setCwd: (d: string) => void;
  history: string[];
  state: { project: string | null; serving: boolean };
  sleep: (ms: number) => Promise<void>;
};

type Cmd = {
  desc: string;
  usage?: string;
  hidden?: boolean;
  run: (args: string[], ctx: Ctx) => void | Promise<void>;
};

/* ---------- little output helpers ---------- */
export const Acc = ({ children }: { children: ReactNode }) => <span className="t-acc">{children}</span>;
export const Ok = ({ children }: { children: ReactNode }) => <span className="t-ok">{children}</span>;
export const Err = ({ children }: { children: ReactNode }) => <span className="t-err">{children}</span>;
export const Dim = ({ children }: { children: ReactNode }) => <span className="t-dim">{children}</span>;
export const Run = ({ cmd, children }: { cmd: string; children?: ReactNode }) => (
  <button type="button" className="t-run" data-cmd={cmd}>{children ?? cmd}</button>
);
const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a className="t-link" href={href} target="_blank" rel="noopener">{children}</a>
);

const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

const TONE: Record<string, string> = { acc: "t-acc", ok: "t-ok", dim: "t-dim", link: "t-link", bold: "t-bold", border: "t-border" };
function CardView({ lines, bare }: { lines: Line[]; bare?: boolean }) {
  return (
    <pre className={bare ? "t-pre" : "t-pre t-card"}>
      {lines.map((l, i) => (
        <span key={i}>
          {l.map((s, j) =>
            s.tone === "link" && /^https?:|@/.test(s.t)
              ? <a key={j} className="t-link" href={s.t.includes("@") && !s.t.startsWith("http") ? `mailto:${s.t}` : s.t} target="_blank" rel="noopener">{s.t}</a>
              : <span key={j} className={s.tone ? TONE[s.tone] : undefined}>{s.t}</span>,
          )}
          {"\n"}
        </span>
      ))}
    </pre>
  );
}

const FORTUNES = [
  "Folders are routes. Routes are folders. Everything is a burger.",
  "A decade of code, and the hardest bug is still a missing await.",
  "Laravel taught me taste, Express taught me freedom, Bun taught me speed.",
  "The best API is the one you only have to document once.",
  "Chai first. Then commit.",
  "If it compiled on the first try, check that you saved the file.",
  "Make it work, make it right, make it fast. Bun handles the last one.",
  "Validation at the edge saves debugging in the middle.",
];
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

function cowsay(text: string) {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > 38) { if (cur) lines.push(cur); cur = w; }
    else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  const w = Math.max(...lines.map((l) => l.length));
  const body = lines.length === 1
    ? [`< ${lines[0]} >`]
    : lines.map((l, i) => {
        const [a, b] = i === 0 ? ["/", "\\"] : i === lines.length - 1 ? ["\\", "/"] : ["|", "|"];
        return `${a} ${l.padEnd(w)} ${b}`;
      });
  return [` ${"_".repeat(w + 2)}`, ...body, ` ${"-".repeat(w + 2)}`,
    "        \\   ^__^",
    "         \\  (oo)\\_______",
    "            (__)\\       )\\/\\",
    "                ||----w |",
    "                ||     ||",
  ].join("\n");
}

/* ---------- virtual filesystem ---------- */
const HOME = "~";
const PROJECT_DIR = "~/burger-api";
const REPOS_DIR = "~/projects";

type FileFn = (ctx: Ctx) => void;
const FILES: Record<string, Record<string, FileFn | "dir">> = {
  [HOME]: {
    "about.md": (c) => COMMANDS.about.run([], c),
    "experience.log": (c) => COMMANDS.experience.run([], c),
    "skills.txt": (c) => COMMANDS.skills.run([], c),
    "education.txt": (c) => COMMANDS.education.run([], c),
    "certificates.txt": (c) => COMMANDS.certs.run([], c),
    "contact.vcf": (c) =>
      c.print(
        <pre className="t-pre">{`BEGIN:VCARD
FN:${person.name}
TITLE:${person.title}
ADR:;;${person.location}
EMAIL:${person.email}
${activeSocials.map((s) => `URL;TYPE=${s.name}:${s.url}`).join("\n")}
END:VCARD`}</pre>,
      ),
    "resume.pdf": (c) => {
      c.print(<span>resume.pdf is a binary file. Opening it in <Acc>Résumé</Acc>…</span>);
      c.open("resume");
    },
    "burger-api": "dir",
    projects: "dir",
  },
  [PROJECT_DIR]: {
    "README.md": (c) =>
      c.print(
        <div>
          <p><Acc># BurgerAPI</Acc></p>
          <p>{burgerApi.tagline}.</p>
          <p><Dim>Docs</Dim> <A href={burgerApi.site}>{burgerApi.site}</A></p>
          <p><Dim>Quick start</Dim> <Run cmd={burgerApi.create} /></p>
        </div>,
      ),
    "route.ts": (c) => c.print(<pre className="t-pre">{burgerApi.routeExample}</pre>),
    "package.json": (c) =>
      c.print(<pre className="t-pre">{`{\n  "name": "burger-api",\n  "description": "${burgerApi.tagline}",\n  "license": "MIT",\n  "author": "${person.name}"\n}`}</pre>),
  },
};

const resolveDir = (cwd: string, arg?: string) => {
  if (!arg || arg === "~" || arg === "/" || arg === "~/") return HOME;
  if (arg === "..") return HOME;
  const clean = arg.replace(/^\.\//, "").replace(/\/$/, "");
  if (cwd === HOME && (clean === "burger-api" || clean === "~/burger-api")) return PROJECT_DIR;
  if (clean === "~/burger-api") return PROJECT_DIR;
  if ((cwd === HOME && clean === "projects") || clean === "~/projects") return REPOS_DIR;
  return null;
};

/* ---------- commands ---------- */
const years = () => new Date().getFullYear() - person.startedCoding;

export const COMMANDS: Record<string, Cmd> = {
  help: {
    desc: "List what you can type",
    run: (_a, c) =>
      c.print(
        <div className="t-help">
          {Object.entries(COMMANDS)
            .filter(([, v]) => !v.hidden)
            .map(([k, v]) => (
              <div key={k}>
                <Run cmd={v.usage ? k : k}>{v.usage ?? k}</Run>
                <Dim>{v.desc}</Dim>
              </div>
            ))}
          <p className="t-gap"><Dim>Tab completes, ↑ and ↓ walk your history, Ctrl+L clears.</Dim></p>
        </div>,
      ),
  },
  about: {
    desc: "Who Isfhan is",
    run: (_a, c) =>
      c.print(
        <div>
          <p><Acc>{person.name}</Acc>, {person.title.toLowerCase()} in {person.location}.</p>
          {person.bio.map((p, i) => <p key={i}>{p}</p>)}
          <p className="t-gap"><Dim>Next:</Dim> <Run cmd="neofetch" /> <Run cmd="experience" /> <Run cmd="open about" /></p>
        </div>,
      ),
  },
  neofetch: {
    desc: "System info, Isfhan edition",
    run: async (_a, c) => {
      const gh = await loadGithubStats();
      c.print(
        <div className="t-neo">
          <pre className="t-burger" aria-hidden="true">{`     _.-~~~~~-._
   .'  .   .   . '.
  /  .   .   .   . \\
 |___________________|
 ~^~^~^~^~^~^~^~^~^~^~
 |###################|
  \\_________________/`}</pre>
          <div>
            <p><Acc>isfhan</Acc>@<Acc>karachi</Acc></p>
            <p><Dim>-------------------</Dim></p>
            <p><Ok>OS</Ok>        IsfhanOS 1.0</p>
            <p><Ok>Host</Ok>      {person.location}</p>
            <p><Ok>Runtime</Ok>   Bun, Node.js</p>
            <p><Ok>Framework</Ok> BurgerAPI (author)</p>
            <p><Ok>Uptime</Ok>    {years()} years of shipping</p>
            <p><Ok>Languages</Ok> {person.languages.join(", ")}</p>
            <p><Ok>Work</Ok>      {jobs.filter((j) => j.current).map((j) => j.company).join(", ")}</p>
            <p><Ok>Repos</Ok>     {gh.publicRepos}+ public on GitHub</p>
            <p className="t-swatch" aria-hidden="true"><i /><i /><i /><i /><i /></p>
          </div>
        </div>,
      );
    },
  },
  experience: {
    desc: "Work history",
    run: (_a, c) =>
      c.print(
        <div>
          {jobs.map((j) => (
            <p key={j.id}>
              <Acc>{j.period.padEnd(19, " ")}</Acc> {j.role}, <b>{j.company}</b>
              {j.current && <Ok> (now)</Ok>}
            </p>
          ))}
          <p className="t-gap"><Dim>Details:</Dim> <Run cmd="open experience" /></p>
        </div>,
      ),
  },
  skills: {
    desc: "Installed packages",
    run: (_a, c) =>
      c.print(
        <div>
          <p><Dim>$ bun pm ls</Dim></p>
          <p>isfhan@{years()}.0.0</p>
          {skills.map((g, gi) => (
            <div key={g.group}>
              <p><Dim>{gi === skills.length - 1 ? "└──" : "├──"}</Dim> <Acc>@isfhan/{g.group}</Acc> <Dim>{g.note}</Dim></p>
              <p className="t-indent"><Dim>{gi === skills.length - 1 ? "    " : "│   "}</Dim>{g.items.join(", ")}</p>
            </div>
          ))}
        </div>,
      ),
  },
  education: {
    desc: "Diplomas and schooling",
    run: (_a, c) =>
      c.print(
        <div>
          {education.map((e) => (
            <p key={e.title}><Acc>{e.period.padEnd(12, " ")}</Acc> {e.title}, <Dim>{e.school}</Dim></p>
          ))}
          <p className="t-gap"><Run cmd="certs" /></p>
        </div>,
      ),
  },
  certs: {
    desc: "Verified certificates",
    run: (_a, c) =>
      c.print(
        <div>
          {certificates.map((x) => (
            <p key={x.url}><Ok>✓</Ok> <A href={x.url}>{x.title}</A> <Dim>{x.by}</Dim></p>
          ))}
        </div>,
      ),
  },
  projects: {
    desc: "Open source work, live from GitHub",
    run: async (_a, c) => {
      const { repos } = await loadProjects();
      const w = Math.max(...repos.slice(0, 10).map((r) => r.name.length));
      c.print(
        <div>
          {repos.slice(0, 10).map((r) => (
            <p key={r.name}>
              <Ok>★{String(r.stars).padStart(4, " ")}</Ok>  <Run cmd={`open projects ${r.name}`}>{r.name}</Run>{" ".repeat(w - r.name.length)}  <Dim>{r.language ?? ""}</Dim>
            </p>
          ))}
          <p className="t-gap"><Dim>{repos.length} repos in</Dim> <Run cmd="ls projects">~/projects</Run><Dim>. See them all:</Dim> <Run cmd="open projects" /> <Dim>npm:</Dim> <Run cmd="npm" /></p>
        </div>,
      );
    },
  },
  npm: {
    desc: "Packages Isfhan publishes",
    run: async (_a, c) => {
      const { packages } = await loadProjects();
      const w = Math.max(...packages.map((p) => p.name.length));
      const total = packages.reduce((n, p) => n + (p.downloads ?? 0), 0);
      c.print(
        <div>
          {packages.map((p) => (
            <p key={p.name}>
              <A href={p.url}>{p.name}</A>{" ".repeat(w - p.name.length)}  <Dim>v{p.version.padEnd(14, " ")}</Dim> {p.downloads !== null && <Ok>{p.downloads.toLocaleString("en-US")}/mo</Ok>}
            </p>
          ))}
          <p className="t-gap"><Dim>{total.toLocaleString("en-US")} downloads in the last 30 days.</Dim> <Run cmd="open projects npm" /></p>
        </div>,
      );
    },
  },
  burgerapi: {
    desc: "About the framework Isfhan built",
    run: async (_a, c) => {
      const { burger } = await loadProjects();
      c.print(
        <div>
          <p><Acc>BurgerAPI</Acc>: {burgerApi.tagline}.</p>
          {burger?.downloads > 0 && (
            <p><Ok>★ {burger.stars}</Ok> stars  <Ok>{burger.downloads.toLocaleString("en-US")}</Ok> npm downloads in 30 days  <Dim>v{burger.version}</Dim></p>
          )}
          <p>Pakistan’s first Bun.js framework. File routing, lifecycle hooks, Zod, Valibot or ArkType validation, OpenAPI 3.1 docs, plugins, and it runs on Bun, Node, Workers, Deno and Vercel.</p>
          <p className="t-gap"><Dim>Make one right here:</Dim> <Run cmd={burgerApi.create} /></p>
          <p><Dim>Or read:</Dim> <A href={burgerApi.site}>burger-api.com</A> <A href={burgerApi.github}>GitHub</A></p>
        </div>,
      );
    },
  },
  bunx: {
    desc: "Create a BurgerAPI project",
    usage: "bunx @burger-api/cli create my-api",
    run: async (a, c) => {
      if (a[0] !== "@burger-api/cli" || a[1] !== "create") {
        c.print(<span>Try <Run cmd={burgerApi.create} /></span>);
        return;
      }
      const name = (a[2] || "my-api").replace(/[^a-z0-9-_]/gi, "") || "my-api";
      const steps: [number, ReactNode][] = [
        [250, <span key="h"><Acc>BurgerAPI CLI</Acc></span>],
        [420, <span key="1"><Ok>✓</Ok> Created <b>{name}/</b></span>],
        [380, <span key="2"><Ok>✓</Ok> Added <b>src/api/route.ts</b> and <b>src/api/users/[id]/route.ts</b></span>],
        [380, <span key="3"><Ok>✓</Ok> Wired OpenAPI docs at <b>/docs</b></span>],
        [700, <span key="4"><Ok>✓</Ok> Installed dependencies with bun <Dim>(0.8s)</Dim></span>],
        [250, <span key="5">{"\n"}Next steps:{"\n"}  <Run cmd={`cd ${name}`} />{"\n"}  <Run cmd="bun run dev" /></span>],
        [150, <Dim key="6">{"\n"}This is a simulation in your browser. Run the same command on your machine for the real thing.</Dim>],
      ];
      for (const [ms, node] of steps) {
        await c.sleep(ms);
        c.print(node);
      }
      c.state.project = name;
    },
  },
  bun: {
    desc: "Run the project you created",
    hidden: true,
    run: async (a, c) => {
      const p = c.state.project;
      if (a.join(" ") !== "run dev") {
        c.print(<span>bun {a.join(" ")}: <Dim>this terminal only knows</Dim> <Run cmd="bun run dev" /></span>);
        return;
      }
      if (!p || c.cwd !== `~/${p}`) {
        c.print(<Err>{p ? `Run cd ${p} first.` : "No project here. Create one with:"} {!p && <Run cmd={burgerApi.create} />}</Err>);
        return;
      }
      await c.sleep(300);
      c.print(<span><Ok>➜</Ok> BurgerAPI listening on <Acc>http://localhost:4000</Acc></span>);
      await c.sleep(200);
      c.print(<span><Dim>  routes</Dim> GET /api  GET /api/users/:id</span>);
      await c.sleep(200);
      c.print(<span><Dim>  docs  </Dim> http://localhost:4000/docs</span>);
      await c.sleep(250);
      c.print(<span>{"\n"}Try a request: <Run cmd="curl localhost:4000/api/users/42" /></span>);
      c.state.serving = true;
    },
  },
  curl: {
    desc: "Isfhan’s profile card, the terminal way",
    usage: `curl -L ${SITE_HOST}`,
    run: async (a, c) => {
      const target = a.find((x) => !x.startsWith("-")) ?? "";
      if (!target || target.includes(SITE_HOST) || /isfhan/i.test(target)) {
        if (!target) c.print(<Dim>curl: no URL given, so here’s the one that matters:</Dim>);
        await c.sleep(220);
        const { burger } = await loadProjects();
        c.print(<CardView lines={cardBody(burger)} />);
        c.print(<CardView lines={[cardFooter]} bare />);
        c.print(<Dim>Works in your real terminal too: <span className="t-acc">curl -L {SITE_HOST}</span> <Dim>(-L follows the redirect to https)</Dim></Dim>);
        return;
      }
      if (!/^(https?:\/\/)?(localhost|127\.0\.0\.1)/.test(target)) {
        c.print(<Err>curl: (6) Could not resolve host: {target.replace(/^https?:\/\//, "").split("/")[0]}. <Dim>This terminal only reaches</Dim> <Run cmd={`curl -L ${SITE_HOST}`} /></Err>);
        return;
      }
      if (!c.state.serving) { c.print(<Err>curl: (7) Failed to connect. Start the server with bun run dev.</Err>); return; }
      const m = (a[0] || "").match(/\/api\/users\/([^/\s]+)/);
      await c.sleep(180);
      c.print(<pre className="t-pre">{m ? `{ "id": "${m[1]}" }` : `{ "message": "Hello from BurgerAPI" }`}</pre>);
      c.print(<Dim>That response came from the route.ts you just scaffolded. That’s the whole idea.</Dim>);
    },
  },
  github: {
    desc: "Live GitHub stats",
    run: async (_a, c) => {
      const gh = await loadGithubStats();
      c.print(
        <div>
          <p><Ok>repos</Ok>     {gh.publicRepos}</p>
          <p><Ok>followers</Ok> {gh.followers}</p>
          <p><Ok>stars</Ok>     {gh.totalStars}</p>
          <p><Ok>top</Ok>       {gh.topLanguages.join(", ")}</p>
          <p><A href={`https://github.com/${person.githubUsername}`}>github.com/{person.githubUsername}</A>{!gh.live && <Dim> (saved numbers)</Dim>}</p>
        </div>,
      );
    },
  },
  contact: {
    desc: "Email and socials",
    run: (_a, c) =>
      c.print(
        <div>
          <p><Ok>email</Ok>     <a className="t-link" href={`mailto:${person.email}`}>{person.email}</a></p>
          {activeSocials.map((s) => (
            <p key={s.name}><Ok>{s.name.toLowerCase().padEnd(9, " ")}</Ok> <A href={s.url}>{s.url.replace(/^https?:\/\/(www\.)?/, "")}</A></p>
          ))}
          <p className="t-gap"><Dim>Write a message:</Dim> <Run cmd="open contact" /></p>
        </div>,
      ),
  },
  resume: {
    desc: "Open the résumé",
    run: (_a, c) => { c.print(<span>Opening <Acc>resume.pdf</Acc>…</span>); c.open("resume"); },
  },
  open: {
    desc: "Open an app",
    usage: "open <app>",
    run: (a, c) => {
      const id = a[0];
      const app = id ? appById(id) : null;
      if (!app) {
        c.print(
          <span>
            {id ? <Err>No app called {id}. </Err> : null}Apps:{" "}
            {APPS.map((x) => <Run key={x.id} cmd={`open ${x.id}`}>{x.id}</Run>)}
          </span>,
        );
        return;
      }
      const sub = a[1];
      c.open(app.id, app.id === "projects" && sub ? (sub === "npm" ? "view:npm" : `repo:${sub}`) : undefined);
      c.print(<Dim>Opened {app.title}.</Dim>);
    },
  },
  ls: {
    desc: "List files",
    run: async (a, c) => {
      const dir = a[0] ? resolveDir(c.cwd, a[0]) : c.cwd;
      const files = dir ? FILES[dir] ?? (dir === `~/${c.state.project}` ? null : undefined) : undefined;
      if (dir && c.state.project && dir === `~/${c.state.project}`) {
        c.print(<span><Acc>src/</Acc>  <Acc>node_modules/</Acc>  package.json  bun.lock  tsconfig.json</span>);
        return;
      }
      if (dir === REPOS_DIR) {
        const { repos } = await loadProjects();
        c.print(<span className="t-ls">{repos.map((r) => <Run key={r.name} cmd={`cat ${a[0] && c.cwd !== REPOS_DIR ? "projects/" : ""}${r.name}`}><Acc>{r.name}/</Acc></Run>)}</span>);
        return;
      }
      if (!files) { c.print(<Err>ls: {a[0]}: No such file or directory</Err>); return; }
      c.print(
        <span className="t-ls">
          {Object.entries(files).map(([name, v]) =>
            v === "dir" ? <Run key={name} cmd={`cd ${name}`}><Acc>{name}/</Acc></Run> : <Run key={name} cmd={`cat ${name}`}>{name}</Run>,
          )}
        </span>,
      );
    },
  },
  cd: {
    desc: "Change directory",
    hidden: true,
    run: (a, c) => {
      const p = c.state.project;
      if (p && (a[0] === p || a[0] === `~/${p}`)) { c.setCwd(`~/${p}`); return; }
      const d = resolveDir(c.cwd, a[0]);
      if (!d) { c.print(<Err>cd: no such directory: {a[0]}</Err>); return; }
      c.setCwd(d);
    },
  },
  pwd: { desc: "Where am I", hidden: true, run: (_a, c) => c.print(c.cwd.replace("~", "/home/visitor")) },
  cat: {
    desc: "Read a file",
    usage: "cat <file>",
    run: async (a, c) => {
      if (!a[0]) { c.print(<span>Usage: cat &lt;file&gt;. Try <Run cmd="ls" /></span>); return; }
      const path = a[0].replace(/^\.\//, "");
      const [dirPart, file] = path.includes("/") ? [path.slice(0, path.lastIndexOf("/")), path.slice(path.lastIndexOf("/") + 1)] : [null, path];
      const dir = dirPart ? resolveDir(c.cwd, dirPart) : c.cwd;
      if (dir === REPOS_DIR) {
        const { repos } = await loadProjects();
        const r = repos.find((x) => x.name.toLowerCase() === file.toLowerCase());
        if (!r) { c.print(<Err>cat: {a[0]}: No such repo</Err>); return; }
        c.print(
          <div>
            <p><Acc># {r.name}</Acc> <Dim>{r.language ?? ""} ★{r.stars}</Dim></p>
            {r.description && <p>{r.description}</p>}
            <p><Dim>code</Dim> <A href={r.url}>{r.url.replace("https://", "")}</A>{r.homepage && <> <Dim>live</Dim> <A href={r.homepage}>{r.homepage.replace(/^https?:\/\//, "")}</A></>}</p>
          </div>,
        );
        return;
      }
      const fn = dir ? FILES[dir]?.[file] : undefined;
      if (fn === "dir") { c.print(<Err>cat: {a[0]}: Is a directory</Err>); return; }
      if (!fn) { c.print(<Err>cat: {a[0]}: No such file</Err>); return; }
      fn(c);
    },
  },
  whoami: {
    desc: "Who are you",
    run: (_a, c) => c.print(<span>visitor <Dim>(you’re a guest on Isfhan’s machine. Make yourself at home.)</Dim></span>),
  },
  date: {
    desc: "Time in Karachi",
    hidden: true,
    run: (_a, c) =>
      c.print(new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeStyle: "short", timeZone: person.timezone }).format(new Date()) + " (Karachi)"),
  },
  echo: { desc: "Print text", hidden: true, run: (a, c) => c.print(a.join(" ")) },
  history: {
    desc: "Commands you’ve run",
    hidden: true,
    run: (_a, c) => c.print(<div>{c.history.map((h, i) => <p key={i}><Dim>{String(i + 1).padStart(3, " ")}</Dim>  {h}</p>)}</div>),
  },
  sudo: {
    desc: "Try your luck",
    usage: "sudo hire isfhan",
    run: (a, c) => {
      if (a.join(" ").toLowerCase() === "hire isfhan") {
        c.print(<span><Ok>Permission granted.</Ok> Opening a message to Isfhan…</span>);
        c.open("contact");
        return;
      }
      c.print(<span>visitor is not in the sudoers file. <Dim>Try</Dim> <Run cmd="sudo hire isfhan" /></span>);
    },
  },
  hire: { desc: "Same as sudo hire isfhan", hidden: true, run: (_a, c) => COMMANDS.sudo.run(["hire", "isfhan"], c) },
  chai: { desc: "Karachi fuel", hidden: true, run: (_a, c) => c.print("Brewing doodh patti… ☕ ready. Back to work.") },
  rm: { desc: "", hidden: true, run: (_a, c) => c.print(<Err>Not today.</Err>) },
  matrix: {
    desc: "Follow the white bun",
    run: (_a, c) => new Promise<void>((done) => c.print(<Matrix onDone={done} />)),
  },
  snake: {
    desc: "Eat as many burgers as you can",
    run: (_a, c) => new Promise<void>((done) => c.print(<Snake onDone={() => done()} />)),
  },
  cowsay: {
    desc: "A cow with opinions",
    usage: "cowsay <text>",
    run: (a, c) => c.print(<pre className="t-pre">{cowsay(a.join(" ") || pick(FORTUNES))}</pre>),
  },
  fortune: {
    desc: "Developer wisdom from Karachi",
    run: (_a, c) => c.print(<span>{pick(FORTUNES)} <Dim>Pipe it:</Dim> <Run cmd="cowsay" /></span>),
  },
  clear: { desc: "Clear the screen", run: (_a, c) => c.clear() },
  exit: { desc: "Close the terminal", run: (_a, c) => c.exit() },
};

// aliases
COMMANDS["burger-api"] = { ...COMMANDS.burgerapi, hidden: true };
COMMANDS.burger = { ...COMMANDS.burgerapi, hidden: true };
COMMANDS.exp = { ...COMMANDS.experience, hidden: true };
COMMANDS.socials = { ...COMMANDS.contact, hidden: true };
COMMANDS.ll = { ...COMMANDS.ls, hidden: true };
COMMANDS.repos = { ...COMMANDS.projects, hidden: true };
COMMANDS.game = { ...COMMANDS.snake, hidden: true };
COMMANDS.wget = { ...COMMANDS.curl, hidden: true };

export function completions(cwd: string, project: string | null): string[] {
  const files = Object.keys(FILES[cwd] ?? {});
  return [
    ...Object.keys(COMMANDS),
    ...files.map((f) => `cat ${f}`),
    ...files.filter((f) => FILES[cwd][f] === "dir").map((f) => `cd ${f}`),
    ...APPS.map((a) => `open ${a.id}`),
    burgerApi.create,
    "sudo hire isfhan",
    `curl -L ${SITE_HOST}`,
    "open projects npm",
    ...peekProjects().repos.flatMap((r) => [`open projects ${r.name}`, ...(cwd === REPOS_DIR ? [`cat ${r.name}`] : [])]),
    ...(project ? [`cd ${project}`, "bun run dev"] : []),
  ];
}

export function suggest(word: string): string | null {
  let best: string | null = null, bestD = 3;
  for (const k of Object.keys(COMMANDS)) {
    const d = lev(word, k);
    if (d < bestD) { bestD = d; best = k; }
  }
  return best;
}

function lev(a: string, b: string) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[m][n];
}
