"use client";

import { useRef, type ReactNode, type PointerEvent as RPointerEvent } from "react";
import { Glyph } from "./Icons";

export type Win = {
  id: string;
  x: number | null;
  y: number | null;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  /** opened as the default welcome window on "/" */
  home?: boolean;
};

type Props = {
  win: Win;
  title: string;
  active: boolean;
  top: boolean;
  dark?: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onChange: (patch: Partial<Win>) => void;
  bounds: () => DOMRect | null;
  children: ReactNode;
};

const MIN_W = 340;
const MIN_H = 260;

export default function Window({ win, title, active, top, dark, onFocus, onClose, onMinimize, onMaximize, onChange, bounds, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const isTouchLayout = () => typeof window !== "undefined" && window.matchMedia("(max-width: 760px)").matches;

  function startDrag(e: RPointerEvent) {
    if (e.button !== 0 || win.maximized || isTouchLayout()) return;
    if ((e.target as HTMLElement).closest("button")) return;
    const el = ref.current, b = bounds();
    if (!el || !b) return;
    e.preventDefault();
    const r = el.getBoundingClientRect();
    const ox = e.clientX - r.left, oy = e.clientY - r.top;
    const move = (ev: PointerEvent) => {
      const x = Math.min(Math.max(ev.clientX - ox - b.left, -r.width + 120), b.width - 120);
      const y = Math.min(Math.max(ev.clientY - oy - b.top, 0), b.height - 44);
      el.style.left = x + "px";
      el.style.top = y + "px";
      el.style.transform = "none";
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.classList.remove("is-dragging");
      const x = Math.min(Math.max(ev.clientX - ox - b.left, -r.width + 120), b.width - 120);
      const y = Math.min(Math.max(ev.clientY - oy - b.top, 0), b.height - 44);
      onChange({ x, y });
    };
    document.body.classList.add("is-dragging");
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  function startResize(e: RPointerEvent) {
    if (e.button !== 0 || win.maximized) return;
    const el = ref.current, b = bounds();
    if (!el || !b) return;
    e.preventDefault();
    e.stopPropagation();
    const r = el.getBoundingClientRect();
    const sx = e.clientX, sy = e.clientY;
    let w = r.width, h = r.height;
    const move = (ev: PointerEvent) => {
      w = Math.max(MIN_W, Math.min(r.width + ev.clientX - sx, b.right - r.left));
      h = Math.max(MIN_H, Math.min(r.height + ev.clientY - sy, b.bottom - r.top));
      el.style.width = w + "px";
      el.style.height = h + "px";
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.classList.remove("is-dragging");
      onChange({ w, h, x: r.left - b.left, y: r.top - b.top });
    };
    document.body.classList.add("is-dragging");
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  const style: React.CSSProperties = win.maximized
    ? { zIndex: win.z }
    : win.x === null || win.y === null
      ? { zIndex: win.z, width: win.w, height: win.h, left: `max(12px, calc(50% - ${win.w / 2}px))`, top: 24 }
      : { zIndex: win.z, width: win.w, height: win.h, left: win.x, top: win.y };

  const cls = [
    "win",
    active && "is-active",
    top && "is-top",
    win.minimized && "is-min",
    win.maximized && "is-max",
    win.home && "is-home",
    dark && "is-dark",
  ].filter(Boolean).join(" ");

  return (
    <section
      ref={ref}
      className={cls}
      style={style}
      role="dialog"
      aria-label={title}
      onPointerDownCapture={onFocus}
      data-app={win.id}
    >
      <header className="win-bar" onPointerDown={startDrag} onDoubleClick={(e) => { if (!(e.target as HTMLElement).closest("button")) onMaximize(); }}>
        <div className="win-lights">
          <button type="button" className="light l-close" onClick={onClose} aria-label={`Close ${title}`}>{Glyph.close}</button>
          <button type="button" className="light l-min" onClick={onMinimize} aria-label={`Minimise ${title}`}>{Glyph.min}</button>
          <button type="button" className="light l-max" onClick={onMaximize} aria-label={win.maximized ? `Restore ${title}` : `Maximise ${title}`}>{Glyph.max}</button>
        </div>
        <button type="button" className="win-back" onClick={onClose} aria-label="Back to home screen">{Glyph.back}<span>Home</span></button>
        <h2 className="win-title">{title}</h2>
        <span className="win-spacer" />
      </header>
      <div className="win-body">{children}</div>
      <div className="win-grip" onPointerDown={startResize} aria-hidden="true" />
    </section>
  );
}
