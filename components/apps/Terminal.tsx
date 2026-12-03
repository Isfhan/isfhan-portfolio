"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type KeyboardEvent } from "react";
import { useOS } from "@/components/os/context";
import { burgerApi } from "@/lib/data";
import { COMMANDS, completions, suggest, Acc, Dim, Err, Run, type Ctx } from "@/lib/terminal/commands";

type Line = { id: number; node: ReactNode };

function Prompt({ cwd }: { cwd: string }) {
  return (
    <span className="t-prompt">
      <span className="t-user">visitor@isfhanos</span>:<span className="t-cwd">{cwd}</span>$
    </span>
  );
}

const intro = (
  <div>
    <p><Acc>IsfhanOS terminal</Acc>. Everything about Isfhan, one command away.</p>
    <p><Dim>New here? Try</Dim> <Run cmd="help" /> <Run cmd="about" /> <Run cmd="neofetch" /> <Run cmd={burgerApi.create} /></p>
  </div>
);

let lineId = 0;

export default function Terminal() {
  const os = useOS();
  const [lines, setLines] = useState<Line[]>(() => [{ id: ++lineId, node: intro }]);
  const [input, setInput] = useState("");
  const [cwd, setCwd] = useState("~");
  const [busy, setBusy] = useState(false);
  const history = useRef<string[]>([]);
  const hIdx = useRef(-1);
  const state = useRef({ project: null as string | null, serving: false });
  const scroller = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cwdRef = useRef(cwd);
  cwdRef.current = cwd;

  const print = useCallback((node: ReactNode) => setLines((l) => [...l, { id: ++lineId, node }]), []);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, busy]);

  // when a program like snake hands the terminal back, put the cursor back in the prompt
  const wasBusy = useRef(false);
  useEffect(() => {
    if (wasBusy.current && !busy) {
      const a = document.activeElement;
      if (!a || a === document.body || scroller.current?.contains(a)) inputRef.current?.focus({ preventScroll: true });
    }
    wasBusy.current = busy;
  }, [busy]);

  const execute = useCallback(
    async (raw: string) => {
      const cmdline = raw.trim();
      print(<span><Prompt cwd={cwdRef.current} /> {cmdline}</span>);
      if (!cmdline) return;
      history.current.push(cmdline);
      hIdx.current = -1;
      const [name, ...args] = cmdline.split(/\s+/);
      const cmd = COMMANDS[name.toLowerCase()];
      if (!cmd) {
        const s = suggest(name.toLowerCase());
        print(<span><Err>command not found: {name}</Err>{s && <> <Dim>Did you mean</Dim> <Run cmd={s} /></>}</span>);
        return;
      }
      const ctx: Ctx = {
        print,
        clear: () => setLines([]),
        open: os.open,
        exit: () => os.close("terminal"),
        run: (c) => void execute(c),
        cwd: cwdRef.current,
        setCwd: (d) => { cwdRef.current = d; setCwd(d); },
        history: history.current,
        state: state.current,
        sleep: (ms) => new Promise((r) => setTimeout(r, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms)),
      };
      setBusy(true);
      try { await cmd.run(args, ctx); } finally { setBusy(false); }
    },
    [os, print],
  );

  // commands sent from elsewhere on the desktop ("Try it in the terminal")
  const { pending, consumePending } = os;
  const lastNonce = useRef(0);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => {
    if (!pending || pending.nonce === lastNonce.current) return;
    lastNonce.current = pending.nonce;
    consumePending();
    const text = pending.command;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0;
    const type = () => {
      if (!alive.current) return;
      i = reduce ? text.length : i + 2;
      setInput(text.slice(0, i));
      if (i < text.length) setTimeout(type, 22);
      else setTimeout(() => { if (alive.current) { setInput(""); void execute(text); } }, 160);
    };
    setTimeout(type, 250);
  }, [pending, consumePending, execute]);

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (busy) return;
      const v = input;
      setInput("");
      void execute(v);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const h = history.current;
      if (!h.length) return;
      hIdx.current = hIdx.current < 0 ? h.length - 1 : Math.max(0, hIdx.current - 1);
      setInput(h[hIdx.current]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const h = history.current;
      if (hIdx.current < 0) return;
      hIdx.current += 1;
      if (hIdx.current >= h.length) { hIdx.current = -1; setInput(""); }
      else setInput(h[hIdx.current]);
    } else if (e.key === "Tab") {
      e.preventDefault();
      const v = input.trimStart();
      if (!v) return;
      const opts = [...new Set(completions(cwd, state.current.project).filter((c) => c.startsWith(v)))].sort();
      if (opts.length === 1) setInput(opts[0] + (opts[0].includes(" ") ? "" : " "));
      else if (opts.length > 1) {
        // like bash: first fill in what every match shares, list them on the next Tab
        let common = opts[0];
        for (const o of opts) while (!o.startsWith(common)) common = common.slice(0, -1);
        if (common.length > v.length) { setInput(common); return; }
        print(<span><Prompt cwd={cwd} /> {v}</span>);
        print(<span className="t-ls">{opts.slice(0, 40).map((o) => <Run key={o} cmd={o} />)}{opts.length > 40 && <span className="t-dim">…and {opts.length - 40} more</span>}</span>);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    } else if (e.key === "c" && e.ctrlKey && !window.getSelection()?.toString()) {
      e.preventDefault();
      print(<span><Prompt cwd={cwd} /> {input}^C</span>);
      setInput("");
    }
  }

  function onClick(e: React.MouseEvent) {
    const btn = (e.target as HTMLElement).closest<HTMLElement>(".t-run");
    if (btn?.dataset.cmd) {
      if (!busy) void execute(btn.dataset.cmd);
      inputRef.current?.focus();
      return;
    }
    if ((e.target as HTMLElement).closest("a")) return;
    if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
  }

  return (
    <div className="app term" onClick={onClick}>
      <h1 className="sr-only">Terminal</h1>
      <div className="term-scroll" ref={scroller} role="log" aria-live="polite">
        {lines.map((l) => <div key={l.id} className="t-line">{l.node}</div>)}
        <label className="t-input-row" style={{ visibility: busy ? "hidden" : "visible" }}>
          <Prompt cwd={cwd} />
          <span className="sr-only">Command</span>
          <input
            ref={inputRef}
            className="t-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            enterKeyHint="send"
            aria-label="Type a command"
          />
        </label>
      </div>
      <div className="term-chips" aria-label="Suggested commands">
        {["help", "about", "neofetch", "projects", burgerApi.create, "snake", "matrix", "sudo hire isfhan"].map((c) => (
          <Run key={c} cmd={c}>{c.startsWith("bunx") ? "create a BurgerAPI app" : c}</Run>
        ))}
      </div>
    </div>
  );
}
