import type { ReactNode } from "react";
import HillsBackdrop from "./HillsBackdrop";
import Perch from "./guide/Perch";
import Reveal from "./Reveal";

interface CtaPanelProps {
  /** id for the heading, used by aria-labelledby. */
  headingId: string;
  kicker?: string;
  title: ReactNode;
  description: ReactNode;
  /** Said by the mascot when it lands. */
  greeting?: string;
  /** Buttons. */
  children: ReactNode;
}

/** Closing call to action: the mascot on the hills, cheering when a button is hovered, with centred copy. */
export default function CtaPanel({ headingId, kicker, title, description, greeting, children }: CtaPanelProps) {
  return (
    <section data-mascot-stage className="bg-white px-3 py-12 sm:px-6 sm:py-20" aria-labelledby={headingId}>
      <Reveal className="group relative isolate mx-auto flex max-w-[1240px] flex-col items-center overflow-hidden rounded-site-panel border border-site-line bg-white px-5 pb-16 pt-[72px] text-center sm:pb-24 sm:pt-[88px]">
        <HillsBackdrop className="h-[440px] sm:h-[520px]" />
        <Perch greeting={greeting} className="mb-3 w-[240px] sm:w-[300px]" />
        {kicker && <p className="site-kicker mb-3 text-site-body">{kicker}</p>}
        <h2 id={headingId} className="site-title max-w-[760px] text-[42px] leading-[1.02] sm:text-[68px]">
          {title}
        </h2>
        <div className="mt-5 max-w-[500px] text-[17px] leading-7 text-site-body">{description}</div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">{children}</div>
      </Reveal>
    </section>
  );
}
