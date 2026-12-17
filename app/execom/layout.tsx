import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Join the Execom",
  description: "Apply to join the GDG AJCE executive committee.",
};

export default function ExecomLayout({ children }: { children: ReactNode }) {
  return children;
}
