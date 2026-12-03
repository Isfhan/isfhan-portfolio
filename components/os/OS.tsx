"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { APPS, appById, pathFor, type AppId } from "@/lib/apps";
import { burgerApi, person } from "@/lib/data";
import { useKarachiTime } from "@/lib/useKarachiTime";
import { useProjects } from "@/lib/useProjects";
import { OSContext, type OSApi } from "./context";
import Window, { type Win } from "./Window";
import Boot from "./Boot";
import { AppIcon, BurgerMark, OSLogo } from "./Icons";
import Spotlight from "./Spotlight";

import About from "@/components/apps/About";
import Experience from "@/components/apps/Experience";
import BurgerApi from "@/components/apps/BurgerApi";
import Terminal from "@/components/apps/Terminal";
import Skills from "@/components/apps/Skills";
import Education from "@/components/apps/Education";
import Contact from "@/components/apps/Contact";
import Resume from "@/components/apps/Resume";
import Projects from "@/components/apps/Projects";

const VIEWS: Record<AppId, () => ReactNode> = {
  about: () => <About />,
  experience: () => <Experience />,
  "burger-api": () => <BurgerApi />,
  projects: () => <Projects />,
  terminal: () => <Terminal />,
  skills: () => <Skills />,
  education: () => <Education />,
  contact: () => <Contact />,
  resume: () => <Resume />,
};

const DESKTOP_ICONS: { id: AppId; label: string }[] = [
  { id: "about", label: "About.me" },
  { id: "burger-api", label: "BurgerAPI" },
  { id: "projects", label: "Projects" },
  { id: "terminal", label: "Terminal" },
  { id: "experience", label: "Experience" },
  { id: "resume", label: "Résumé.pdf" },
  { id: "contact", label: "Contact" },
];

const MOBILE_Q = "(max-width: 760px)";

function makeWin(id: AppId, z: number, extra: Partial<Win> = {}): Win {
  const a = appById(id)!;
  return { id, x: null, y: null, w: a.size.w, h: a.size.h, z, minimized: false, maximized: false, ...extra };
}

function appFromPath(path: string): AppId | null {
  const seg = path.replace(/^\/+|\/+$/g, "").split("/")[0];
  return (appById(seg)?.id as AppId) ?? null;
}

