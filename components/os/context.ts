"use client";

import { createContext, useContext } from "react";
import type { AppId } from "@/lib/apps";

export type OSApi = {
  open: (id: AppId) => void;
  close: (id: AppId) => void;
  /** open the terminal and run a command in it */
  run: (command: string) => void;
  restart: () => void;
  /** a command waiting for the terminal to pick up */
  pending: { command: string; nonce: number } | null;
  consumePending: () => void;
};

export const OSContext = createContext<OSApi | null>(null);

export function useOS() {
  const ctx = useContext(OSContext);
  if (!ctx) throw new Error("useOS must be used inside <OS>");
  return ctx;
}
