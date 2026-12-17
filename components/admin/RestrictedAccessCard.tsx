"use client";

import React from "react";
import { ShieldAlert, Lock, ArrowRight, ArrowLeft, Sparkles, Lightbulb } from "lucide-react";
import { AdminTab } from "./AdminSidebar";
import { Button } from "@/components/base/buttons/button";

interface RestrictedAccessCardProps {
  tab: AdminTab;
  onNavigateTab: (tab: AdminTab) => void;
}

const RESTRICTED_TAB_DETAILS: Record<
  string,
  { name: string; requiredRole: string; description: string; coreAlternative: string; alternativeTab: AdminTab }
> = {
  users: {
    name: "Members & Permissions",
    requiredRole: "Super Administrator",
    description:
      "Modifying user permissions and assigning administrative roles is restricted to Chapter Leads and Faculty Advisors.",
    coreAlternative: "As a Core Lead, you can manage chapter workshops and review incoming student applications.",
    alternativeTab: "applications",
  },
  funds: {
    name: "Chapter Treasury",
    requiredRole: "Super Administrator",
    description:
      "Viewing financial balances and recording sponsor fund disbursements requires Super Administrator access.",
    coreAlternative: "To request event logistics funding, submit a proposal during chapter executive meetings.",
    alternativeTab: "events",
  },
  audit: {
    name: "Security Audit Trail",
    requiredRole: "Super Administrator",
    description:
      "Administrative audit logs and system history are restricted to Super Administrators.",
    coreAlternative: "Review chapter event history and attendee numbers from the dashboard.",
    alternativeTab: "overview",
  },
};

export default function RestrictedAccessCard({
  tab,
  onNavigateTab,
}: RestrictedAccessCardProps) {
  const details = RESTRICTED_TAB_DETAILS[tab] || {
    name: "Governance",
    requiredRole: "Super Administrator",
    description: "This section requires Super Administrator privileges.",
    coreAlternative: "Return to chapter operations to manage events and candidate reviews.",
    alternativeTab: "overview",
  };

  return (
    <div className="admin-surface p-8 sm:p-12 space-y-6 select-none max-w-2xl mx-auto my-6 text-center text-text-primary">
      {/* Icon Badge */}
      <div className="relative w-16 h-16 bg-tag-red border border-g-red/30 flex items-center justify-center mx-auto">
        <ShieldAlert className="w-8 h-8 text-g-red" />
        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-text-primary text-background-primary-default flex items-center justify-center">
          <Lock className="w-3 h-3 text-g-yellow" />
        </div>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <p className="site-kicker text-g-red">Restricted</p>
        <h2 className="site-title text-[26px] leading-[1.1] sm:text-[32px]">
          {details.name} Access Restricted
        </h2>
        <p className="text-sm text-text-secondary max-w-lg mx-auto leading-relaxed">
          {details.description}
        </p>
      </div>

      {/* Role Comparison Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 overflow-hidden rounded-xl text-left border border-site-line dark:border-white/10 sm:divide-x divide-y sm:divide-y-0 divide-site-line dark:divide-white/10">
        <div className="space-y-1 p-4 bg-background-secondary-default">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-g-green" />
            <span className="text-xs font-bold text-text-primary">Your Role: Core Member</span>
          </div>
          <p className="text-[11px] text-text-secondary leading-normal">
            Access to Events, Execom Directory, and Applications Pipeline.
          </p>
        </div>

        <div className="space-y-1 p-4 bg-background-secondary-default">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-g-red" />
            <span className="text-xs font-bold text-text-primary">Required: Super Admin</span>
          </div>
          <p className="text-[11px] text-text-secondary leading-normal">
            User permission delegation, Treasury ledger, and audit trail.
          </p>
        </div>
      </div>

      {/* Alternative suggestion */}
      <p className="inline-flex items-center justify-center gap-1.5 text-xs text-text-secondary">
        <Lightbulb className="size-3.5 shrink-0 text-play-yellow" aria-hidden />
        <span className="font-semibold text-text-primary">{details.coreAlternative}</span>
      </p>

      {/* Navigation Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Button type="button" variant="secondary" size="medium" leadingIcon={ArrowLeft} className="w-full sm:w-auto" onClick={() => onNavigateTab("overview")}>
Return to Chapter Overview
</Button>

        <Button type="button" variant="primary" size="medium" className="w-full sm:w-auto" onClick={() => onNavigateTab(details.alternativeTab)}>
Open {details.alternativeTab === "events" ? "Events & Workshops" : details.alternativeTab === "applications" ? "Applications" : "Dashboard"}
</Button>
      </div>

      {/* Testing mode prompt */}
      <div className="pt-4 border-t border-site-line dark:border-white/10 text-[11px] font-mono text-text-secondary flex items-center justify-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-g-blue" />
        <span>Testing mode: Switch to <b>Chapter Admin</b> via the bottom-left dock to view this tab.</span>
      </div>
    </div>
  );
}