export default function OS({ initialApp }: { initialApp: AppId | null }) {
  const [wins, setWins] = useState<Win[]>(() =>
    initialApp ? [makeWin(initialApp, 10)] : [makeWin("about", 10, { home: true })],
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [bootKey, setBootKey] = useState(0);
  const [pending, setPending] = useState<OSApi["pending"]>(null);
  const [target, setTarget] = useState<OSApi["target"]>(null);
  const [spotOpen, setSpotOpen] = useState(false);
  const [isMac, setIsMac] = useState(true);
  const zRef = useRef(20);
  const deskRef = useRef<HTMLDivElement>(null);
  const time = useKarachiTime();
  const { burger } = useProjects();
  const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

  const bounds = useCallback(() => deskRef.current?.getBoundingClientRect() ?? null, []);

  // place a window inside the visible desktop
  const place = useCallback((w: Win, index: number): Win => {
    const b = deskRef.current?.getBoundingClientRect();
    if (!b) return w;
    const width = Math.min(w.w, b.width - 32);
    const height = Math.min(w.h, b.height - 110);
    const cascade = (index % 5) * 30;
    const x = Math.max(16, Math.round((b.width - width) / 2 - 60 + cascade));
    const y = Math.max(12, Math.round((b.height - 96 - height) / 2 - 10 + cascade));
    return { ...w, w: width, h: height, x, y };
  }, []);

  // after mount: detect layout, position the first windows, add the terminal on the home desktop
  useEffect(() => {
    const isMobile = window.matchMedia(MOBILE_Q).matches;

    setWins((ws) => {
      if (isMobile) return ws.filter((w) => !w.home);
      const b = deskRef.current?.getBoundingClientRect();
      let next = ws.map((w, i) => place(w, i));
      if (!initialApp && b && b.width > 1100) {
        // welcome layout: About beside the desktop icons, Terminal overlapping its right edge,
        // both clear of the widgets column
        const left = 130, right = b.width - 310;
        const aw = Math.min(620, Math.round((right - left) * 0.62));
        const ah = Math.min(560, b.height - 120);
        const tx = left + aw - 70;
        const tw = Math.max(420, Math.min(560, right - tx));
        const th = Math.min(400, b.height - 200);
        next = [
          { ...next[0], w: aw, h: ah, x: left, y: 22 },
          { ...makeWin("terminal", 11), w: tw, h: th, x: tx, y: Math.round(Math.min(b.height * 0.3, b.height - th - 110)) },
        ];
      }
      return next;
    });
  }, [initialApp, place]);

  const visible = wins.filter((w) => !w.minimized);
  const topWin = visible.reduce<Win | null>((a, w) => (!a || w.z > a.z ? w : a), null);
  const topId = (topWin?.id as AppId) ?? null;

  const open = useCallback((id: AppId, key?: string) => {
    setMenuOpen(false);
    if (key) setTarget({ app: id, key, nonce: Date.now() });
    setWins((ws) => {
      const z = ++zRef.current;
      const existing = ws.find((w) => w.id === id);
      // phones show one app at a time
      if (window.matchMedia(MOBILE_Q).matches) return [existing ? { ...existing, z, minimized: false, home: false } : makeWin(id, z)];
      if (existing) return ws.map((w) => (w.id === id ? { ...w, z, minimized: false, home: false } : w));
      return [...ws, place(makeWin(id, z), ws.length)];
    });
  }, [place]);

  const close = useCallback((id: AppId) => setWins((ws) => ws.filter((w) => w.id !== id)), []);
  const focus = useCallback((id: string) => {
    setWins((ws) => {
      const top = Math.max(...ws.map((w) => w.z));
      const me = ws.find((w) => w.id === id);
      if (!me || me.z === top) return ws;
      const z = ++zRef.current;
      return ws.map((w) => (w.id === id ? { ...w, z, home: false } : w));
    });
  }, []);
  const patch = useCallback((id: string, p: Partial<Win>) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, ...p } : w))), []);

  const run = useCallback((command: string) => {
    setPending({ command, nonce: Date.now() });
    open("terminal");
  }, [open]);

  const restart = useCallback(() => {
    setMenuOpen(false);
    try { sessionStorage.removeItem("isfhanos-booted"); } catch {}
    document.documentElement.classList.add("booting");
    setBootKey((k) => k + 1);
  }, []);

  const search = useCallback(() => { setMenuOpen(false); setSpotOpen(true); }, []);

  const api = useMemo<OSApi>(
    () => ({ open, close, run, restart, search, pending, consumePending: () => setPending(null), target }),
    [open, close, run, restart, search, pending, target],
  );

  // ⌘K / Ctrl+K opens Spotlight from anywhere, even inside the terminal
  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        if (document.documentElement.classList.contains("booting")) return;
        e.preventDefault();
        setSpotOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // hand focus back to wherever it was when Spotlight closes
  const lastFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (spotOpen) lastFocus.current = document.activeElement as HTMLElement | null;
    else if (lastFocus.current?.isConnected) lastFocus.current.focus();
  }, [spotOpen]);
  const closeSpot = useCallback(() => setSpotOpen(false), []);

  // keep the address bar and the tab title in step with the front window
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    const target = pathFor(topId);
    if (window.location.pathname !== target) window.history.pushState(null, "", target);
    const a = topId ? appById(topId) : null;
    document.title = a ? `${a.title} | ${person.name}` : `${person.name} | ${person.tagline}`;
  }, [topId]);

  useEffect(() => {
    const onPop = () => {
      const id = appFromPath(window.location.pathname);
      if (id) open(id);
      else setWins((ws) => ws.map((w) => ({ ...w, minimized: true })));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [open]);

  // close the menu on outside click / Escape
  useEffect(() => {
    if (!menuOpen) return;
    const off = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      if (e instanceof PointerEvent && (e.target as HTMLElement).closest(".menu")) return;
      setMenuOpen(false);
    };
    window.addEventListener("pointerdown", off);
    window.addEventListener("keydown", off);
    return () => { window.removeEventListener("pointerdown", off); window.removeEventListener("keydown", off); };
  }, [menuOpen]);

  const openIds = new Set(wins.map((w) => w.id));
  const topTitle = topId ? appById(topId)!.title : "Desktop";

  return (
    <OSContext.Provider value={api}>
      <div className="os">
        <Boot key={bootKey} />
        {spotOpen && <Spotlight onClose={closeSpot} />}

        <div className="menubar">
          <div className="menu">
            <button type="button" className="menu-btn brand" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
              <OSLogo size={20} /> <span>IsfhanOS</span>
            </button>
            {menuOpen && (
              <div className="menu-pop" role="menu">
                {APPS.map((a) => (
                  <button key={a.id} type="button" role="menuitem" onClick={() => open(a.id)}>
                    <AppIcon id={a.id} size={18} /> {a.title}
                  </button>
                ))}
                <hr />
                <button type="button" role="menuitem" onClick={search}>Search… <kbd className="menu-kbd">{isMac ? "⌘K" : "Ctrl K"}</kbd></button>
                <button type="button" role="menuitem" onClick={restart}>Restart IsfhanOS</button>
                <a role="menuitem" href="https://github.com/Isfhan/isfhan-portfolio" target="_blank" rel="noopener">View source on GitHub</a>
              </div>
            )}
          </div>
          <span className="menu-app">{topTitle}</span>
          <span className="menu-fill" />
          <button type="button" className="menu-btn menu-search" onClick={search} aria-label="Search" title={isMac ? "Search (⌘K)" : "Search (Ctrl+K)"}>
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2.2" fill="none" /><path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
            <kbd className="menu-kbd" suppressHydrationWarning>{isMac ? "⌘K" : "Ctrl K"}</kbd>
          </button>
          <button type="button" className="menu-btn hire" onClick={() => open("contact")}>Hire me</button>
          <span className="menu-time" suppressHydrationWarning>{time ? `Karachi ${time}` : ""}</span>
        </div>

        <div className="desk" ref={deskRef}>
          {/* wallpaper wordmark */}
          <div className="wall-mark" aria-hidden="true">isfhan</div>

          {/* desktop icons */}
          <nav className="desk-icons" aria-label="Desktop">
            {DESKTOP_ICONS.map((d) => (
              <button key={d.id} type="button" className="desk-icon" onClick={() => open(d.id)}>
                <AppIcon id={d.id} size={52} />
                <span>{d.label}</span>
              </button>
            ))}
          </nav>

          {/* widgets */}
          <aside className="widgets" aria-label="Widgets">
            <div className="widget note">
              <p className="note-hi">Hi, I’m {person.firstName}.</p>
              <p>Welcome to my desktop. Open anything from the dock, drag windows around, or try the terminal.</p>
              <div className="note-row">
                <button type="button" className="note-cmd" onClick={() => run("help")}>
                  <span>$</span> help
                </button>
                <button type="button" className="note-cmd" onClick={search}>
                  <span suppressHydrationWarning>{isMac ? "⌘K" : "Ctrl K"}</span> search
                </button>
              </div>
            </div>
            <div className="widget ship">
              <p className="ship-label"><BurgerMark size={22} /> Now shipping</p>
              <p className="ship-title">BurgerAPI 1.0 beta</p>
              <p className="ship-body">Rewritten from the ground up with hooks, plugins and Standard Schema.</p>
              {burger?.downloads > 0 && (
                <button type="button" className="ship-stats" onClick={() => open("burger-api")} aria-label={`${burger.stars} GitHub stars, ${burger.downloads} npm downloads in the last 30 days, version ${burger.version}. Open BurgerAPI.`}>
                  <span><b>★ {burger.stars}</b> stars</span>
                  <span><b>{compact.format(burger.downloads)}</b> downloads/mo</span>
                  <span className="ship-ver">v{burger.version}</span>
                </button>
              )}
              <button type="button" className="ship-run" onClick={() => run(burgerApi.create)}>
                Run <code>create my-api</code>
              </button>
            </div>
          </aside>

          {/* mobile home screen */}
          <div className="home">
            <div className="home-card">
              <img src={person.portrait} alt="" width={64} height={64} />
              <div>
                <h1>{person.name}</h1>
                <p>{person.tagline}</p>
              </div>
            </div>
            <div className="home-grid">
              {APPS.map((a) => (
                <button key={a.id} type="button" className="home-app" onClick={() => open(a.id)}>
                  <AppIcon id={a.id} size={58} />
                  <span>{a.title.replace("About Isfhan", "About")}</span>
                </button>
              ))}
            </div>
            <button type="button" className="home-ship" onClick={() => run(burgerApi.create)}>
              <BurgerMark size={26} /> <span>Try BurgerAPI in the terminal</span>
            </button>
          </div>

          {/* windows */}
          {wins.map((w) => {
            const a = appById(w.id)!;
            return (
              <Window
                key={w.id}
                win={w}
                title={a.title}
                active={w.id === topId}
                top={w.id === topId}
                dark={w.id === "terminal"}
                onFocus={() => focus(w.id)}
                onClose={() => close(w.id as AppId)}
                onMinimize={() => patch(w.id, { minimized: true })}
                onMaximize={() => patch(w.id, { maximized: !w.maximized })}
                onChange={(p) => patch(w.id, p)}
                bounds={bounds}
              >
                {VIEWS[w.id as AppId]()}
              </Window>
            );
          })}

          {/* dock */}
          <nav className="dock" aria-label="Dock">
            {APPS.filter((a) => a.dock).map((a) => (
              <button
                key={a.id}
                type="button"
                className={"dock-app" + (openIds.has(a.id) ? " is-open" : "")}
                onClick={() => open(a.id)}
                aria-label={a.title}
              >
                <AppIcon id={a.id} size={44} />
                <span className="dock-tip">{a.title}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </OSContext.Provider>
  );
}
