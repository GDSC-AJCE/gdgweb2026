"use client";

import { RiAddLine, RiCalendarEventLine, RiFileTextLine, RiGroupLine, RiRefreshLine, RiSendPlaneLine, RiShieldUserLine, RiUserAddLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { RoundArrow, type IconComponent } from "@/components/admin/mail-studio/ui";
import Mascot from "@/components/site/mascot/Mascot";
import SkyClouds from "@/components/site/play/SkyClouds";
import type { AdminTab } from "@/components/admin/AdminSidebar";
import { cx } from "@/utils/cx";

const MASCOT_LINES = ["All quiet. For now.", "Who are we meeting today?", "Tea first, then approvals."];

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
  onSyncBevy?: () => void;
  isSyncingBevy?: boolean;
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
  /** Accent for the tile's square icon chip (Google tint). */
  tone: string;
  icon: IconComponent;
  actionLabel: string;
  onAction: () => void;
}

function Tile({ title, caption, value, tone, icon: Icon, actionLabel, onAction }: TileProps) {
  return (
    <div className="admin-surface relative flex min-h-[168px] flex-col justify-between p-5 transition-transform duration-300 ease-site-out hover:-translate-y-1 motion-reduce:transform-none">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="site-kicker text-text-secondary">{title}</p>
          <p className="truncate text-caption-1-regular text-text-tertiary">{caption}</p>
        </div>
        <span className={cx("flex size-10 shrink-0 items-center justify-center rounded-site-control text-site-ink", tone)}>
          <Icon className="size-[18px]" aria-hidden />
        </span>
      </div>
      <div className="flex items-end justify-between gap-3">
        <span className="site-title text-[45px] leading-none tabular-nums">{value.toLocaleString()}</span>
        <RoundArrow label={actionLabel} onPress={onAction} />
      </div>
    </div>
  );
}

/** Greeting under a cloudy sky with the mascot, stat tiles, a recruitment counter and a Mail Studio shortcut. */
export function OverviewHero(props: OverviewHeroProps) {
  const { pending } = props;
  return (
    <section aria-label="Chapter summary" className="@container">
      <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="admin-sky p-5 sm:p-7">
          <SkyClouds layout="page" />
          <div className="relative mb-5 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="site-kicker text-text-secondary">
                GDG AJCE <span aria-hidden>•</span> Academic Year 2026
              </p>
              <h2 className="site-title mt-1 text-[32px] font-semibold leading-[1.05] sm:text-[42px]">
                {greeting()}, {firstName(props.name)}
                <span className="text-g-blue">.</span>
              </h2>
              <p className="mt-2 max-w-md text-body-regular text-text-primary/80">
                Events, recruitment and the community, all in one place.
              </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button variant="primary" leadingIcon={RiAddLine} onClick={props.onCreateEvent}>
                Create event
              </Button>
              {props.onSyncBevy && (
                <Button
                  variant="secondary"
                  leadingIcon={RiRefreshLine}
                  disabled={props.isSyncingBevy}
                  onClick={props.onSyncBevy}
                >
                  {props.isSyncingBevy ? "Syncing..." : "Sync Bevy"}
                </Button>
              )}
              {props.isSuperAdmin && (
                <Button variant="secondary" leadingIcon={RiUserAddLine} onClick={props.onAddExecom}>
                  Add execom
                </Button>
              )}
            </div>
            </div>
            <Mascot mood="wave" lines={MASCOT_LINES} className="-mb-5 hidden w-[230px] shrink-0 @lg:block" />
          </div>

          <div className="relative grid gap-3 @lg:grid-cols-3">
            <Tile
              title="Members"
              caption="Verified community"
              value={props.members}
              tone="bg-tag-yellow"
              icon={RiGroupLine}
              actionLabel="Open directory"
              onAction={() => props.onNavigate("users")}
            />
            <Tile
              title="Execom leads"
              caption="Organising team"
              value={props.leads}
              tone="bg-tag-blue"
              icon={RiShieldUserLine}
              actionLabel="Open execom"
              onAction={() => props.onNavigate("execom")}
            />
            <Tile
              title="Events"
              caption="Created this season"
              value={props.events}
              tone="bg-tag-green"
              icon={RiCalendarEventLine}
              actionLabel="Manage events"
              onAction={() => props.onNavigate("events")}
            />
          </div>
        </div>

        <div className="grid gap-4 @lg:grid-cols-2 @4xl:grid-cols-1 @4xl:grid-rows-[auto_1fr]">
          <div className="flex flex-col justify-between gap-4 rounded-site-card bg-play-blue p-5 text-white">
            <div className="flex items-center justify-between gap-3">
              <span className="flex size-10 items-center justify-center rounded-site-control bg-white/20">
                <RiFileTextLine className="size-5" aria-hidden />
              </span>
              <span className="site-kicker opacity-90">Recruitment</span>
            </div>
            <div>
              <p className="site-title text-[48px] leading-none tabular-nums !text-white">{pending}</p>
              <p className="text-body-regular opacity-90">{pending === 1 ? "application" : "applications"} waiting for review</p>
            </div>
            <button
              type="button"
              onClick={() => props.onNavigate("applications")}
              className="keycap inline-flex w-fit cursor-pointer items-center rounded-full bg-play-yellow px-4 py-2 text-body-semibold text-site-ink [--keycap-edge:var(--color-play-yellow-edge)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Review applications
            </button>
          </div>

          <div className="admin-surface relative flex min-h-[168px] flex-col justify-between overflow-hidden p-5">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-tag-blue px-2.5 py-1 text-caption-2-semibold text-site-ink">
              <RiSendPlaneLine className="size-3.5" aria-hidden /> Mail Studio
            </span>
            <div className="relative">
              <p className="site-title text-[21px] leading-[1.1]">Write, design and send campaigns</p>
              <p className="mt-1 text-caption-1-regular text-text-secondary">Templates, AI drafts and one-click dispatch.</p>
            </div>
            <div className="relative self-end">
              <RoundArrow label="Open Mail Studio" onPress={() => props.onNavigate("mailer")} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
