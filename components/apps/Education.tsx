"use client";

import { certificates, education } from "@/lib/data";
import { Glyph } from "@/components/os/Icons";

export default function Education() {
  return (
    <div className="app edu">
      <h1>Education</h1>
      <ol className="edu-list">
        {education.map((e) => (
          <li key={e.title}>
            <span className="edu-when">{e.period}</span>
            <span><b>{e.title}</b><br /><span className="muted">{e.school}</span></span>
          </li>
        ))}
      </ol>

      <h2>Certificates <span className="muted">{certificates.length}, each one verifiable</span></h2>
      <ul className="certs">
        {certificates.map((c) => (
          <li key={c.url}>
            <a href={c.url} target="_blank" rel="noopener">{c.title} {Glyph.external}</a>
            <span className="muted">{c.by}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
