"use client";

import { useEffect, useState } from "react";
import { person } from "./data";

const fmt = (d: Date) =>
  new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: person.timezone }).format(d);

/** Time in Karachi. Empty on the server so the markup matches during hydration. */
export function useKarachiTime() {
  const [t, setT] = useState("");
  useEffect(() => {
    const tick = () => setT(fmt(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  return t;
}
