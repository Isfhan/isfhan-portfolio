/**
 * Everything the site says about Isfhan lives here.
 * Edit this file to update the desktop, the terminal, the SEO data and the sitemap at once.
 */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://isfhan-portfolio.vercel.app").replace(/\/$/, "");

export const person = {
  name: "Isfhan Ahmed",
  firstName: "Isfhan",
  title: "Backend-heavy Full Stack Developer",
  tagline: "Creator of BurgerAPI, Pakistan’s first Bun.js framework",
  location: "Karachi, Pakistan",
  timezone: "Asia/Karachi",
  email: "isfhan729@gmail.com",
  portrait: "/portrait.jpg",
  ogImage: "/me2.jpg",
  resume: "/Isfhan-Resume-2023.pdf",
  githubUsername: "Isfhan",
  startedCoding: 2016,
  languages: ["TypeScript", "JavaScript", "PHP", "Python"],
  bio: [
    "I’m a backend-heavy full stack developer from Karachi with a decade of shipping software in TypeScript, JavaScript, PHP and Python.",
    "I created BurgerAPI, Pakistan’s first Bun.js framework: a fast, file-based API framework that keeps only the good parts of everything I used before it.",
    "Right now I build full stack products at Ve2Max and backend systems at Cloud Primero. Outside work I study AI, write tutorials, and share what I learn on YouTube and social media.",
  ],
};

/**
 * Social profiles. Leave url empty to hide one everywhere (terminal, contact app, SEO).
 * Add your X and Facebook links here.
 */
export const socials: { name: string; handle: string; url: string }[] = [
  { name: "GitHub", handle: "Isfhan", url: "https://github.com/Isfhan" },
  { name: "LinkedIn", handle: "in/isfhan", url: "https://pk.linkedin.com/in/isfhan" },
  { name: "X", handle: "", url: "" },
  { name: "YouTube", handle: "@IsfhanAhmed", url: "https://www.youtube.com/@IsfhanAhmed" },
  { name: "Facebook", handle: "", url: "" },
  { name: "Instagram", handle: "", url: "" },
  { name: "Medium", handle: "@isfhan", url: "https://medium.com/@isfhan" },
];
export const activeSocials = socials.filter((s) => s.url);

export type Job = {
  id: string;
  company: string;
  role: string;
  period: string;
  remote?: boolean;
  current?: boolean;
  summary: string;
  stack: string[];
};

export const jobs: Job[] = [
  {
    id: "ve2max",
    company: "Ve2Max",
    role: "Full Stack Software Engineer",
    period: "Jan 2024 – present",
    remote: true,
    current: true,
    summary:
      "Builds full stack web applications end to end, from Postgres schemas to the Next.js front end, and ships them on Vercel.",
    stack: ["Node.js", "Next.js", "Tailwind CSS", "Supabase", "Postgres", "Docker", "Vercel"],
  },
  {
    id: "cloudprimero",
    company: "Cloud Primero B.V.",
    role: "Software Engineer",
    period: "Present",
    current: true,
    summary:
      "Owns backend work for the 433 Football CMS app: APIs, data models and serverless functions, with clear documentation for everything shipped.",
    stack: ["Node.js", "Express", "MongoDB", "Mongoose", "AWS Lambda"],
  },
  {
    id: "zepcom",
    company: "Zepcom",
    role: "Full Stack Developer (PHP, JS, Shopware)",
    period: "Aug 2019 – Mar 2022",
    summary:
      "Developed Shopware plugins as the main focus, plus PHP and JavaScript work across client stores.",
    stack: ["PHP", "Shopware", "JavaScript", "MySQL"],
  },
  {
    id: "devoppia",
    company: "Devoppia",
    role: "Full Stack Developer",
    period: "May 2018 – Aug 2019",
    summary:
      "Worked across medical and freelance projects in a fast-moving team with shifting priorities and tight deadlines.",
    stack: ["PHP", "Laravel", "Node.js", "JavaScript", "AWS"],
  },
  {
    id: "chaabi",
    company: "Chaabi.pk",
    role: "Full Stack Laravel Developer",
    period: "Apr 2017 – Aug 2018",
    summary:
      "Owned a dropshipping portal from requirements to deployment: Blade views, database design, API integrations and business logic.",
    stack: ["Laravel", "PHP", "MySQL", "JavaScript"],
  },
  {
    id: "aliinfotech",
    company: "Ali Info Tech Sdn Bhd",
    role: "PHP and JavaScript Developer",
    period: "Nov 2016 – Mar 2017",
    summary: "First professional role, focused on Laravel applications.",
    stack: ["PHP", "Laravel", "JavaScript"],
  },
];

