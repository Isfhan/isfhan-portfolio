# IsfhanOS

The portfolio of **Isfhan Ahmed**, creator of [BurgerAPI](https://burger-api.com), built as a small operating system in the browser. The site boots up and opens to a desktop with draggable windows, a dock, and a working terminal.

Next.js 15 (App Router), React 19 and TypeScript, with no UI libraries.

![IsfhanOS desktop](docs/screenshots/desktop.png)

Try it from your own terminal too:

```bash
curl -L isfhan-portfolio.vercel.app
```

(`-L` follows Vercel’s redirect from http to https. `curl https://isfhan-portfolio.vercel.app` works too.)

> **Looking for the old site?** The previous Neo Brutalism portfolio (v1, Next.js 13 + Tailwind) is kept on the [`v1`](../../tree/v1) branch.

## Screenshots

| Projects (live from GitHub and npm) | Spotlight search (⌘K / Ctrl+K) |
| --- | --- |
| ![Projects app](docs/screenshots/projects.png) | ![Spotlight search](docs/screenshots/spotlight.png) |

| Boot screen | Terminal (`neofetch`, `ls`) |
| --- | --- |
| ![Boot screen](docs/screenshots/boot.png) | ![Terminal app](docs/screenshots/terminal.png) |

| Terminal (`npm`) | Share image for `/burger-api` |
| --- | --- |
| ![The npm command in the terminal](docs/screenshots/terminal-npm.png) | ![Generated share image](docs/screenshots/share-burger-api.png) |

| `curl -L isfhan-portfolio.vercel.app` | Burger Snake (`snake`) |
| --- | --- |
| ![Profile card from curl](docs/screenshots/terminal-curl.png) | ![Burger Snake in the terminal](docs/screenshots/terminal-snake.png) |

| `matrix` | `cowsay` and `fortune` |
| --- | --- |
| ![Matrix rain in the terminal](docs/screenshots/terminal-matrix.png) | ![cowsay and fortune](docs/screenshots/terminal-cowsay.png) |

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

| Mobile home | Mobile app | Mobile projects | Mobile BurgerAPI |
| --- | --- | --- | --- |
| <img src="docs/screenshots/mobile-home.png" width="200" alt="Mobile home screen"> | <img src="docs/screenshots/mobile-about.png" width="200" alt="About app on mobile"> | <img src="docs/screenshots/mobile-projects.png" width="200" alt="Projects app on mobile"> | <img src="docs/screenshots/mobile-burger-api.png" width="200" alt="BurgerAPI app with live numbers on mobile"> |

## Features

- **Boot screen** on the first visit of each session. Press any key to skip it.
- **Desktop with a window manager**: draggable and resizable windows, a dock, desktop icons, a menu bar with a live Karachi clock, and sticky notes.
- **Nine apps**: About, Experience, BurgerAPI, Projects, Terminal, Skills, Education, Contact and Résumé.
- **Projects**: a Finder-style browser of GitHub repos and npm packages, filtered by language, with stars and monthly downloads. It is live from GitHub and npm (cached for an hour) and falls back to `data/projects.json`.
- **Spotlight search**: press **⌘K** (Ctrl+K on Windows and Linux), or the search icon in the menu bar, to find any app, repo, package, job, skill, certificate or terminal command. Results open the right app at the right item.
- **Live BurgerAPI numbers**: the BurgerAPI app shows GitHub stars, the latest version and npm downloads across `burger-api` and every `@burger-api/*` package, with a 30-day sparkline you can hover. The “Now shipping” note on the desktop and the `burgerapi` command show them too.
- **Terminal toys**: `snake` (eat the burgers; arrow keys, WASD or swipe, with a D-pad on phones), `matrix`, `cowsay`, `fortune`, and Tab completion that fills in what matches share, like bash.
- **`curl -L isfhan-portfolio.vercel.app`**: command-line clients (curl, wget, HTTPie) asking for the home page get a coloured text profile card instead of HTML. Add `/api/card?plain` for no colours. The browser terminal prints the same card.
- **Share images**: every app has its own 1200×630 Open Graph image (`/og/home`, `/og/burger-api`…), drawn at build time, so links look good on LinkedIn, X and WhatsApp.
- **IsfhanOS logo**: a round avatar on the boot screen, in the menu bar and as the favicon.
- **A working terminal** with `help`, `neofetch`, `ls`, `cd`, `cat`, `bunx @burger-api/cli create`, `sudo hire isfhan` and more, plus `projects`, `npm`, `ls projects` and `open projects <repo>`, all backed by a small virtual filesystem.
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
2. Optional: in **Project → Settings → Environment Variables**, set
   - `NEXT_PUBLIC_SITE_URL` if you add a custom domain. It defaults to `https://isfhan-portfolio.vercel.app` and is used for canonical links, share images, the sitemap and Google’s Person data.
   - `GITHUB_TOKEN` (a fine-grained token with no extra permissions) to lift GitHub’s limit of 60 unauthenticated requests an hour.
3. Redeploy.

## Edit the content

Everything the site says lives in **`lib/data.ts`**: bio, jobs, education, certificates, skills, BurgerAPI details and social links. The desktop apps, the terminal commands, the SEO data and the sitemap all read from that file.

To add your **X, Facebook or Instagram**, fill in the `url` and `handle` in the `socials` list. Empty entries are hidden everywhere.

**Projects** come from GitHub and npm. In `projectsConfig` in `lib/data.ts` you choose which repos are pinned (and in what order), hide repos, and write nicer one-line descriptions. Refresh the saved copy that the app shows first and falls back to with:

```bash
bun run update:projects
```

## How it’s put together

| Path | What it does |
| --- | --- |
| `app/[[...app]]/page.tsx` | One page per app (`/`, `/about`, `/burger-api`, `/terminal`…), each with its own title and description |
| `app/layout.tsx` | Fonts, metadata, Person and BurgerAPI structured data, the boot-screen script |
| `app/sitemap.ts`, `app/robots.ts` | Sitemap and robots.txt |
| `app/api/github-stats/route.ts` | Live GitHub numbers (falls back to `data/github-stats.json`) |
| `app/api/projects/route.ts`, `lib/projects.ts` | Repos and npm packages with download counts, cached for an hour (falls back to `data/projects.json`) |
| `app/og/[id]/route.tsx` | Share images for every app, drawn with `next/og` using the fonts in `assets/fonts` |
| `components/os/` | Window manager, boot screen, Spotlight search, icons |
| `components/apps/` | The apps: About, Experience, BurgerAPI, Projects, Terminal, Skills, Education, Contact, Résumé |
| `scripts/update-projects.ts` | Refreshes `data/projects.json` |
| `middleware.ts`, `app/api/card/route.ts`, `lib/card.ts` | The text profile card for `curl` |
| `components/apps/BurgerStats.tsx` | Live BurgerAPI numbers and the downloads sparkline |
| `components/apps/TerminalFx.tsx` | `snake` and `matrix`, which take over the terminal until you quit |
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

Commands can also run a program that takes over the terminal: print a component and wait for it to finish, like `snake` does:

```tsx
snake: {
  desc: "Eat as many burgers as you can",
  run: (_a, c) => new Promise<void>((done) => c.print(<Snake onDone={() => done()} />)),
},
```

### Adding an app

1. Add it to `APPS` in `lib/apps.ts` (it gets a URL and a sitemap entry automatically).
2. Create the component in `components/apps/`.
3. Register it in `VIEWS` in `components/os/OS.tsx` and give it an icon in `components/os/Icons.tsx`.
4. Add its headline to `copy()` in `app/og/[id]/route.tsx` so it gets a share image.

To let Spotlight or the terminal open your app at one item, call `os.open("your-app", "some-key")` and handle the key with `useTarget("your-app", (key) => …)` inside the app.

## Getting found on Google

- Every app has a real URL with server-rendered text, so search engines can read it without running the desktop.
- `app/layout.tsx` publishes a schema.org **Person** linked to your GitHub, LinkedIn, YouTube and Medium (`sameAs`), plus **SoftwareSourceCode** for BurgerAPI. This helps Google connect your name to your profiles and the framework.
- After deploying, add the site in [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.
- Share images make links look good when people post them. Check one with the [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) after deploying.
- Link to the site from your GitHub profile, LinkedIn, the BurgerAPI README and burger-api.com. Links from your own profiles are the strongest signal that the site is you.
