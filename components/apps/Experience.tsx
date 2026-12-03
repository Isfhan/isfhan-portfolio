"use client";

import { useState } from "react";
import { jobs } from "@/lib/data";
import { useTarget } from "@/components/os/context";

export default function Experience() {
  const [sel, setSel] = useState(jobs[0].id);
  const job = jobs.find((j) => j.id === sel)!;
  useTarget("experience", (key) => { if (jobs.some((j) => j.id === key)) setSel(key); });

  return (
    <div className="app exp">
      <h1 className="sr-only">Experience</h1>
      <ol className="exp-list" aria-label="Jobs, newest first">
        {jobs.map((j) => (
          <li key={j.id}>
            <button type="button" className={j.id === sel ? "is-sel" : ""} aria-pressed={j.id === sel} onClick={() => setSel(j.id)}>
              <span className="exp-co">{j.company}</span>
              <span className="exp-role">{j.role}</span>
              <span className="exp-when">{j.period}</span>
            </button>
          </li>
        ))}
      </ol>

      <section className="exp-detail" aria-live="polite">
        <p className="exp-period">{job.period}{job.remote ? ", remote" : ""}</p>
        <h2>{job.role}</h2>
        <p className="exp-at">{job.company}</p>
        <p>{job.summary}</p>
        <ul className="tags" aria-label="Stack">
          {job.stack.map((s) => <li key={s}>{s}</li>)}
        </ul>
      </section>

    </div>
  );
}
