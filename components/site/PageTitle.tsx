import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Tone = "blue" | "red" | "yellow" | "green";

const STOP_COLOR: Record<Tone, string> = {
  blue: "text-g-blue",
  red: "text-g-red",
  yellow: "text-g-yellow",
  green: "text-g-green",
};

interface PageTitleProps {
  /** Text is set line by line, and its full stop takes the page's colour, like the headline on the home page. */
  children: ReactNode;
  tone?: Tone;
  className?: string;
}

/** The heading at the top of a page. */
export default function PageTitle({ children, tone = "blue", className }: PageTitleProps) {
  const hasStop = typeof children === "string" && children.endsWith(".");
  return (
    <h1 data-rise className={cn("site-title whitespace-pre-line font-semibold", className, "leading-[1.02]")}>
      {hasStop ? children.slice(0, -1) : children}
      {hasStop && <span className={STOP_COLOR[tone]}>.</span>}
    </h1>
  );
}
