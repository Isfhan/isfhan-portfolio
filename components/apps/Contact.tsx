"use client";

import { useState } from "react";
import { activeSocials, person } from "@/lib/data";
import { Glyph } from "@/components/os/Icons";

export default function Contact() {
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [copied, setCopied] = useState(false);

  const href = `mailto:${person.email}?subject=${encodeURIComponent(subject || `Hello from ${name || "your website"}`)}&body=${encodeURIComponent(body + (name ? `\n\n${name}` : ""))}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  return (
    <div className="app contact">
      <h1 className="sr-only">Contact Isfhan Ahmed</h1>
      <div className="mail-head">
        <div className="mail-row"><span className="mail-k">To</span><span className="mail-to">{person.name} &lt;{person.email}&gt;</span>
          <button type="button" className="btn small" onClick={copy}>{Glyph.copy} {copied ? "Copied" : "Copy address"}</button>
        </div>
        <label className="mail-row"><span className="mail-k">From</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" /></label>
        <label className="mail-row"><span className="mail-k">Subject</span><input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Let’s work together" /></label>
      </div>
      <label className="mail-body">
        <span className="sr-only">Message</span>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write your message. Sending opens it in your email app." rows={7} />
      </label>
      <div className="btn-row">
        <a className="btn primary" href={href}>Send email</a>
      </div>

      <h2>Elsewhere</h2>
      <ul className="social-list">
        {activeSocials.map((s) => (
          <li key={s.name}>
            <a href={s.url} target="_blank" rel="noopener me">{s.name} {Glyph.external}</a>
            <span className="muted">{s.handle}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
