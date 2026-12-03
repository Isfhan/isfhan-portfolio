# Isfhan Ahmed · Portfolio v1 (Neo Brutalism)

> **This is the archived v1 of the portfolio.** The current site (v2, "IsfhanOS") lives on the [`main`](../../tree/main) branch. This branch is kept as a snapshot and is not actively developed.

The first version of the portfolio for **Isfhan Ahmed**, full stack developer and creator of [BurgerAPI](https://burger-api.com). It has a Neo Brutalism look (thick black borders, hard drop shadows, bright flat colours) with light Three.js and mouse effects on top.

![Home page](docs/screenshots/home.png)

## Screenshots

| About | Contact |
| --- | --- |
| ![About page with GitHub stats terminal](docs/screenshots/about.png) | ![Contact page](docs/screenshots/contact.png) |

| Work experience | Skills |
| --- | --- |
| ![Work experience section](docs/screenshots/work.png) | ![Skills section](docs/screenshots/skills.png) |

| Certifications | Mobile (home) | Mobile (about) |
| --- | --- | --- |
| ![Certifications section](docs/screenshots/certifications.png) | <img src="docs/screenshots/mobile-home.png" width="260" alt="Home page on mobile"> | <img src="docs/screenshots/mobile-about.png" width="260" alt="About page on mobile"> |

## Features

- **Three pages**: Home (hero, work, education, skills, certifications), About (bio plus a terminal-style GitHub stats panel) and Contact.
- **Live GitHub stats** from `/api/github-stats`: followers, repos, stars, forks and top languages. It falls back to zeros if the GitHub API fails.
- **Contact form** with client-side validation that posts directly to [FormSubmit.co](https://formsubmit.co), so there is no backend or API key.
- **Background effects**: gradient overlay, 3D perspective grid, custom cursor with a particle trail, and a Three.js orb in the hero.
- **SEO**: Open Graph, Twitter card and keywords, all generated from `lib/data.ts`.
- **One content file**: every piece of text, link and image path lives in `lib/data.ts`.

## Tech stack

| | |
| --- | --- |
| Framework | Next.js 13.4 (App Router), React 18, TypeScript |
| Runtime | Bun 1.x |
| Styling | Tailwind CSS 3, `tailwindcss-animate`, `animate.css` |
| 3D | `three`, `@react-three/fiber`, `@react-three/drei` |
| Icons | `lucide-react` |
| Hosting | Vercel |

## Run it locally

```bash
git checkout v1
bun install
bun run dev          # http://localhost:3000
```

If the dev server runs out of memory, a production build is lighter:

```bash
bun run build
bun run start
```

## Edit the content

Everything the site shows comes from **`lib/data.ts`**:

| Key | Used for |
| --- | --- |
| `personal` | Name, greeting, photo, email (also the contact form recipient), resume path |
| `hero` | Typewriter roles, description, languages |
| `work`, `education`, `certifications` | Section cards. `bgColor` picks a brutal colour (`bg-brutal-yellow`, `-purple`, `-cyan`, `-pink`, `-green`) |
| `skills` | `professional`, `webDevelopment` and `ai` tag lists |
| `social` | Footer and contact page links |
| `githubUsername` | Source of the GitHub stats |

Images and the resume PDF go in `public/`.

## Project structure

```
app/
  layout.tsx                 Root layout, SEO metadata, background layers
  page.tsx                   Home: Hero, Work, Education, Skills, Certifications
  about/page.tsx             About page and GitHub stats terminal
  contact/page.tsx           Contact form (FormSubmit.co)
  api/github-stats/route.ts  GitHub API proxy, cached for 1 hour
components/
  Hero, Work, Education, Skills, Certifications, Navbar, Footer, TypewriterText
  GradientOverlay, PerspectiveGrid, MouseFollower, HeroOrb3D   background and 3D effects
  Card3D, Skills3D, ParticleBackground                         experimental, not currently mounted
lib/data.ts                  All site content
tailwind.config.js           Brutal colour palette
vercel.json                  Daily cron hitting /api/github-stats
```

## Colour palette

| Name | Hex |
| --- | --- |
| Yellow | `#F4D738` |
| Purple | `#A78BFA` |
| Cyan | `#67E8F9` |
| Pink | `#F472B6` |
| Green | `#4ADE80` |

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical and Open Graph URL. Defaults to `https://isfhan-ahmed.vercel.app` |

## License

MIT
