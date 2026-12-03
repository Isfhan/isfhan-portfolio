import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OS from "@/components/os/OS";
import { APPS, appById, type AppId } from "@/lib/apps";
import { person } from "@/lib/data";

type Params = Promise<{ app?: string[] }>;

const ogImage = (id: string, alt: string) => ({ url: `/og/${id}`, width: 1200, height: 630, alt: `${alt} on IsfhanOS` });

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ app: [] as string[] }, ...APPS.map((a) => ({ app: [a.id] }))];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { app } = await params;
  const def = app?.[0] ? appById(app[0]) : null;
  if (!def) return { alternates: { canonical: "/" } };
  const title = def.id === "about" ? `About ${person.name}` : def.id === "burger-api" ? "BurgerAPI, the Bun.js framework" : def.title;
  return {
    title,
    description: def.description,
    alternates: { canonical: `/${def.id}` },
    openGraph: { title: `${title} | ${person.name}`, description: def.description, url: `/${def.id}`, images: [ogImage(def.id, title)] },
    twitter: { card: "summary_large_image", title: `${title} | ${person.name}`, description: def.description, images: [ogImage(def.id, title)] },
  };
}

export default async function Page({ params }: { params: Params }) {
  const { app } = await params;
  if (app && app.length > 1) notFound();
  const id = app?.[0] ? (appById(app[0])?.id as AppId | undefined) : null;
  if (app?.[0] && !id) notFound();
  return (
    <main>
      <OS initialApp={id ?? null} />
    </main>
  );
}
