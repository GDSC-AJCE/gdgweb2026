"use client";

import type { ReactNode } from "react";
import { RiArrowLeftLine, RiLockLine, RiShieldKeyholeLine, RiShieldCheckLine } from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { LinkButton } from "@/components/base/buttons/link-button";
import LoadingSpinner from "@/components/LoadingSpinner";
import type { IconComponent } from "@/components/admin/mail-studio/ui";
import { cx } from "@/utils/cx";

function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen select-none items-center justify-center bg-background-secondary-default p-4">
      <div className="w-full max-w-md rounded-3xl border border-separator-border bg-background-primary-default p-8 text-center shadow-xl sm:p-10">
        {children}
      </div>
    </main>
  );
}

function Badge({ icon: Icon, tone }: { icon: IconComponent; tone: "info" | "danger" }) {
  return (
    <span
      className={cx(
        "mx-auto flex size-14 items-center justify-center rounded-full",
        tone === "info" ? "bg-status-blue-background text-status-blue-text" : "bg-notification-error-background text-notification-error-foreground",
      )}
    >
      <Icon className="size-6" aria-hidden />
    </span>
  );
}

export function AdminLoadingScreen() {
  return (
    <main className="flex min-h-screen select-none items-center justify-center bg-background-secondary-default p-4">
      <div className="flex w-full max-w-sm flex-col items-center gap-3 rounded-3xl border border-separator-border bg-background-primary-default p-10 text-center shadow-xl">
        <LoadingSpinner text="Connecting to Admin Deck..." size="lg" variant="cluster" />
        <p className="text-caption-1-regular text-text-secondary">Verifying organizer session…</p>
      </div>
    </main>
  );
}

export function AdminSignInScreen({ onSignIn }: { onSignIn: () => void }) {
  return (
    <Shell>
      <div className="space-y-6">
        <Badge icon={RiLockLine} tone="info" />
        <div className="space-y-2">
          <h2 className="text-title-2-semibold text-text-primary">GDG Chapter Admin</h2>
          <p className="text-body-regular text-text-secondary">
            Sign in with your authorized Google account to manage events, the executive roster, student applications and chapter telemetry.
          </p>
        </div>
        <Button variant="primary" className="h-11 w-full rounded-full" leadingIcon={RiShieldCheckLine} onClick={onSignIn}>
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
    <Shell>
      <div className="space-y-6">
        <Badge icon={RiShieldKeyholeLine} tone="danger" />
        <div className="space-y-2">
          <h2 className="text-title-2-semibold text-text-primary">Restricted area</h2>
          <p className="text-body-regular text-text-secondary">
            You are signed in as <span className="text-body-semibold text-text-primary">{email}</span>, but this account does not have organizer privileges.
          </p>
        </div>
        <p className="rounded-2xl bg-background-secondary-default px-4 py-3 text-caption-1-regular text-text-secondary">
          Ask the Chapter Lead or faculty advisor for access to manage events and chapter assets.
        </p>
        <ButtonLink href="/" variant="primary" className="h-11 w-full rounded-full" leadingIcon={RiArrowLeftLine}>
          Return to homepage
        </ButtonLink>
      </div>
    </Shell>
  );
}
