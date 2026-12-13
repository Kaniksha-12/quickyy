"use client";

import type { ReactNode } from "react";

/**
 * Remounts on every navigation, so each page settles in instead of snapping.
 * The motion itself is in globals.css and is off when the device asks for less.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-in">{children}</div>;
}
