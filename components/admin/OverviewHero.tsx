"use client";

import { RiAddLine, RiCalendarEventLine, RiFileTextLine, RiGroupLine, RiSendPlaneLine, RiShieldUserLine, RiUserAddLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { RoundArrow, type IconComponent } from "@/components/admin/mail-studio/ui";
import type { AdminTab } from "@/components/admin/AdminSidebar";
import { cx } from "@/utils/cx";

interface OverviewHeroProps {
  name: string;
  members: number;
  leads: number;
  events: number;
  pending: number;
  isSuperAdmin: boolean;
  onNavigate: (tab: AdminTab) => void;
  onCreateEvent: () => void;
  onAddExecom: () => void;
}

function firstName(raw: string): string {
  const base = raw.includes("@") ? raw.split("@")[0] : raw;
  const word = base.trim().split(/[\s._-]+/)[0] || "there";
  if (/^chapter$/i.test(word)) return "there"; // placeholder admin name
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

interface TileProps {
  title: string;
  caption: string;
  value: number;
  tone: string;
  icon: IconComponent;
  actionLabel: string;
  onAction: () => void;
}

function Tile({ title, caption, value, tone, icon: Icon, actionLabel, onAction }: TileProps) {
  return (
    <div className={cx("relative flex min-h-[168px] flex-col justify-between rounded-3xl p-5", tone)}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-headline-semibold text-text-primary">{title}</p>
          <p className="truncate text-caption-1-regular text-text-secondary">{caption}</p>
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background-primary-default/70 text-foreground-icon-primary">
          <Icon className="size-[18px]" aria-hidden />
        </span>
      </div>
      <div className="flex items-end justify-between gap-3">
        <span className="text-display-4-semibold tabular-nums text-text-primary">{value.toLocaleString()}</span>
        <RoundArrow label={actionLabel} onPress={onAction} />
      </div>
    </div>
  );
}

/** Aether-style greeting: soft panel with pastel stat tiles, plus a dark counter and a gradient quick-action card. */
export function OverviewHero(props: OverviewHeroProps) {
  const { pending } = props;
  return (
    <section aria-label="Chapter summary" className="@container">
      <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-3xl border border-separator-border bg-gradient-to-br from-background-secondary-default via-background-primary-default to-background-secondary-default p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-caption-1-semibold text-text-secondary">
                GDG AJCE <span aria-hidden>•</span> Academic Year 2026
              </p>
              <h2 className="mt-1 text-title-1-semibold text-text-primary">
                {greeting()}, {firstName(props.name)}
              </h2>
              <p className="mt-0.5 max-w-xl text-body-regular text-text-secondary">
                Here’s what’s happening across the chapter — events, recruitment and your community.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="primary" leadingIcon={RiAddLine} onClick={props.onCreateEvent}>
                Create event
              </Button>
              {props.isSuperAdmin && (
                <Button variant="secondary" leadingIcon={RiUserAddLine} onClick={props.onAddExecom}>
                  Add execom
                </Button>
              )}
            </div>
          </div>

          <div className="grid gap-3 @lg:grid-cols-3">
            <Tile
              title="Members"
              caption="Verified community"
              value={props.members}
              tone="bg-status-yellow-background/70"
              icon={RiGroupLine}
              actionLabel="Open directory"
              onAction={() => props.onNavigate("users")}
            />
            <Tile
              title="Execom leads"
              caption="Organising team"
              value={props.leads}
              tone="bg-status-blue-background/60"
              icon={RiShieldUserLine}
              actionLabel="Open execom"
              onAction={() => props.onNavigate("execom")}
            />
            <Tile
              title="Events"
              caption="Created this season"
              value={props.events}
              tone="bg-status-purple-background"
              icon={RiCalendarEventLine}
              actionLabel="Manage events"
              onAction={() => props.onNavigate("events")}
            />
          </div>
        </div>

        <div className="grid gap-4 @lg:grid-cols-2 @4xl:grid-cols-1 @4xl:grid-rows-[auto_1fr]">
          <div className="flex flex-col justify-between gap-4 rounded-3xl bg-text-primary p-5 text-background-primary-default">
            <div className="flex items-center justify-between gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-background-primary-default/15">
                <RiFileTextLine className="size-5" aria-hidden />
              </span>
              <span className="text-caption-1-medium opacity-70">Recruitment</span>
            </div>
            <div>
              <p className="text-display-4-semibold tabular-nums">{pending}</p>
              <p className="text-body-regular opacity-80">{pending === 1 ? "application" : "applications"} waiting for review</p>
            </div>
            <button
              type="button"
              onClick={() => props.onNavigate("applications")}
              className="inline-flex w-fit items-center gap-1.5 rounded-full bg-background-primary-default px-3.5 py-1.5 text-caption-1-semibold text-text-primary transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background-primary-default"
            >
              Review applications
            </button>
          </div>

          <div className="relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-[#1e3a8a] via-[#4338ca] to-[#f59e0b] p-5 text-white">
            <div aria-hidden className="pointer-events-none absolute -bottom-12 -right-10 size-44 rounded-full bg-white/15 blur-2xl" />
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-2.5 py-0.5 text-caption-2-medium">
              <RiSendPlaneLine className="size-3.5" aria-hidden /> Mail Studio
            </span>
            <div className="relative">
              <p className="text-title-3-semibold">Write, design and send campaigns</p>
              <p className="mt-0.5 text-caption-1-regular text-white/80">Templates, AI drafts and one-click dispatch.</p>
            </div>
            <div className="relative self-end">
              <RoundArrow label="Open Mail Studio" tone="light" onPress={() => props.onNavigate("mailer")} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
