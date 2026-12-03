/**
 * Refreshes data/projects.json, the saved copy the Projects app shows first
 * and falls back to when GitHub or npm can't be reached.
 *   bun run update:projects
 */
import { writeFileSync, readFileSync } from "node:fs";
import { fetchProjects, type ProjectsData } from "@/lib/projects";

const file = new URL("../data/projects.json", import.meta.url);
const saved = JSON.parse(readFileSync(file, "utf8")) as ProjectsData;
const data = await fetchProjects(saved);
if (!data.live) console.warn("Some sources failed; kept the saved copy for those.");
delete data.live;
writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
console.log(`Saved ${data.repos.length} repos and ${data.packages.length} packages.`);
