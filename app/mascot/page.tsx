"use client";

import { useState } from "react";
import Mascot, { type MascotMood } from "@/components/site/mascot/Mascot";
import { Badge, Button } from "@/components/ui";

interface MoodMeta {
  mood: MascotMood;
  label: string;
  description: string;
  kind: "Loop" | "One-shot";
  isNew?: boolean;
}

const NEW_MOODS: MoodMeta[] = [
  { mood: "peek", label: "Peek", description: "Leans in from the side and watches you.", kind: "Loop", isNew: true },
  { mood: "leap", label: "Leap", description: "Jumps from one spot on the page to the next.", kind: "One-shot", isNew: true },
  { mood: "tumble", label: "Tumble", description: "Rolls up for somersaults.", kind: "Loop", isNew: true },
  { mood: "fly", label: "Fly", description: "Rides a rocket pencil from one spot to the next.", kind: "Loop", isNew: true },
  { mood: "draw", label: "Draw", description: "Runs across a page and colours it in.", kind: "Loop", isNew: true },
  { mood: "sketch", label: "Sketch", description: "Draws with care, then admires the result.", kind: "Loop", isNew: true },
  { mood: "beckon", label: "Beckon", description: "Waves visitors on to the next page.", kind: "Loop", isNew: true },
  { mood: "map", label: "Map", description: "Finds the way. Top of the About page.", kind: "Loop", isNew: true },
  { mood: "mic", label: "Mic", description: "On stage. Top of the Events page.", kind: "Loop", isNew: true },
  { mood: "flag", label: "Flag", description: "Waves the chapter flag. Top of the Team page.", kind: "Loop", isNew: true },
  { mood: "camera", label: "Camera", description: "Frames, flash, grin. Top of the Gallery page.", kind: "Loop", isNew: true },
  { mood: "trophy", label: "Trophy", description: "Lifts the cup. Top of the Leaderboard.", kind: "Loop", isNew: true },
  { mood: "mail", label: "Mail", description: "Throws a paper plane. Top of the Contact page.", kind: "Loop", isNew: true },
  { mood: "backflip", label: "Backflip", description: "Crouch, full flip, and a landing with dust.", kind: "One-shot", isNew: true },
  { mood: "shuffle", label: "Shuffle", description: "The four bars whirl around the face and click back.", kind: "One-shot", isNew: true },
  { mood: "juggle", label: "Juggle", description: "Four balls in the air in the four Google colours.", kind: "Loop", isNew: true },
  { mood: "skate", label: "Skate", description: "Cruising on a skateboard with speed lines.", kind: "Loop", isNew: true },
  { mood: "float", label: "Float", description: "Lifted off the ground by a bunch of balloons.", kind: "Loop", isNew: true },
  { mood: "graduate", label: "Graduate", description: "Throws the cap and catches it again.", kind: "One-shot", isNew: true },
  { mood: "code", label: "Code", description: "Typing away on a laptop.", kind: "Loop", isNew: true },
  { mood: "idea", label: "Idea", description: "A bulb lights up overhead.", kind: "One-shot", isNew: true },
  { mood: "search", label: "Search", description: "Peers through a magnifying glass.", kind: "Loop", isNew: true },
  { mood: "love", label: "Love", description: "Heart eyes, with hearts drifting up.", kind: "Loop", isNew: true },
  { mood: "cool", label: "Cool", description: "Shades drop on, arms fold.", kind: "One-shot", isNew: true },
  { mood: "vibe", label: "Vibe", description: "Headphones on, nodding to the beat.", kind: "Loop", isNew: true },
  { mood: "dizzy", label: "Dizzy", description: "Spiral eyes and circling stars.", kind: "Loop", isNew: true },
  { mood: "preload", label: "Preload", description: "Bouncy loading loop for waiting on something.", kind: "Loop", isNew: true },
  { mood: "clap", label: "Clap", description: "Rhythmic applause for demos and speaker intros.", kind: "Loop", isNew: true },
  { mood: "run", label: "Run", description: "Energetic sprint cycle for deadlines and hackathons.", kind: "Loop", isNew: true },
  { mood: "sit", label: "Sit", description: "Relaxed seated idle for reading and docs.", kind: "Loop", isNew: true },
  { mood: "listen", label: "Listen", description: "Attentive head-nod loop for talks and workshops.", kind: "Loop", isNew: true },
  { mood: "proud", label: "Proud", description: "Confident chest-puff pose after shipping a build.", kind: "Loop", isNew: true },
  { mood: "shy", label: "Shy", description: "Bashful sway for first-time contributors.", kind: "Loop", isNew: true },
  { mood: "shock", label: "Shock", description: "Wide-eyed surprise reaction to unexpected bugs.", kind: "One-shot", isNew: true },
  { mood: "grumpy", label: "Grumpy", description: "Crossed-arms grumble when tests fail.", kind: "Loop", isNew: true },
  { mood: "taDa", label: "Ta-Da!", description: "Big celebratory reveal flourish.", kind: "One-shot", isNew: true },
];

