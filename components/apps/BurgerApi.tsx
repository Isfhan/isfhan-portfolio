"use client";

import { burgerApi } from "@/lib/data";
import { useOS } from "@/components/os/context";
import { Glyph } from "@/components/os/Icons";
import BurgerStats from "./BurgerStats";

function highlight(code: string) {
  // tiny highlighter for the one sample we show
  return code.split("\n").map((line, i) => {
    if (line.trim().startsWith("//")) return <span key={i} className="t-c">{line}{"\n"}</span>;
    const parts = line.split(/('.*?'|\bimport type\b|\bfrom\b|\bexport async function\b|\breturn\b)/g);
    return (
      <span key={i}>
        {parts.map((p, j) =>
          /^'/.test(p) ? <span key={j} className="t-s">{p}</span>
          : /^(import type|from|export async function|return)$/.test(p) ? <span key={j} className="t-k">{p}</span>
          : p,
        )}
        {"\n"}
      </span>
    );
  });
}

export default function BurgerApi() {
  const os = useOS();
  return (
    <article className="app burger">
      <header className="burger-hero">
        <img className="burger-logo" src="/burgerapi-logo.png" alt="BurgerAPI logo" width={96} height={96} />
        <div>
          <h1>BurgerAPI</h1>
          <p>{burgerApi.tagline}. Pakistan’s first Bun.js framework, created by Isfhan Ahmed.</p>
        </div>
      </header>

      <div className="btn-row">
        <button type="button" className="btn primary" onClick={() => os.run(burgerApi.create)}>Try it in the terminal</button>
        <a className="btn" href={burgerApi.site} target="_blank" rel="noopener">Docs {Glyph.external}</a>
        <a className="btn" href={burgerApi.github} target="_blank" rel="noopener">GitHub {Glyph.external}</a>
      </div>

      <BurgerStats />

      <blockquote className="burger-quote">
        <p>{burgerApi.origin}</p>
        <footer>Isfhan, on why BurgerAPI exists</footer>
      </blockquote>

      <h2>A folder is a route</h2>
      <pre className="code"><code>{highlight(burgerApi.routeExample)}</code></pre>

      <h2>What’s in the box</h2>
      <ul className="features">
        {burgerApi.features.map((f) => (
          <li key={f.title}><h3>{f.title}</h3><p>{f.body}</p></li>
        ))}
      </ul>

      <h2>How it grew</h2>
      <ol className="releases">
        {burgerApi.releases.map((r) => (
          <li key={r.when}>
            <span className="rel-when">{r.when}</span>
            <span><b>{r.what}</b> {r.detail}</span>
          </li>
        ))}
      </ol>

      <figure className="burger-tee">
        <img src="/burgerapi-tee.jpg" alt="Isfhan wearing a BurgerAPI t-shirt at his desk" loading="lazy" />
        <figcaption>Cloud Primero called the launch a moment of national pride. Dekho Pakistan covered its milestones.</figcaption>
      </figure>
    </article>
  );
}
