"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CalendarCheck, Code2, Flame, Trophy } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { POINT_RULES } from "./leaderboardData";

const CONTRIBUTIONS = [
  { Icon: Code2, title: "Codelabs", points: POINT_RULES.codelab, unit: "per verified codelab", tone: "bg-tag-blue", body: "Finish a Google codelab and submit the completion proof." },
  { Icon: Trophy, title: "Hackathons", points: POINT_RULES.hackathon, unit: "per submission", tone: "bg-tag-red", body: "Ship a project at a chapter hackathon or build sprint." },
  { Icon: CalendarCheck, title: "Study jams", points: POINT_RULES.studyJam, unit: "per completed quest", tone: "bg-tag-green", body: "Complete a Cloud or Gemini study jam track end to end." },
  { Icon: Flame, title: "Streaks", points: POINT_RULES.streakDay, unit: "per consecutive day", tone: "bg-tag-yellow", body: "Keep showing up. Every consecutive sprint day adds a bonus." },
];

/** Hairline grid explaining what earns points. */
export function ContributionCategories() {
  return (
    <ul className="grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {CONTRIBUTIONS.map(({ Icon, title, points, unit, tone, body }) => (
        <li key={title} className="site-card flex flex-col gap-4 p-6">
          <span className={cn("flex h-11 w-11 items-center justify-center rounded-site-control", tone)} aria-hidden="true">
            <Icon className="h-5 w-5 text-site-ink" />
          </span>
          <h3 className="site-title text-[24px] leading-none">{title}</h3>
          <p className="font-mono text-[22px] font-semibold text-site-ink">
            +{points} <span className="font-sans text-[13px] font-medium text-site-muted">pts {unit}</span>
          </p>
          <p className="text-[14px] leading-6 text-site-body">{body}</p>
        </li>
      ))}
    </ul>
  );
}

const STEPS = [
  { n: "01", title: "Join an event", body: "Register for a study jam, workshop or hackathon on the events page." },
  { n: "02", title: "Complete & submit", body: "Finish the codelab or project and submit proof to the organisers." },
  { n: "03", title: "Leads verify", body: "Chapter leads verify submissions and add points to the leaderboard." },
  { n: "04", title: "Climb the season", body: "Rankings reset each season; top three earn swag and credentials." },
];

const SLIDERS = [
  { key: "codelabs", label: "Codelabs solved", max: 30, per: POINT_RULES.codelab, initial: 6 },
  { key: "hackathons", label: "Hackathons joined", max: 6, per: POINT_RULES.hackathon, initial: 2 },
  { key: "studyJams", label: "Study jams", max: 10, per: POINT_RULES.studyJam, initial: 3 },
  { key: "streak", label: "Streak days", max: 30, per: POINT_RULES.streakDay, initial: 7 },
] as const;

type SliderKey = (typeof SLIDERS)[number]["key"];

function projectedStanding(xp: number): string {
  if (xp >= 2800) return "Rank #1 contender";
  if (xp >= 2200) return "Top 3 podium contender";
  if (xp >= 1500) return "Top 10 chapter finisher";
  return "Rising contributor";
}

/** Steps plus the interactive points simulator (kept from the previous leaderboard). */
export function HowPointsWork() {
  const [showSimulator, setShowSimulator] = useState(false);
  const [values, setValues] = useState<Record<SliderKey, number>>(
    () => Object.fromEntries(SLIDERS.map((s) => [s.key, s.initial])) as Record<SliderKey, number>
  );
  const total = SLIDERS.reduce((sum, s) => sum + values[s.key] * s.per, 0);

  return (
    <div className="space-y-8">
      <ol className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {STEPS.map((step) => (
          <li key={step.n} className="site-card p-6">
            <span className="font-mono text-[13px] text-site-muted">{step.n}</span>
            <h3 className="mt-3 text-[18px] font-semibold text-site-ink">{step.title}</h3>
            <p className="mt-2 text-[14px] leading-6 text-site-body">{step.body}</p>
          </li>
        ))}
      </ol>

      <div className="site-card p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="site-title text-[26px] leading-tight">Points simulator</h3>
            <p className="mt-1 text-[14px] text-site-body">See how codelabs, hackathons and study jams add up over a season.</p>
          </div>
          <Button
            variant={showSimulator ? "frame" : "blue"}
            size="square"
            aria-expanded={showSimulator}
            aria-controls="points-simulator"
            onClick={() => setShowSimulator((v) => !v)}
          >
            {showSimulator ? "Hide simulator" : "Try the simulator"}
          </Button>
        </div>

        {showSimulator && (
          <div id="points-simulator" className="mt-6 space-y-6 border-t border-site-line pt-6">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {SLIDERS.map((s) => (
                <div key={s.key} className="rounded-site-media bg-white p-4">
                  <label htmlFor={`sim-${s.key}`} className="flex items-center justify-between text-[13px] font-medium text-site-ink">
                    {s.label}
                    <span className="font-mono">
                      {values[s.key]} (+{values[s.key] * s.per})
                    </span>
                  </label>
                  <input
                    id={`sim-${s.key}`}
                    type="range"
                    min={0}
                    max={s.max}
                    value={values[s.key]}
                    onChange={(e) => setValues((prev) => ({ ...prev, [s.key]: Number(e.target.value) }))}
                    className="mt-3 w-full cursor-pointer accent-site-ink"
                  />
                  <p className="mt-1 text-[12px] text-site-muted">{s.per} pts each</p>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-4 rounded-site-media bg-site-ink p-6 text-white sm:flex-row sm:items-center sm:justify-between" aria-live="polite">
              <div>
                <p className="site-kicker text-white/60">Projected standing</p>
                <p className="mt-1 text-[22px] font-semibold">
                  {total.toLocaleString()} pts · {projectedStanding(total)}
                </p>
              </div>
              <Button asChild variant="frame" size="square" className="bg-white text-site-ink hover:bg-white/90">
                <Link href="/programs">
                  Join an active sprint <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
