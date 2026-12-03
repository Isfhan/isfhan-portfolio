"use client";

import { person } from "@/lib/data";

export default function Resume() {
  return (
    <div className="app resume">
      <div className="resume-bar">
        <h1>Isfhan-Resume.pdf</h1>
        <a className="btn primary small" href={person.resume} download>Download PDF</a>
        <a className="btn small" href={person.resume} target="_blank" rel="noopener">Open in new tab</a>
      </div>
      <object className="resume-pdf" data={person.resume} type="application/pdf" aria-label="Résumé of Isfhan Ahmed">
        <div className="resume-fallback">
          <p>Your browser can’t show the PDF here.</p>
          <a className="btn primary" href={person.resume} target="_blank" rel="noopener">Open the résumé</a>
        </div>
      </object>
    </div>
  );
}