const ORIGINAL_MOODS: MoodMeta[] = [
  { mood: "idle", label: "Idle", description: "Default breathing and blinking resting pose.", kind: "Loop" },
  { mood: "wave", label: "Wave", description: "Friendly greeting wave on hover or arrival.", kind: "One-shot" },
  { mood: "cheer", label: "Cheer", description: "Excited jump when hovering stage actions.", kind: "One-shot" },
  { mood: "dance", label: "Dance", description: "Upbeat groove for celebratory moments.", kind: "Loop" },
  { mood: "laugh", label: "Laugh", description: "Joyful chuckle triggered by pokes.", kind: "Loop" },
  { mood: "bow", label: "Bow", description: "Polite thank-you bow.", kind: "One-shot" },
  { mood: "stretch", label: "Stretch", description: "Casual stretch during idle fidgets.", kind: "One-shot" },
  { mood: "lookAround", label: "Look Around", description: "Curious glance left and right.", kind: "One-shot" },
  { mood: "think", label: "Think", description: "Pondering pose for problem solving.", kind: "Loop" },
  { mood: "talk", label: "Talk", description: "Animated mouth pose while speaking.", kind: "Loop" },
  { mood: "oops", label: "Oops", description: "Sheepish reaction for error states.", kind: "Loop" },
  { mood: "sleep", label: "Sleep", description: "Sleepy snooze for quiet hours.", kind: "Loop" },
  { mood: "walkRight", label: "Walk Right", description: "Side-stepping walk cycle to the right.", kind: "Loop" },
  { mood: "walkLeft", label: "Walk Left", description: "Side-stepping walk cycle to the left.", kind: "Loop" },
  { mood: "pointLeft", label: "Point Left", description: "Directs attention toward the left.", kind: "Loop" },
  { mood: "pointRight", label: "Point Right", description: "Directs attention toward the right.", kind: "Loop" },
];

const ALL_MOODS: MoodMeta[] = [...NEW_MOODS, ...ORIGINAL_MOODS];

