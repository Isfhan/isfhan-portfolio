"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { burgerApi } from "@/lib/data";
import { useProjects } from "@/lib/useProjects";

const num = new Intl.NumberFormat("en-US");
const dayFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const fmtDay = (d: string) => dayFmt.format(new Date(d + "T00:00:00Z"));

/** Live BurgerAPI numbers: stars, downloads with a 30-day trend, latest version, packages. */
export default function BurgerStats() {
  const { burger, live } = useProjects();
  if (!burger?.daily?.length) return null;
  return (
    <section className="bstats" aria-label="BurgerAPI in numbers">
      <div className="bstat bstat-dl">
        <p className="bstat-label">npm downloads, last 30 days</p>
        <p className="bstat-value">{num.format(burger.downloads)}</p>
        <Sparkline daily={burger.daily} />
      </div>
      <a className="bstat" href={burgerApi.github} target="_blank" rel="noopener">
        <p className="bstat-label">GitHub stars</p>
        <p className="bstat-value">{num.format(burger.stars)}</p>
      </a>
      <div className="bstat">
        <p className="bstat-label">npm packages</p>
        <p className="bstat-value">{burger.packages.length}</p>
      </div>
      <a className="bstat bstat-ver" href={burgerApi.npm} target="_blank" rel="noopener">
        <p className="bstat-label">Latest version</p>
        <p className="bstat-value bstat-mono">{burger.version}</p>
      </a>
      <p className="bstat-src">
        <i className={"bstat-dot" + (live ? " is-live" : "")} aria-hidden="true" />
        {live ? "Live from npm and GitHub" : "Saved numbers"}, counting {burger.packages.join(", ")}
      </p>
    </section>
  );
}

const W = 300;
const H = 64;
const PAD = 4;

function Sparkline({ daily }: { daily: { day: string; downloads: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const tableId = useId();
  const max = Math.max(1, ...daily.map((d) => d.downloads));
  const peak = daily.reduce((a, d, i) => (d.downloads > daily[a].downloads ? i : a), 0);
  const x = (i: number) => PAD + (i / Math.max(1, daily.length - 1)) * (W - PAD * 2);
  const y = (v: number) => H - PAD - (v / max) * (H - PAD * 2);
  const line = daily.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.downloads).toFixed(1)}`).join("");
  const area = `${line}L${x(daily.length - 1).toFixed(1)},${H - PAD}L${x(0).toFixed(1)},${H - PAD}Z`;
  const last = daily.length - 1;
  const active = hover ?? null;

  const onMove = (e: PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const t = (e.clientX - r.left) / r.width;
    setHover(Math.min(last, Math.max(0, Math.round(t * last))));
  };

  const summary = `Downloads per day from ${fmtDay(daily[0].day)} to ${fmtDay(daily[last].day)}. Peak ${num.format(daily[peak].downloads)} on ${fmtDay(daily[peak].day)}.`;

  return (
    <figure className="spark">
      <div
        ref={ref}
        className="spark-plot"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label={summary}
        aria-describedby={tableId}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path className="spark-area" d={area} />
          <path className="spark-line" d={line} vectorEffect="non-scaling-stroke" />
          {active !== null && (
            <line className="spark-cross" x1={x(active)} x2={x(active)} y1={PAD} y2={H - PAD} vectorEffect="non-scaling-stroke" />
          )}
        </svg>
        {/* dots are HTML so they stay round when the SVG stretches */}
        <span className="spark-dot is-last" style={{ left: `${(x(last) / W) * 100}%`, top: `${(y(daily[last].downloads) / H) * 100}%` }} />
        {active !== null && (
          <>
            <span className="spark-dot" style={{ left: `${(x(active) / W) * 100}%`, top: `${(y(daily[active].downloads) / H) * 100}%` }} />
            <span className={"spark-tip" + (active > last * 0.6 ? " is-left" : "")} style={{ left: `${(x(active) / W) * 100}%` }}>
              <b>{num.format(daily[active].downloads)}</b> on {fmtDay(daily[active].day)}
            </span>
          </>
        )}
      </div>
      <figcaption className="spark-cap">
        <span>{fmtDay(daily[0].day)}</span>
        <span>Peak {num.format(daily[peak].downloads)} on {fmtDay(daily[peak].day)}</span>
        <span>{fmtDay(daily[last].day)}</span>
      </figcaption>
      <table className="sr-only" id={tableId}>
        <caption>Daily npm downloads across BurgerAPI packages</caption>
        <thead><tr><th scope="col">Day</th><th scope="col">Downloads</th></tr></thead>
        <tbody>{daily.map((d) => <tr key={d.day}><td>{fmtDay(d.day)}</td><td>{d.downloads}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}
