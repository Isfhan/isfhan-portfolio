export type AppId =
  | "about"
  | "experience"
  | "burger-api"
  | "projects"
  | "terminal"
  | "skills"
  | "education"
  | "contact"
  | "resume";

export type AppDef = {
  id: AppId;
  title: string;
  /** shown in the menu bar and used for SEO */
  description: string;
  size: { w: number; h: number };
  dock?: boolean;
};

export const APPS: AppDef[] = [
  { id: "about", title: "About Isfhan", description: "Who Isfhan Ahmed is, where he works and what he builds.", size: { w: 660, h: 560 }, dock: true },
  { id: "experience", title: "Experience", description: "Isfhan Ahmed’s work history, from Laravel developer to full stack engineer at Ve2Max and Cloud Primero.", size: { w: 800, h: 540 }, dock: true },
  { id: "burger-api", title: "BurgerAPI", description: "BurgerAPI, the fast file-based API framework for Bun created by Isfhan Ahmed. Pakistan’s first Bun.js framework.", size: { w: 800, h: 600 }, dock: true },
  { id: "projects", title: "Projects", description: "Isfhan Ahmed’s open source projects and npm packages, live from GitHub and npm.", size: { w: 880, h: 600 }, dock: true },
  { id: "terminal", title: "Terminal", description: "Explore Isfhan Ahmed’s portfolio from a command line. Type help to start.", size: { w: 720, h: 460 }, dock: true },
  { id: "skills", title: "Skills", description: "The languages, frameworks and tools Isfhan Ahmed works with.", size: { w: 600, h: 540 }, dock: true },
  { id: "education", title: "Education", description: "Isfhan Ahmed’s education, AI diplomas and verified certificates.", size: { w: 660, h: 560 }, dock: true },
  { id: "contact", title: "Contact", description: "Get in touch with Isfhan Ahmed by email or social media.", size: { w: 560, h: 580 }, dock: true },
  { id: "resume", title: "Résumé", description: "Download Isfhan Ahmed’s résumé as a PDF.", size: { w: 760, h: 680 }, dock: true },
];

export const appById = (id: string) => APPS.find((a) => a.id === id);
export const pathFor = (id: AppId | null) => (id ? `/${id}` : "/");
