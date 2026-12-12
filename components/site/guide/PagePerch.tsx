"use client";

import { usePathname } from "next/navigation";
import { findStop } from "./guideContent";
import Perch from "./Perch";

/** The perch at the top of a page, where the guide acts out what that page is about. */
export default function PagePerch() {
  const stop = findStop(usePathname() ?? "/");
  return <Perch mood={stop?.mood} greeting={stop?.greeting} lines={stop?.lines} className="w-full" />;
}