export const education = [
  { title: "Diploma in Artificial Intelligence", school: "PIAIC", period: "2023 – 2024" },
  { title: "Web and Mobile Hybrid App Development", school: "UIT University", period: "2022" },
  { title: "Diploma in AI and Cloud Computing", school: "UIT University", period: "2019 – 2020" },
  { title: "Diploma in Advanced Web Development", school: "Computer Collegiate", period: "2016 – 2017" },
  { title: "Intermediate, Pre-Engineering", school: "City College", period: "2014 – 2016" },
  { title: "Matric", school: "Ali Ali School, Sharifabad", period: "2013" },
];

export const certificates = [
  { title: "Back End Development and APIs", by: "freeCodeCamp", url: "https://www.freecodecamp.org/certification/isfhan/back-end-development-and-apis" },
  { title: "Responsive Web Design", by: "freeCodeCamp", url: "https://www.freecodecamp.org/certification/isfhan/responsive-web-design" },
  { title: "Advanced Node.js", by: "codedamn", url: "https://codedamn.com/certificate/verify/a4d85b6c792e80ba979a88527911ca71eb88473f" },
  { title: "Internet Fundamentals", by: "codedamn", url: "https://codedamn.com/certificate/verify/b8be266e289d2659511369640aa385954280c342" },
  { title: "MongoDB Node.js Developer Path", by: "MongoDB", url: "https://learn.mongodb.com/c/xwdIcLBfQMm0yOXOSIQhXg" },
  { title: "Node.js E-Commerce Web API", by: "Udemy", url: "https://www.udemy.com/certificate/UC-b8064000-0225-4f4f-bf6c-4bde61a14bdc/" },
  { title: "PHP, Advanced Features", by: "Udemy", url: "https://www.udemy.com/certificate/UC-bea53e2d-7718-4aeb-8881-7cc3bc4e44fc/" },
  { title: "PHP", by: "Great Learning", url: "https://olympus1.mygreatlearning.com/course_certificate/QWKBPXTC" },
  { title: "Docker, Intermediate", by: "Great Learning", url: "https://olympus1.mygreatlearning.com/course_certificate/XWLNIRWF" },
  { title: "Python for Data Science", by: "IBM", url: "https://www.credly.com/badges/1722d44d-3d8f-474a-a062-fd66d45a27c9/linked_in_profile" },
  { title: "MySQL Command Line", by: "Cognitive Class", url: "https://courses.cognitiveclass.ai/certificates/f4f752f200434d90b4cc79f4ff9cd879" },
  { title: "Web Development Fundamentals", by: "Sololearn", url: "https://www.sololearn.com/Certificate/CT-UARFCW4T/pdf" },
];

/** Shown as "installed packages" in the Skills app and the terminal. */
export const skills: { group: string; note: string; items: string[] }[] = [
  {
    group: "runtime",
    note: "Languages and runtimes",
    items: ["TypeScript", "JavaScript", "Bun", "Node.js", "PHP", "Python"],
  },
  {
    group: "backend",
    note: "Servers, APIs and frameworks",
    items: ["BurgerAPI", "Express", "Laravel", "Shopware", "Flask", "REST", "OpenAPI"],
  },
  {
    group: "frontend",
    note: "Interfaces",
    items: ["Next.js", "React", "Vue", "Tailwind CSS", "HTML", "CSS", "jQuery", "Bootstrap"],
  },
  {
    group: "data",
    note: "Databases",
    items: ["PostgreSQL", "MySQL", "MongoDB", "Supabase"],
  },
  {
    group: "ops",
    note: "Infrastructure and tooling",
    items: ["AWS", "AWS Lambda", "Docker", "Linux", "Vercel", "Git"],
  },
  {
    group: "ml",
    note: "Machine learning",
    items: ["NumPy", "Pandas", "TensorFlow", "Keras", "scikit-learn", "Matplotlib", "OpenCV"],
  },
];

