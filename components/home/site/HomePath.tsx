import SiteSection from "@/components/site/SiteSection";
import Mascot, { type MascotMood } from "@/components/site/mascot/Mascot";
import { cn } from "@/lib/utils";

interface Step {
  title: string;
  body: string;
  mood: MascotMood;
  line: string;
  card: string;
  stage: string;
}

const STEPS: Step[] = [
  {
    title: "Learn",
    body: "Study jams and workshops on Gemini, Cloud, Android, Flutter, Firebase and the web. No experience needed.",
    mood: "search",
    line: "Found something good!",
    card: "bg-g-blue",
    stage: "bg-tag-blue",
  },
  {
    title: "Build",
    body: "Turn sessions into projects with peers at hackathons, build sprints and Solution Challenge teams.",
    mood: "code",
    line: "It compiles!",
    card: "bg-g-red",
    stage: "bg-tag-red",
  },
  {
    title: "Share",
    body: "Present what you made, write about it, and teach the next batch through talks and demo days.",
    mood: "juggle",
    line: "Demo day, here I come.",
    card: "bg-g-yellow",
    stage: "bg-tag-yellow",
  },
  {
    title: "Lead",
    body: "Join the Execom, run your own track, and grow a community that outlasts your four years here.",
    mood: "float",
    line: "The view is great up here.",
    card: "bg-g-green",
    stage: "bg-tag-green",
  },
];

/** Learn, Build, Share, Lead: one full-colour card each, with the mascot acting out every step. */
export default function HomePath() {
  return (
    <SiteSection
      id="path"
      kicker="Your journey"
      title={
        <>
          Start with one session. <span className="block text-site-muted">See how far it goes.</span>
        </>
      }
    >
      <ol className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <li
            key={step.title}
            className={cn(
              "flex flex-col rounded-site-card p-3 transition-transform duration-500 ease-site-out motion-safe:hover:-translate-y-2 motion-safe:hover:odd:-rotate-1 motion-safe:hover:even:rotate-1",
              step.card
            )}
          >
            <div className={cn("grid h-[250px] place-items-end justify-center overflow-hidden rounded-site-media pb-5 sm:h-[260px]", step.stage)}>
              <Mascot mood={step.mood} lines={[step.line]} className="w-[200px] lg:w-[190px]" />
            </div>
            <div className="flex flex-1 flex-col p-3 pt-5">
              <h3 className="site-title flex items-baseline justify-between text-[32px] leading-none">
                {step.title}
                <span className="text-[17px] tabular-nums" aria-hidden>
                  {i + 1}/4
                </span>
              </h3>
              <p className="mt-3 text-[15px] font-medium leading-6 text-site-ink">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </SiteSection>
  );
}
