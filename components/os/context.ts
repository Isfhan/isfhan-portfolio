"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import type { AppId } from "@/lib/apps";

export type OSApi = {
  /** open an app; `target` asks it to show one item, e.g. a job id or "repo:burger-api" */
  open: (id: AppId, target?: string) => void;
  close: (id: AppId) => void;
  /** open the terminal and run a command in it */
  run: (command: string) => void;
  restart: () => void;
  /** open the Spotlight search */
  search: () => void;
  /** a command waiting for the terminal to pick up */
  pending: { command: string; nonce: number } | null;
  consumePending: () => void;
  /** the item the last open() asked an app to show */
  target: { app: AppId; key: string; nonce: number } | null;
};

export const OSContext = createContext<OSApi | null>(null);

export function useOS() {
  const ctx = useContext(OSContext);
  if (!ctx) throw new Error("useOS must be used inside <OS>");
  return ctx;
}

/** Calls `fn(key)` each time something opens `app` at a specific item. */
export function useTarget(app: AppId, fn: (key: string) => void) {
  const { target } = useOS();
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const mine = target?.app === app ? target : null;
  useEffect(() => {
    if (mine) fnRef.current(mine.key);
  }, [mine?.nonce]); // eslint-disable-line react-hooks/exhaustive-deps
}
