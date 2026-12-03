"use client";

import { skills } from "@/lib/data";
import { useOS } from "@/components/os/context";

export default function Skills() {
  const os = useOS();
  const total = skills.reduce((n, g) => n + g.items.length, 0);
  return (
    <div className="app skills">
      <div className="skills-head">
        <h1>Installed</h1>
        <p>{total} packages across {skills.length} groups</p>
        <button type="button" className="btn small" onClick={() => os.run("skills")}>Open in terminal</button>
      </div>
      {skills.map((g) => (
        <section key={g.group} className="pkg-group">
          <h2><code>@isfhan/{g.group}</code> <span>{g.note}</span></h2>
          <ul className="tags">
            {g.items.map((s) => <li key={s} className={s === "BurgerAPI" ? "is-own" : ""}>{s}</li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}
