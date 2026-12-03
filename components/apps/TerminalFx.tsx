"use client";

/**
 * Programs that take over the terminal for a while: `matrix` and `snake`.
 * The command prints one of these and waits for onDone; while it waits the prompt is hidden.
 */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ======================= matrix ======================= */

const GLYPHS = "01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワンBUNAPI{}<>/$";
const MESSAGE = ["Wake up, visitor…", "BurgerAPI has you.", "Follow the white bun."];

export function Matrix({ onDone }: { onDone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [ended, setEnded] = useState(false);
  const [msg, setMsg] = useState("");

  const done = useRef(false);
  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    setEnded(true);
    onDone();
  }, [onDone]);

  useEffect(() => {
    if (ended) return;
    const el = canvas.current, wrap = box.current;
    if (!el || !wrap) return;
    if (reduceMotion()) { setMsg(MESSAGE.join(" ")); const t = setTimeout(finish, 1500); return () => clearTimeout(t); }
    wrap.focus({ preventScroll: true });

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = wrap.clientWidth, h = 260;
    el.width = w * dpr; el.height = h * dpr; el.style.height = h + "px";
    const ctx = el.getContext("2d")!;
    ctx.scale(dpr, dpr);
    const size = 15, cols = Math.ceil(w / size);
    const drops = Array.from({ length: cols }, () => Math.random() * -20);
    let raf = 0, last = 0;
    const start = performance.now();

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 50) return;
      last = now;
      ctx.fillStyle = "rgba(23, 20, 15, 0.16)";
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${size}px "JetBrains Mono Variable", monospace`;
      for (let i = 0; i < cols; i++) {
        const ch = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        const y = drops[i] * size;
        ctx.fillStyle = Math.random() < 0.04 ? "#f3c969" : "#f3ead6";
        ctx.fillText(ch, i * size, y);
        ctx.fillStyle = "#8bd49a";
        ctx.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], i * size, y - size);
        if (y > h && Math.random() > 0.96) drops[i] = 0;
        drops[i] += 1;
      }
      const t = now - start;
      const step = Math.floor((t - 1500) / 1700);
      if (t > 1500 && step < MESSAGE.length) {
        const line = MESSAGE[step];
        setMsg(line.slice(0, Math.ceil(((t - 1500) % 1700) / 45)));
      }
      if (t > 1500 + MESSAGE.length * 1700) finish();
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [ended, finish]);

  if (ended) return <span className="t-dim">[matrix exited]</span>;
  return (
    <div
      ref={box}
      className="fx fx-matrix"
      tabIndex={0}
      role="img"
      aria-label={`Falling green characters. ${MESSAGE.join(" ")} Press any key to exit.`}
      onKeyDown={(e) => { e.preventDefault(); finish(); }}
      onPointerDown={finish}
    >
      <canvas ref={canvas} aria-hidden="true" />
      {msg && <p className="fx-matrix-msg" aria-hidden="true">{msg}<span className="fx-caret" /></p>}
      <p className="fx-hint">any key or tap to exit</p>
    </div>
  );
}

/* ======================= snake ======================= */

type Pt = { x: number; y: number };
type Dir = "up" | "down" | "left" | "right";
const VEC: Record<Dir, Pt> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const OPP: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" };
const KEYS: Record<string, Dir> = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right",
};
const COLS = 26, ROWS = 15;
const BEST_KEY = "isfhanos-snake-best";

function readBest() { try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; } }
function saveBest(n: number) { try { localStorage.setItem(BEST_KEY, String(n)); } catch {} }

type Game = { snake: Pt[]; dir: Dir; queue: Dir[]; food: Pt; score: number; state: "ready" | "play" | "paused" | "over" };

function newGame(): Game {
  const snake = [{ x: 6, y: 7 }, { x: 5, y: 7 }, { x: 4, y: 7 }];
  return { snake, dir: "right", queue: [], food: placeFood(snake), score: 0, state: "ready" };
}
function placeFood(snake: Pt[]): Pt {
  for (;;) {
    const p = { x: (Math.random() * COLS) | 0, y: (Math.random() * ROWS) | 0 };
    if (!snake.some((s) => s.x === p.x && s.y === p.y)) return p;
  }
}

export function Snake({ onDone }: { onDone: (score: number, best: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const game = useRef<Game>(newGame());
  const burger = useRef<HTMLImageElement | null>(null);
  const [hud, setHud] = useState({ score: 0, best: 0, state: "ready" as Game["state"] });
  const [ended, setEnded] = useState<{ score: number; best: number } | null>(null);
  const cell = useRef(16);

  const sync = () => setHud({ score: game.current.score, best: Math.max(readBest(), game.current.score), state: game.current.state });

  const quit = useCallback(() => {
    const g = game.current;
    const best = Math.max(readBest(), g.score);
    saveBest(best);
    setEnded({ score: g.score, best });
    setTimeout(() => onDone(g.score, best), 0);
  }, [onDone]);

  const turn = (d: Dir) => {
    const g = game.current;
    if (g.state === "over") return;
    if (g.state !== "play") g.state = "play";
    const lastDir = g.queue[g.queue.length - 1] ?? g.dir;
    if (d !== lastDir && d !== OPP[lastDir] && g.queue.length < 2) g.queue.push(d);
    sync();
  };

  const draw = useCallback(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d")!;
    const c = cell.current, g = game.current;
    ctx.clearRect(0, 0, COLS * c, ROWS * c);
    ctx.fillStyle = "rgba(255,255,255,0.035)";
    for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) if ((x + y) % 2 === 0) ctx.fillRect(x * c, y * c, c, c);
    // food
    if (burger.current?.complete) ctx.drawImage(burger.current, g.food.x * c - 1, g.food.y * c - 1, c + 2, c + 2);
    else { ctx.fillStyle = "#e0a21f"; ctx.beginPath(); ctx.arc(g.food.x * c + c / 2, g.food.y * c + c / 2, c / 2.4, 0, 7); ctx.fill(); }
    // snake
    g.snake.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? "#f3c969" : i % 2 ? "#8bd49a" : "#6fbf80";
      const inset = i === 0 ? 1 : 2;
      ctx.beginPath();
      ctx.roundRect(p.x * c + inset, p.y * c + inset, c - inset * 2, c - inset * 2, 4);
      ctx.fill();
    });
  }, []);

  // size the board and load the burger sprite
  useEffect(() => {
    const el = canvas.current, wrap = box.current;
    if (!el || !wrap) return;
    const room = (wrap.closest(".term-scroll")?.clientWidth ?? wrap.clientWidth) - 40;
    const c = Math.max(10, Math.min(20, Math.floor(room / COLS)));
    cell.current = c;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    el.width = COLS * c * dpr; el.height = ROWS * c * dpr;
    el.style.width = COLS * c + "px"; el.style.height = ROWS * c + "px";
    el.getContext("2d")!.scale(dpr, dpr);
    const img = new Image();
    img.src = "/burgerapi-logo.png";
    img.onload = draw;
    burger.current = img;
    setHud((h) => ({ ...h, best: readBest() }));
    draw();
    wrap.focus({ preventScroll: true });
  }, [draw]);

  // the game loop
  useEffect(() => {
    if (ended) return;
    let timer = 0;
    const tick = () => {
      const g = game.current;
      if (g.state === "play") {
        if (g.queue.length) g.dir = g.queue.shift()!;
        const head = { x: g.snake[0].x + VEC[g.dir].x, y: g.snake[0].y + VEC[g.dir].y };
        const hitWall = head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS;
        const ate = head.x === g.food.x && head.y === g.food.y;
        const body = ate ? g.snake : g.snake.slice(0, -1);
        if (hitWall || body.some((s) => s.x === head.x && s.y === head.y)) {
          g.state = "over";
          saveBest(Math.max(readBest(), g.score));
        } else {
          g.snake = [head, ...body];
          if (ate) { g.score += 1; g.food = placeFood(g.snake); }
        }
        sync();
        draw();
      }
      timer = window.setTimeout(tick, Math.max(65, 130 - game.current.score * 3));
    };
    timer = window.setTimeout(tick, 130);
    return () => clearTimeout(timer);
  }, [ended, draw]);

  const onKey = (e: KeyboardEvent) => {
    const g = game.current;
    const dir = KEYS[e.key];
    if (dir) { e.preventDefault(); turn(dir); return; }
    const k = e.key.toLowerCase();
    if (k === "q" || e.key === "Escape" || (k === "c" && e.ctrlKey)) { e.preventDefault(); quit(); }
    else if (k === "r" && g.state === "over") { e.preventDefault(); game.current = newGame(); sync(); draw(); }
    else if ((k === "p" || k === " ") && (g.state === "play" || g.state === "paused")) {
      e.preventDefault();
      g.state = g.state === "play" ? "paused" : "play";
      sync();
    }
  };

  // swipe to steer on touch screens
  const swipe = useRef<Pt | null>(null);
  const onDown = (e: PointerEvent) => { box.current?.focus({ preventScroll: true }); swipe.current = { x: e.clientX, y: e.clientY }; };
  const onUp = (e: PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) {
      if (game.current.state === "over") { game.current = newGame(); sync(); draw(); }
      return;
    }
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  };

  if (ended) {
    return <span>Burger Snake: ate <span className="t-ok">{ended.score}</span> burger{ended.score === 1 ? "" : "s"}. <span className="t-dim">Best {ended.best}.</span></span>;
  }

  const blur = () => {
    const g = game.current;
    if (g.state === "play") { g.state = "paused"; sync(); }
  };

  return (
    <div
      ref={box}
      className="fx fx-snake"
      tabIndex={0}
      onKeyDown={onKey}
      onBlur={blur}
      aria-label="Burger Snake. Arrow keys or WASD to move, P to pause, Q to quit."
    >
      <p className="fx-hud" aria-live="polite">
        <span>Burger Snake</span>
        <span>score <b>{hud.score}</b></span>
        <span>best <b>{hud.best}</b></span>
      </p>
      <div className="fx-board" onPointerDown={onDown} onPointerUp={onUp}>
        <canvas ref={canvas} aria-hidden="true" />
        {hud.state !== "play" && (
          <p className="fx-over">
            {hud.state === "ready" && <>Arrow keys, WASD or swipe to start</>}
            {hud.state === "paused" && <>Paused. Press P or an arrow key</>}
            {hud.state === "over" && <>Game over: {hud.score} burger{hud.score === 1 ? "" : "s"}. R or tap to retry</>}
          </p>
        )}
      </div>
      <div className="fx-pad" aria-hidden="true">
        {(["up", "left", "down", "right"] as Dir[]).map((d) => (
          <button key={d} type="button" tabIndex={-1} className={`fx-${d}`} onPointerDown={(e) => { e.stopPropagation(); turn(d); }}>
            {{ up: "↑", down: "↓", left: "←", right: "→" }[d]}
          </button>
        ))}
      </div>
      <p className="fx-hint">arrows / WASD move · P pause · Q quit</p>
    </div>
  );
}
