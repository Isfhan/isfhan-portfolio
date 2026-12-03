import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { SITE_URL, activeSocials, burgerApi, person } from "@/lib/data";

const title = `${person.name} | ${person.title} and creator of BurgerAPI`;
const description = `${person.name} is a ${person.title.toLowerCase()} from ${person.location} and the creator of BurgerAPI, Pakistan’s first Bun.js framework. Explore his work on IsfhanOS, an interactive desktop in your browser.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${person.name}` },
  description,
  applicationName: "IsfhanOS",
  authors: [{ name: person.name, url: SITE_URL }],
  creator: person.name,
  keywords: [person.name, "Isfhan", "BurgerAPI", "burger-api", "Bun.js framework", "Pakistan’s first Bun.js framework", "Full Stack Developer Karachi", "Backend Developer Pakistan", "TypeScript", "Node.js", "Laravel", "Next.js"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    locale: "en_US",
    url: SITE_URL,
    siteName: `${person.name}`,
    title,
    description,
    firstName: "Isfhan",
    lastName: "Ahmed",
    images: [{ url: person.ogImage, width: 1024, height: 747, alt: `${person.name} in a BurgerAPI t-shirt at his desk` }],
  },
  twitter: { card: "summary_large_image", title, description, images: [person.ogImage] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0D3B2B",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: person.name,
      url: SITE_URL,
      image: `${SITE_URL}${person.portrait}`,
      jobTitle: person.title,
      description: `${person.tagline}.`,
      email: `mailto:${person.email}`,
      address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
      knowsAbout: ["Bun", "TypeScript", "Node.js", "API design", "PHP", "Laravel", "Python", "Machine learning"],
      sameAs: activeSocials.map((s) => s.url).concat(burgerApi.github),
    },
    {
      "@type": "SoftwareSourceCode",
      name: "BurgerAPI",
      description: burgerApi.tagline,
      url: burgerApi.site,
      codeRepository: burgerApi.github,
      programmingLanguage: "TypeScript",
      runtimePlatform: "Bun",
      license: "https://opensource.org/licenses/MIT",
      author: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "WebSite",
      name: `${person.name}`,
      alternateName: "IsfhanOS",
      url: SITE_URL,
      author: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

// Runs before first paint: show the boot screen on the first visit of a session.
const bootScript = `try{if(!sessionStorage.getItem('isfhanos-booted'))document.documentElement.classList.add('booting')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
