import { NextResponse } from "next/server";
import saved from "@/data/projects.json";
import { fetchProjects, type ProjectsData } from "@/lib/projects";

// GitHub allows 60 unauthenticated requests an hour, so cache the result for an hour.
// Set GITHUB_TOKEN in Vercel to raise that limit.
export const revalidate = 3600;

export async function GET() {
  return NextResponse.json(await fetchProjects(saved as ProjectsData));
}
