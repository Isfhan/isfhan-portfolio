import type { AppId } from "@/lib/apps";

const C = {
  green: "#0D3B2B",
  mustard: "#E0A21F",
  ketchup: "#C9442E",
  lettuce: "#4FA35F",
  cream: "#F7F1E6",
  bun: "#EBC37A",
  char: "#1C1915",
};

export function AppIcon({ id, size = 56 }: { id: AppId; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 64 64", "aria-hidden": true as const };
  switch (id) {
    case "about":
      return (
        <svg {...common}>
          <rect width="64" height="64" rx="15" fill={C.mustard} />
          <rect x="12" y="16" width="40" height="32" rx="5" fill={C.cream} />
          <circle cx="25" cy="29" r="5.5" fill={C.green} />
          <path d="M16.5 42c1.5-5 5-7.5 8.5-7.5s7 2.5 8.5 7.5" fill={C.green} />
          <path d="M36 27h11M36 33h9M36 39h7" stroke={C.green} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case "experience":
      return (
        <svg {...common}>
          <rect width="64" height="64" rx="15" fill={C.cream} />
          <rect x="11" y="22" width="42" height="28" rx="5" fill={C.green} />
          <path d="M24 22v-4a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v4" stroke={C.green} strokeWidth="3.2" fill="none" />
          <path d="M11 33h42" stroke={C.mustard} strokeWidth="2.6" />
          <rect x="28.5" y="30" width="7" height="6" rx="1.5" fill={C.mustard} />
        </svg>
      );
    case "burger-api":
      return (
        <svg {...common}>
          <rect width="64" height="64" rx="15" fill={C.green} />
          <image href="/burgerapi-logo.png" x="7" y="7" width="50" height="50" />
        </svg>
      );
    case "projects":
      return (
        <svg {...common}>
          <rect width="64" height="64" rx="15" fill={C.bun} />
          <path d="M10 20a4 4 0 0 1 4-4h11l5 5h20a4 4 0 0 1 4 4v3H10z" fill={C.mustard} />
          <rect x="10" y="24" width="44" height="26" rx="4" fill={C.green} />
          <path d="M27 31l-5 6 5 6M37 31l5 6-5 6" stroke={C.cream} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "terminal":
      return (
        <svg {...common}>
          <rect width="64" height="64" rx="15" fill={C.char} />
          <rect x="1" y="1" width="62" height="62" rx="14" fill="none" stroke="#3A342C" strokeWidth="2" />
          <path d="M16 24l9 8-9 8" stroke={C.mustard} strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M30 42h17" stroke={C.cream} strokeWidth="3.6" strokeLinecap="round" />
        </svg>
      );
    case "skills":
      return (
        <svg {...common}>
          <rect width="64" height="64" rx="15" fill={C.lettuce} />
          <path d="M32 12l17 9.5v19L32 50l-17-9.5v-19z" fill={C.cream} />
          <path d="M15 21.5L32 31l17-9.5M32 31v19" stroke={C.green} strokeWidth="2.6" fill="none" strokeLinejoin="round" />
          <path d="M23.5 16.8l17 9.5" stroke={C.mustard} strokeWidth="3" />
        </svg>
      );
    case "education":
      return (
        <svg {...common}>
          <rect width="64" height="64" rx="15" fill={C.ketchup} />
          <path d="M8 26l24-11 24 11-24 11z" fill={C.cream} />
          <path d="M18 31v10c0 3 6.5 6 14 6s14-3 14-6V31l-14 6.5z" fill={C.cream} opacity=".85" />
          <path d="M52 27.5v13" stroke={C.mustard} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="52" cy="42" r="2.6" fill={C.mustard} />
        </svg>
      );
    case "contact":
      return (
        <svg {...common}>
          <rect width="64" height="64" rx="15" fill={C.cream} />
          <rect x="10" y="17" width="44" height="31" rx="5" fill="#fff" stroke={C.green} strokeWidth="2.6" />
          <path d="M11 20l21 15 21-15" stroke={C.ketchup} strokeWidth="3.2" fill="none" strokeLinejoin="round" />
        </svg>
      );
    case "resume":
      return (
        <svg {...common}>
          <rect width="64" height="64" rx="15" fill="#E9E3D6" />
          <path d="M18 9h21l9 9v37H18z" fill="#fff" stroke="#BDB3A2" strokeWidth="1.6" />
          <path d="M39 9v9h9" fill="none" stroke="#BDB3A2" strokeWidth="1.6" />
          <path d="M23 24h15M23 30h20M23 36h18" stroke="#9A907F" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="12" y="41" width="24" height="12" rx="3" fill={C.ketchup} />
          <text x="24" y="50" textAnchor="middle" fontSize="8.4" fontWeight="700" fill="#fff" fontFamily="system-ui, sans-serif">PDF</text>
        </svg>
      );
  }
}

/** The IsfhanOS logo: Isfhan's avatar, cropped round. */
export function OSLogo({ size = 18, className }: { size?: number; className?: string }) {
  return <img src="/os-logo.png" width={size} height={size} alt="" aria-hidden="true" className={"os-logo" + (className ? " " + className : "")} />;
}

/** The official BurgerAPI mascot logo. */
export function BurgerMark({ size = 18 }: { size?: number }) {
  return <img src="/burgerapi-logo.png" width={size} height={size} alt="" aria-hidden="true" style={{ display: "block", objectFit: "contain" }} />;
}

export const Glyph = {
  close: <svg viewBox="0 0 12 12" width="8" height="8" aria-hidden="true"><path d="M3 3l6 6M9 3L3 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>,
  min: <svg viewBox="0 0 12 12" width="8" height="8" aria-hidden="true"><path d="M2.5 6h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>,
  max: <svg viewBox="0 0 12 12" width="8" height="8" aria-hidden="true"><path d="M3.5 8.5l5-5M5 3.5h3.5V7" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  back: <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  external: <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  copy: <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="2" fill="none" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" stroke="currentColor" strokeWidth="2" fill="none" /></svg>,
};
