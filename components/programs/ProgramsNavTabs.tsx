"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Calendar, Radio, CheckCircle2 } from "lucide-react";

export default function ProgramsNavTabs() {
  const pathname = usePathname();

  const tabs = [
    {
      label: "All Events",
      href: "/programs",
      icon: Calendar,
      active: pathname === "/programs",
    },
    {
      label: "Live & Ongoing",
      href: "/programs/ongoing",
      icon: Radio,
      active: pathname === "/programs/ongoing",
      isLive: true,
    },
    {
      label: "Conducted / Past",
      href: "/programs/past",
      icon: CheckCircle2,
      active: pathname === "/programs/past",
    },
  ];

  return (
    <div className="flex items-center justify-center py-2 select-none overflow-x-auto">
      <div className="inline-flex items-center p-1.5 rounded-full bg-white border border-slate-200 shadow-2xs gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`relative flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                tab.active ? "text-white" : "text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              {tab.active && (
                <motion.span
                  layoutId="programs-nav-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#0f172a]"
                />
              )}
              <Icon
                className={`relative z-10 w-3.5 h-3.5 ${
                  tab.active ? "text-white" : "text-[#64748b]"
                }`}
              />
              <span className="relative z-10">{tab.label}</span>
              {tab.isLive && (
                <span className="relative z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EA4335] text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  LIVE
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