/**
 * The Projects app. Repos and npm packages load live from GitHub and npm;
 * these settings pick what goes first and tidy up the descriptions.
 * Run `bun run update:projects` to refresh the saved copy in data/projects.json.
 */
export const projectsConfig = {
  npmMaintainer: "isfhan",
  /** shown first, in this order */
  featured: [
    "burger-api",
    "burger-api-website",
    "secure-file-transfer-client",
    "isfhan-portfolio",
    "modern-web-app-development-with-llm-assistance",
    "age-gender-detection",
  ],
  /** never listed */
  hidden: ["Isfhan"],
  /** how many repos to show in total */
  limit: 24,
  /** nicer one-liners than the GitHub descriptions */
  notes: {
    "burger-api": "A fast, file-based API framework for Bun, with TypeScript and JavaScript. Pakistan’s first Bun.js framework.",
    "burger-api-website": "The docs and website at burger-api.com.",
    "secure-file-transfer-client": "One client for FTP, FTPS and SFTP transfers, published on npm.",
    "isfhan-portfolio": "IsfhanOS, the site you are on: a desktop in the browser built with Next.js and React.",
    "modern-web-app-development-with-llm-assistance": "Course material for building modern web apps with help from LLMs.",
    "age-gender-detection": "Face, age and gender detection with OpenCV and a Caffe model.",
  } as Record<string, string>,
};

export const burgerApi = {
  name: "BurgerAPI",
  tagline: "A fast, file-based API framework for Bun, with TypeScript and JavaScript",
  site: "https://burger-api.com",
  github: "https://github.com/isfhan/burger-api",
  npm: "https://www.npmjs.com/package/burger-api",
  create: "bunx @burger-api/cli create my-api",
  origin:
    "Years of Laravel, Express and everything between showed me what felt simple and what felt heavy. When Bun arrived, the question wasn’t whether to build a framework. It was what one would look like if it kept only the good parts.",
  features: [
    { title: "File-based routing", body: "Folders become URLs, with [param] and [...] wildcard routes." },
    { title: "Six lifecycle hooks", body: "onRequest, transform, beforeRoute, afterRoute, mapResponse and onError, global or per route." },
    { title: "Validation you already know", body: "Zod, Valibot or ArkType for body, query, params, headers and cookies, fully typed." },
    { title: "OpenAPI 3.1 out of the box", body: "Docs generated from your routes, with Swagger UI, Scalar or Redoc at /docs." },
    { title: "Plugins and providers", body: "Add features in plugins.ts and share services in providers.ts." },
    { title: "Runs everywhere", body: "Bun, Node, Cloudflare Workers, Deno and Vercel. Every route compiles to a native Bun route." },
  ],
  releases: [
    { when: "Feb 2025", what: "Launch", detail: "Bun-native server, file routing, Zod validation and Swagger docs." },
    { when: "Apr 2025", what: "v0.2", detail: "Faster core, better middleware handling and OpenAPI output." },
    { when: "Nov 2025", what: "v0.7", detail: "A new CLI, a Bun workspace monorepo and major speedups." },
    { when: "v0.9", what: "Ecosystem", detail: "burger-api add cors logger rate-limiter, plus one-line installers." },
    { when: "1.0 beta", what: "Rewritten from the ground up", detail: "New core, hook lifecycle, plugins and Standard Schema validation." },
  ],
  routeExample: `// src/api/users/[id]/route.ts  →  GET /api/users/:id
import type { BurgerContext } from 'burger-api';

export async function GET(ctx: BurgerContext) {
  return Response.json({ id: ctx.params.id });
}`,
};
