"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiAndroid, SiAngular, SiFirebase, SiFlutter, SiGooglecloud, SiGooglecolab, SiGooglegemini, SiKotlin, SiTensorflow } from "react-icons/si";
import Perch from "@/components/site/guide/Perch";
import IconTile, { type TileFace } from "@/components/site/IconTile";
import PageStage from "@/components/site/PageStage";
import CloudBank from "@/components/site/play/CloudBank";
import CloudGrip from "@/components/site/play/CloudGrip";
import SkyClouds from "@/components/site/play/SkyClouds";
import { Button } from "@/components/ui/Button";

interface HeadlineLine {
  before: string;
  after: string;
  /** Colour of the full stop. */
  stop: string;
  faces: TileFace[];
}

const LINES: HeadlineLine[] = [
  {
    before: "Learn",
    after: "together",
    stop: "text-g-blue",
    faces: [
      { name: "Gemini", Icon: SiGooglegemini, bg: "#1a66e8", fg: "#ffffff" },
      { name: "TensorFlow", Icon: SiTensorflow, bg: "#ff8f00", fg: "#ffffff" },
      { name: "Google Colab", Icon: SiGooglecolab, bg: "#2b2b2e", fg: "#fbbc04" },
    ],
  },
  {
    before: "Build",
    after: "anything",
    stop: "text-g-red",
    faces: [
      { name: "Android", Icon: SiAndroid, bg: "#3ddc84", fg: "#0d3b22" },
      { name: "Flutter", Icon: SiFlutter, bg: "#0b5bb5", fg: "#7fd4ff" },
      { name: "Kotlin", Icon: SiKotlin, bg: "#7f52ff", fg: "#ffffff" },
    ],
  },
  {
    before: "Ship",
    after: "on campus",
    stop: "text-g-green",
    faces: [
      { name: "Firebase", Icon: SiFirebase, bg: "#feefc3", fg: "#e8590c" },
      { name: "Google Cloud", Icon: SiGooglecloud, bg: "#4285f4", fg: "#ffffff" },
      { name: "Angular", Icon: SiAngular, bg: "#ea4335", fg: "#ffffff" },
    ],
  },
];
const HEADLINE = LINES.map(({ before, after }) => `${before} ${after}.`).join(" ");
const TILE_INTERVAL_MS = 4800;
const REMARK_MS = 2400;
const GUIDE_LINES = ["I'm watching your pointer.", "Scroll down, I'm coming with you.", "That tickles."];

/** Home hero: the headline under a cloudy sky and a giant mascot peeking over the clouds below. */
export default function HomeHero() {
  const [isOnTiles, setIsOnTiles] = useState(false);
  const [remark, setRemark] = useState<string | null>(null);

  useEffect(() => {
    if (!remark) return;
    const timer = setTimeout(() => setRemark(null), REMARK_MS);
    return () => clearTimeout(timer);
  }, [remark]);

  return (
    <PageStage className="hero-sky -mt-[72px] flex min-h-[max(100svh,800px)] flex-col px-5 pb-[300px] pt-[116px] lg:min-h-[max(100svh,660px)] lg:justify-center lg:pb-[32svh] lg:pt-[72px]">
      <SkyClouds onRain={() => setRemark("It's raining blocks!")} />

      <Perch
        mood="peek"
        say={remark ?? (isOnTiles ? "Click it, it changes." : undefined)}
        lines={GUIDE_LINES}
        isPeeking
        className="hero-peeker"
      />
      <CloudBank />
      <CloudGrip side="left" />
      <CloudGrip side="right" />

      <div className="pointer-events-none relative mx-auto flex w-full max-w-[1240px] flex-col items-center text-center">
        <h1 className="site-title text-[10vw] font-semibold leading-[1.08] sm:text-[72px] lg:text-[min(5.4vw,9.4svh,96px)]">
          <span className="sr-only">{HEADLINE}</span>
          {LINES.map(({ before, after, stop, faces }, i) => (
            <span key={before} data-rise aria-hidden className="block whitespace-nowrap">
              {before}{" "}
              <span className="pointer-events-auto" onPointerEnter={() => setIsOnTiles(true)} onPointerLeave={() => setIsOnTiles(false)}>
                <IconTile faces={faces} interval={TILE_INTERVAL_MS} offset={(i * TILE_INTERVAL_MS) / LINES.length} paused={isOnTiles} />
              </span>{" "}
              {after}
              <span className={stop}>.</span>
            </span>
          ))}
        </h1>
        <p data-rise className="mt-5 max-w-[520px] text-pretty text-[17px] leading-7 text-site-ink/80 sm:text-[19px]">
          The student developer community at Amal Jyothi. Study jams, workshops and hackathons on Google tech.
        </p>
        <div data-rise className="pointer-events-auto mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild variant="blue" size="square">
            <Link href="/programs">Explore events</Link>
          </Button>
          <Button asChild variant="yellow" size="square">
            <Link href="/about">
              About the chapter <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </PageStage>
  );
}
