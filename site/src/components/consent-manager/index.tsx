"use client";

import { type ReactNode } from "react";

import "@c15t/nextjs/styles.css";

import { ConsentManagerClient } from "./provider";

export function ConsentManager({ children }: { children: ReactNode }) {
  return <ConsentManagerClient>{children}</ConsentManagerClient>;
}
