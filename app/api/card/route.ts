import saved from "@/data/projects.json";
import { profileCard, toAnsi, toPlain } from "@/lib/card";
import { fetchProjects, type ProjectsData } from "@/lib/projects";

// `curl isfhan-portfolio.vercel.app` lands here (see middleware.ts).
// Add ?plain to drop the colours, e.g. for NO_COLOR terminals or piping to a file.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { burger } = await fetchProjects(saved as ProjectsData);
  const card = profileCard(burger);
  const plain = new URL(req.url).searchParams.has("plain");
  return new Response(plain ? toPlain(card) : toAnsi(card), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
