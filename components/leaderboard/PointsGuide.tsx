"use client";

import { CalendarCheck, Code2, Flame, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

const CONTRIBUTIONS = [
  { Icon: Code2, title: "Codelabs", unit: "Verified codelab", tone: "bg-tag-blue", body: "Finish a Google codelab and submit the completion proof." },
  { Icon: Trophy, title: "Hackathons", unit: "Project submission", tone: "bg-tag-red", body: "Ship a project at a chapter hackathon or build sprint." },
  { Icon: CalendarCheck, title: "Study jams", unit: "Completed quest", tone: "bg-tag-green", body: "Complete a Cloud or Gemini study jam track end to end." },
  { Icon: Flame, title: "Streaks", unit: "Consecutive days", tone: "bg-tag-yellow", body: "Keep showing up. Every consecutive sprint day keeps your streak going." },
];

/** Hairline grid explaining the ways members contribute. */
export function ContributionCategories() {
  return (
    <ul className="grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {CONTRIBUTIONS.map(({ Icon, title, unit, tone, body }) => (
        <li key={title} className="site-card flex flex-col gap-3 p-6">
          <span className={cn("flex h-11 w-11 items-center justify-center rounded-site-control", tone)} aria-hidden="true">
            <Icon className="h-5 w-5 text-site-ink" />
          </span>
          <div>
            <h3 className="site-title text-[24px] leading-none">{title}</h3>
            <p className="mt-2 font-mono text-[12px] text-site-muted">{unit}</p>
          </div>
          <p className="text-[14px] leading-6 text-site-body">{body}</p>
        </li>
      ))}
    </ul>
  );
}

const STEPS = [
  { n: "01", title: "Join an event", body: "Register for a study jam, workshop or hackathon on the events page." },
  { n: "02", title: "Complete & submit", body: "Finish the codelab or project and submit proof to the organisers." },
  { n: "03", title: "Leads verify", body: "Chapter leads verify submissions and update the leaderboard." },
  { n: "04", title: "Climb the season", body: "Rankings reset each season; top three earn swag and credentials." },
];

/** Four-step overview of how the seasonal leaderboard works. */
export function HowPointsWork() {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
      {STEPS.map((step) => (
        <li key={step.n} className="site-card p-6">
          <span className="font-mono text-[13px] text-site-muted">{step.n}</span>
          <h3 className="mt-3 text-[18px] font-semibold text-site-ink">{step.title}</h3>
          <p className="mt-2 text-[14px] leading-6 text-site-body">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}