export default function MascotPreviewPage() {
  const [activeMood, setActiveMood] = useState<MascotMood>("draw");
  const activeMeta = ALL_MOODS.find((item) => item.mood === activeMood) ?? ALL_MOODS[0];

  return (
    <div className="min-h-screen bg-white pt-28 pb-24">
      <div className="mx-auto max-w-6xl px-6">
        <header className="max-w-2xl">
          <p className="site-kicker text-site-muted">Campus Sky Mascot Studio</p>
          <h1 className="site-title mt-2 text-4xl sm:text-5xl tracking-tight text-site-ink">
            Every mascot animation, live.
          </h1>
          <p className="mt-4 text-base text-site-body">
            Preview the Rive-authored mascot poses side by side, or switch the interactive stage below to test any mood in real time.
          </p>
        </header>

        {/* Live interactive stage */}
        <section
          data-mascot-stage
          className="mt-10 rounded-site-panel border border-site-line bg-site-wash p-6 sm:p-10"
        >
          <div className="grid gap-8 lg:grid-cols-[320px_1fr] lg:items-center">
            <div className="flex flex-col items-center justify-center rounded-site-card border border-site-line bg-white p-6">
              <Mascot
                mood={activeMood}
                eager
                say={`${activeMeta.label} (${activeMeta.kind.toLowerCase()})`}
                isSayAnnounced={false}
                className="w-52 sm:w-60"
              />
              <div className="mt-4 flex items-center gap-2">
                <Badge variant={activeMeta.isNew ? "tag-blue" : "tag-outline"}>
                  {activeMeta.isNew ? "New animation" : "Classic"}
                </Badge>
                <Badge variant={activeMeta.kind === "One-shot" ? "tag-yellow" : "tag-green"}>
                  {activeMeta.kind}
                </Badge>
              </div>
              <p className="mt-3 text-center text-sm text-site-body">{activeMeta.description}</p>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="site-kicker text-site-muted">Interactive stage</p>
                  <h2 className="site-title mt-1 text-2xl text-site-ink">
                    Select a mood to play
                  </h2>
                </div>
                <span className="text-sm text-site-muted">
                  Active: <strong className="font-semibold text-site-ink">{activeMeta.label}</strong>
                </span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {ALL_MOODS.map((item) => {
                  const isActive = activeMood === item.mood;
                  return (
                    <Button
                      key={item.mood}
                      type="button"
                      variant={isActive ? "blue" : "frame"}
                      size="sm"
                      onClick={() => setActiveMood(item.mood)}
                    >
                      {item.label}
                      {item.isNew && !isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-g-blue" aria-hidden />
                      )}
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* New animations grid */}
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="site-kicker text-site-muted">New additions</p>
              <h2 className="site-title mt-1 text-2xl sm:text-3xl text-site-ink">
                New mascot animations ({NEW_MOODS.length})
              </h2>
            </div>
            <Badge variant="tag-blue">Preloader &amp; Reactions</Badge>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {NEW_MOODS.map((item) => {
              const isActive = activeMood === item.mood;
              return (
                <div
                  key={item.mood}
                  className="flex flex-col justify-between rounded-site-card border border-site-line bg-site-wash p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="tag-blue">New</Badge>
                      <Badge variant={item.kind === "One-shot" ? "tag-yellow" : "tag-green"}>
                        {item.kind}
                      </Badge>
                    </div>
                    <div className="mt-4 flex justify-center rounded-site-media bg-white py-4">
                      <Mascot mood={item.mood} interactive={false} className="w-32 sm:w-36" />
                    </div>
                    <h3 className="site-title mt-4 text-lg text-site-ink">{item.label}</h3>
                    <p className="mt-1 text-sm text-site-body">{item.description}</p>
                  </div>
                  <Button
                    type="button"
                    variant={isActive ? "blue" : "frame"}
                    size="sm"
                    className="mt-4 w-full"
                    onClick={() => setActiveMood(item.mood)}
                  >
                    {isActive ? "Playing on stage" : "Play on stage"}
                  </Button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Original animations grid */}
        <section className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="site-kicker text-site-muted">Core library</p>
              <h2 className="site-title mt-1 text-2xl sm:text-3xl text-site-ink">
                Original mascot moods ({ORIGINAL_MOODS.length})
              </h2>
            </div>
            <Badge variant="tag-outline">Classic Set</Badge>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {ORIGINAL_MOODS.map((item) => {
              const isActive = activeMood === item.mood;
              return (
                <div
                  key={item.mood}
                  className="flex flex-col justify-between rounded-site-card border border-site-line bg-site-wash p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="tag-outline">Classic</Badge>
                      <Badge variant={item.kind === "One-shot" ? "tag-yellow" : "tag-green"}>
                        {item.kind}
                      </Badge>
                    </div>
                    <div className="mt-4 flex justify-center rounded-site-media bg-white py-4">
                      <Mascot mood={item.mood} interactive={false} className="w-32 sm:w-36" />
                    </div>
                    <h3 className="site-title mt-4 text-lg text-site-ink">{item.label}</h3>
                    <p className="mt-1 text-sm text-site-body">{item.description}</p>
                  </div>
                  <Button
                    type="button"
                    variant={isActive ? "blue" : "frame"}
                    size="sm"
                    className="mt-4 w-full"
                    onClick={() => setActiveMood(item.mood)}
                  >
                    {isActive ? "Playing on stage" : "Play on stage"}
                  </Button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
