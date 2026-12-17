import Mascot from "@/components/site/mascot/Mascot";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Lock, XCircle } from "lucide-react";
import PageHero from "@/components/site/PageHero";
import { Button } from "@/components/ui/Button";

/** Status card, under a PageHero. */
function StatusPanel({
  icon,
  kicker,
  title,
  children,
  action,
}: {
  icon: ReactNode;
  kicker: string;
  title: string;
  children: ReactNode;
  action: ReactNode;
}) {
  return (
    <div className="site-card mx-auto max-w-[560px] p-8 text-center sm:p-12">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-site-media bg-site-fill text-site-ink">
        {icon}
      </div>
      <p className="site-kicker mt-6 text-site-muted">{kicker}</p>
      <h2 className="site-title mt-2 text-[29px] leading-tight sm:text-[35px]">{title}</h2>
      <div className="mx-auto mt-4 max-w-[420px] text-[15px] leading-7 text-site-body">{children}</div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">{action}</div>
    </div>
  );
}

export function ExecomShell({
  title,
  description,
  meta,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="bg-white">
      <PageHero kicker="Execom recruitment" title={title} description={description}>
        {meta}
      </PageHero>
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-[1120px] px-4 sm:px-6">{children}</div>
      </section>
    </div>
  );
}

export function ExecomLoading() {
  return (
    <ExecomShell title="Execom applications.">
      <div className="site-card mx-auto max-w-[760px] p-8 sm:p-12" aria-busy="true" aria-label="Loading application">
        <div className="h-4 w-40 animate-pulse rounded-full bg-site-fill" />
        <div className="mt-5 h-10 w-3/4 animate-pulse rounded-full bg-site-fill" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-11 animate-pulse rounded-full bg-site-fill" />
          ))}
        </div>
      </div>
    </ExecomShell>
  );
}

export function ExecomClosed({ title, description }: { title?: string; description?: string }) {
  return (
    <ExecomShell title="Recruitment is closed.">
      <StatusPanel
        icon={<XCircle className="h-6 w-6" aria-hidden />}
        kicker="Status · Closed"
        title={title || "Recruitment Closed"}
        action={
          <>
            <Button asChild variant="blue" size="square">
              <Link href="/team">Meet the current team</Link>
            </Button>
            <Button asChild variant="frame" size="square">
              <Link href="/contact">Contact the chapter</Link>
            </Button>
          </>
        }
      >
        {description || "We are not currently accepting applications for the core team."}
      </StatusPanel>
    </ExecomShell>
  );
}

export function ExecomSignIn({ onSignIn }: { onSignIn: () => void }) {
  return (
    <ExecomShell
      title="Apply to the Execom."
      description="Help run study jams, workshops and hackathons for the GDG AJCE community."
    >
      <StatusPanel
        icon={<Lock className="h-6 w-6" aria-hidden />}
        kicker="Step 1 · Sign in"
        title="Sign in to apply."
        action={
          <Button type="button" variant="blue" size="square-lg" onClick={onSignIn}>
            Sign in with Google <ArrowRight className="h-4 w-4" />
          </Button>
        }
      >
        Sign in with your Google account to submit your application for the GDG AJCE Executive Committee.
      </StatusPanel>
    </ExecomShell>
  );
}

export function ExecomSubmitted() {
  return (
    <div className="py-6 text-center">
      <Mascot mood="graduate" greeting="You did it!" lines={["So proud of you!", "Fingers crossed.", "Now we wait."]} className="mx-auto w-[240px]" />
      <p className="site-kicker mt-6 text-site-muted">Status · Received</p>
      <h2 className="site-title mt-2 text-[32px] leading-tight sm:text-[45px]">Application submitted.</h2>
      <p className="mx-auto mt-4 max-w-[440px] text-[15px] leading-7 text-site-body">
        Thank you for stepping up to lead GDG AJCE! Your application has been received and is now under review by the core panel.
      </p>
      <div className="mt-8 flex justify-center">
        <Button asChild variant="blue" size="square-lg">
          <Link href="/">
            Return to homepage <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
