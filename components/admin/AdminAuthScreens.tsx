"use client";

import type { ReactNode } from "react";
import { RiArrowLeftLine, RiLockLine, RiShieldKeyholeLine, RiShieldCheckLine } from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { LinkButton } from "@/components/base/buttons/link-button";
import LoadingSpinner from "@/components/LoadingSpinner";
import GDGLogoMark from "@/components/ui/GDGLogoMark";
import Mascot, { type MascotMood } from "@/components/site/mascot/Mascot";
import SkyClouds from "@/components/site/play/SkyClouds";
import type { IconComponent } from "@/components/admin/mail-studio/ui";
import { cx } from "@/utils/cx";

interface ShellProps {
  mood: MascotMood;
  lines: string[];
  children: ReactNode;
}

function Shell({ mood, lines, children }: ShellProps) {
  return (
    <main className="admin-canvas relative isolate flex min-h-screen select-none flex-col items-center justify-center overflow-hidden p-4">
      <SkyClouds />
      {/* It stands on the card. */}
      <Mascot mood={mood} lines={lines} className="relative z-10 -mb-3 w-[210px] sm:w-[250px]" />
      <div className="admin-surface w-full max-w-md text-center">
        <div className="flex items-center justify-center gap-2 border-b border-site-line px-6 py-4 dark:border-white/10">
          <GDGLogoMark width={38} height={22} />
          <span className="text-[15px] tracking-tight text-text-primary">
            <span className="font-bold">GDG</span>
            <span className="font-medium">AJCE</span>
          </span>
        </div>
        <div className="p-8 sm:p-10">{children}</div>
      </div>
    </main>
  );
}

function Badge({ icon: Icon, tone }: { icon: IconComponent; tone: "info" | "danger" }) {
  return (
    <span
      className={cx(
        "mx-auto flex size-14 items-center justify-center rounded-site-media",
        tone === "info" ? "bg-status-blue-background text-status-blue-text" : "bg-notification-error-background text-notification-error-foreground",
      )}
    >
      <Icon className="size-6" aria-hidden />
    </span>
  );
}

export function AdminLoadingScreen() {
  return (
    <main className="admin-canvas flex min-h-screen select-none items-center justify-center p-4">
      <div className="admin-surface flex w-full max-w-sm flex-col items-center gap-3 p-10 text-center">
        <LoadingSpinner text="Opening the admin panel..." size="lg" variant="cluster" />
        <p className="text-caption-1-regular text-text-secondary">Verifying organizer session…</p>
      </div>
    </main>
  );
}

export function AdminSignInScreen({ onSignIn }: { onSignIn: () => void }) {
  return (
    <Shell mood="wave" lines={["Organizers only, sorry.", "Got your badge?"]}>
      <div className="space-y-6">
        <Badge icon={RiLockLine} tone="info" />
        <div className="space-y-2">
          <p className="site-kicker text-text-tertiary">Organizer access</p>
          <h2 className="site-title text-[32px] font-semibold leading-[1.1]">Chapter admin<span className="text-g-blue">.</span></h2>
          <p className="text-body-regular text-text-secondary">
            Sign in with your authorized Google account to manage events, the executive roster, student applications and chapter telemetry.
          </p>
        </div>
        <Button variant="primary" className="h-11 w-full" leadingIcon={RiShieldCheckLine} onClick={onSignIn}>
          Sign in with Google
        </Button>
        <LinkButton href="/" variant="secondary" size="small" leadingIcon={RiArrowLeftLine}>
          Return to public website
        </LinkButton>
      </div>
    </Shell>
  );
}

export function AdminRestrictedScreen({ email }: { email?: string | null }) {
  return (
    <Shell mood="shy" lines={["It's not you, it's the rules.", "Ask the Chapter Lead."]}>
      <div className="space-y-6">
        <Badge icon={RiShieldKeyholeLine} tone="danger" />
        <div className="space-y-2">
          <p className="site-kicker text-g-red">Access denied</p>
          <h2 className="site-title text-[32px] font-semibold leading-[1.1]">Restricted area<span className="text-g-red">.</span></h2>
          <p className="text-body-regular text-text-secondary">
            You are signed in as <span className="text-body-semibold text-text-primary">{email}</span>, but this account does not have organizer privileges.
          </p>
        </div>
        <p className="rounded-site-media border border-site-line bg-background-secondary-default px-4 py-3 text-caption-1-regular text-text-secondary dark:border-white/10">
          Ask the Chapter Lead or faculty advisor for access to manage events and chapter assets.
        </p>
        <ButtonLink href="/" variant="primary" className="h-11 w-full" leadingIcon={RiArrowLeftLine}>
          Return to homepage
        </ButtonLink>
      </div>
    </Shell>
  );
}
