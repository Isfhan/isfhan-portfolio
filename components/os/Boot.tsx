"use client";

import { useEffect, useState } from "react";
import { OSLogo } from "./Icons";

const LINES = [
  "IsfhanOS 1.0 (Karachi build)",
  "Checking memory ....... a decade of code",
  "Loading runtime ....... bun",
  "Mounting /projects/burger-api",
  "Starting services: api, docs, terminal",
  "Welcome.",
];

/**
 * The boot screen. A tiny inline script in the layout adds `booting` to <html>
 * before first paint on the first visit of a session, so the screen is there
 * immediately; this component plays the lines and then removes the class.
 */
export default function Boot() {
  const [shown, setShown] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("booting")) return;
    setActive(true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = reduce ? 60 : 260;
    const timers: number[] = [];
    LINES.forEach((_, i) => timers.push(window.setTimeout(() => setShown(i + 1), 250 + i * step)));
    const finish = () => {
      timers.forEach(clearTimeout);
      html.classList.add("boot-done");
      try { sessionStorage.setItem("isfhanos-booted", "1"); } catch {}
      window.setTimeout(() => {
        html.classList.remove("booting", "boot-done");
        setActive(false);
      }, reduce ? 50 : 500);
      window.removeEventListener("keydown", finish);
      window.removeEventListener("pointerdown", finish);
    };
    timers.push(window.setTimeout(finish, 450 + LINES.length * step + 350));
    window.addEventListener("keydown", finish);
    window.addEventListener("pointerdown", finish);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", finish);
      window.removeEventListener("pointerdown", finish);
    };
  }, []);

  return (
    <div className="boot" aria-hidden={!active}>
      <div className="boot-inner">
        <OSLogo size={104} className="boot-logo" />
        <p className="boot-name">IsfhanOS</p>
        <div className="boot-bar"><span style={{ width: `${(shown / LINES.length) * 100}%` }} /></div>
        <pre className="boot-log">
          {LINES.slice(0, shown).map((l, i) => (
            <span key={i}>{i === LINES.length - 1 ? l : `[ ok ] ${l}`}{"\n"}</span>
          ))}
        </pre>
        <p className="boot-skip">Press any key to skip</p>
      </div>
    </div>
  );
}
