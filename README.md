# IsfhanOS

The portfolio of **Isfhan Ahmed**, creator of [BurgerAPI](https://burger-api.com), built as a small operating system in the browser. The site boots up and opens to a desktop with draggable windows, a dock, and a working terminal.

Next.js 15 (App Router), React 19 and TypeScript, with no UI libraries.

![IsfhanOS desktop](docs/screenshots/desktop.png)

> **Looking for the old site?** The previous Neo Brutalism portfolio (v1, Next.js 13 + Tailwind) is kept on the [`v1`](../../tree/v1) branch.

## Screenshots

| Boot screen | Terminal (`neofetch`, `ls`) |
| --- | --- |
| ![Boot screen](docs/screenshots/boot.png) | ![Terminal app](docs/screenshots/terminal.png) |

| BurgerAPI | Experience |
| --- | --- |
| ![BurgerAPI app](docs/screenshots/burger-api.png) | ![Experience app](docs/screenshots/experience.png) |

| About | Skills |
| --- | --- |
| ![About app](docs/screenshots/about.png) | ![Skills app](docs/screenshots/skills.png) |

| Education | Contact |
| --- | --- |
| ![Education app](docs/screenshots/education.png) | ![Contact app](docs/screenshots/contact.png) |

On phones the desktop turns into a home screen, and each app opens full screen:

| Mobile home | Mobile app |
| --- | --- |
| <img src="docs/screenshots/mobile-home.png" width="260" alt="Mobile home screen"> | <img src="docs/screenshots/mobile-about.png" width="260" alt="About app on mobile"> |

## Features

- **Boot screen** on the first visit of each session. Press any key to skip it.
- **Desktop with a window manager**: draggable and resizable windows, a dock, desktop icons, a menu bar with a live Karachi clock, and sticky notes.
- **Eight apps**: About, Experience, BurgerAPI, Terminal, Skills, Education, Contact and Résumé.
- **A working terminal** with `help`, `neofetch`, `ls`, `cd`, `cat`, `bunx @burger-api/cli create`, `sudo hire isfhan` and more, all backed by a small virtual filesystem.
- **A real URL per app** (`/about`, `/terminal`…), each server-rendered with its own title and description, so the content can be indexed and shared.
- **Live GitHub stats**, falling back to `data/github-stats.json`.
- **SEO**: sitemap, robots.txt, and schema.org Person and SoftwareSourceCode data.

## Versions

| Branch | Version | Stack |
| --- | --- | --- |
| `main` | **v2: IsfhanOS** (this one) | Next.js 15, React 19, plain CSS |
| [`v1`](../../tree/v1) | v1: Neo Brutalism | Next.js 13, React 18, Tailwind, Three.js |

## Run it

```bash
bun install
bun run dev      # http://localhost:3000
bun run build    # production build
```

## Deploy on Vercel

1. Push this repo. Vercel builds it as a normal Next.js app.
2. In **Project → Settings → Environment Variables**, set `NEXT_PUBLIC_SITE_URL` to your real domain, for example `https://isfhan.dev`. It is used for canonical links, the sitemap and Google’s Person data.
3. Redeploy.

## Edit the content

Everything the site says lives in **`lib/data.ts`**: bio, jobs, education, certificates, skills, BurgerAPI details and social links. The desktop apps, the terminal commands, the SEO data and the sitemap all read from that file.

To add your **X, Facebook or Instagram**, fill in the `url` and `handle` in the `socials` list. Empty entries are hidden everywhere.

## How it’s put together

| Path | What it does |
| --- | --- |
| `app/[[...app]]/page.tsx` | One page per app (`/`, `/about`, `/burger-api`, `/terminal`…), each with its own title and description |
| `app/layout.tsx` | Fonts, metadata, Person and BurgerAPI structured data, the boot-screen script |
| `app/sitemap.ts`, `app/robots.ts` | Sitemap and robots.txt |
| `app/api/github-stats/route.ts` | Live GitHub numbers (falls back to `data/github-stats.json`) |
| `components/os/` | Window manager, boot screen, icons |
| `components/apps/` | The apps: About, Experience, BurgerAPI, Terminal, Skills, Education, Contact, Résumé |
| `lib/terminal/commands.tsx` | Every terminal command and the virtual filesystem |
| `app/globals.css` | All styles and colour tokens |

### Adding a terminal command

Add an entry to `COMMANDS` in `lib/terminal/commands.tsx`:

```tsx
uses: {
  desc: "My desk setup",
  run: (_args, c) => c.print(<span>Two monitors, one cup of chai.</span>),
},
```

### Adding an app

1. Add it to `APPS` in `lib/apps.ts` (it gets a URL and a sitemap entry automatically).
2. Create the component in `components/apps/`.
3. Register it in `VIEWS` in `components/os/OS.tsx` and give it an icon in `components/os/Icons.tsx`.

## Getting found on Google

- Every app has a real URL with server-rendered text, so search engines can read it without running the desktop.
- `app/layout.tsx` publishes a schema.org **Person** linked to your GitHub, LinkedIn, YouTube and Medium (`sameAs`), plus **SoftwareSourceCode** for BurgerAPI. This helps Google connect your name to your profiles and the framework.
- After deploying, add the site in [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.
- Link to the site from your GitHub profile, LinkedIn, the BurgerAPI README and burger-api.com. Links from your own profiles are the strongest signal that the site is you.
