"use client";

import { activeSocials, jobs, person } from "@/lib/data";
import { useGithubStats } from "@/lib/useGithubStats";
import { useOS } from "@/components/os/context";

export default function About() {
  const os = useOS();
  const gh = useGithubStats();
  const years = new Date().getFullYear() - person.startedCoding;
  const now = jobs.filter((j) => j.current);

  return (
    <article className="app about">
      <header className="about-head">
        <img src={person.portrait} alt={`Portrait of ${person.name}`} width={112} height={112} />
        <div>
          <h1>{person.name}</h1>
          <p className="about-role">{person.title}</p>
          <p className="about-tag">{person.tagline}</p>
        </div>
      </header>

      <div className="about-body">
        {person.bio.map((p, i) => <p key={i}>{p}</p>)}
      </div>

      <dl className="facts">
        <div><dt>Based in</dt><dd>{person.location}</dd></div>
        <div><dt>Writing code for</dt><dd>{years} years</dd></div>
        <div><dt>Working at</dt><dd>{now.map((j) => j.company).join(" and ")}</dd></div>
        <div><dt>On GitHub</dt><dd>{gh.publicRepos}+ public repos, {gh.followers} followers</dd></div>
      </dl>

      <div className="btn-row">
        <button type="button" className="btn primary" onClick={() => os.open("burger-api")}>See BurgerAPI</button>
        <button type="button" className="btn" onClick={() => os.open("experience")}>View experience</button>
        <button type="button" className="btn" onClick={() => os.open("contact")}>Contact me</button>
      </div>

      <p className="about-socials">
        {activeSocials.map((s, i) => (
          <span key={s.name}>{i > 0 && ", "}<a href={s.url} target="_blank" rel="noopener me">{s.name}</a></span>
        ))}
      </p>
    </article>
  );
}
