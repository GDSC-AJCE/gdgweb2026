import type { ElementType, ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowUpRight } from "lucide-react";
import {
  SiReact, SiNextdotjs, SiTailwindcss, SiTypescript, SiJavascript,
  SiPython, SiNodedotjs, SiFirebase, SiPostgresql, SiFigma,
  SiDocker, SiPrisma, SiRust, SiGo, SiCplusplus, SiC,
  SiGraphql, SiMongodb, SiGooglecloud, SiFlutter, SiAndroid,
} from "react-icons/si";
import { cohortRange, resolveCohortStatus, publicCohortLabel, type CohortStatusMap } from "@/lib/execom-cohorts";
import { cn } from "@/lib/utils";
import type { MemberProfile } from "./profileData";

const TECH_ICONS: Record<string, ElementType> = {
  react: SiReact, nextjs: SiNextdotjs, next: SiNextdotjs, tailwind: SiTailwindcss,
  tailwindcss: SiTailwindcss, typescript: SiTypescript, js: SiJavascript, javascript: SiJavascript,
  python: SiPython, node: SiNodedotjs, nodejs: SiNodedotjs, firebase: SiFirebase,
  postgres: SiPostgresql, postgresql: SiPostgresql, figma: SiFigma, docker: SiDocker,
  prisma: SiPrisma, rust: SiRust, go: SiGo, golang: SiGo, cpp: SiCplusplus, "c++": SiCplusplus,
  c: SiC, graphql: SiGraphql, mongodb: SiMongodb, gcp: SiGooglecloud, googlecloud: SiGooglecloud,
  flutter: SiFlutter, android: SiAndroid,
};

const TAG_TINTS = ["bg-tag-blue", "bg-tag-green", "bg-tag-yellow", "bg-tag-red", "bg-tag-lilac"];

function Block({ kicker, title, children }: { kicker: string; title: string; children: ReactNode }) {
  return (
    <section className="site-card p-6 sm:p-8" aria-label={title}>
      <p className="site-kicker text-site-muted">{kicker}</p>
      <h2 className="site-title mt-2 text-[26px] leading-tight">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function spotifyEmbedPath(url: string): string | null {
  const path = url.split(".com/")[1]?.split("?")[0];
  return path ? path : null;
}

interface ProfileBodyProps {
  profile: MemberProfile;
  cohortStatuses: CohortStatusMap;
}

/** Bio, focus, interests, Execom history, widgets and featured projects. */
export default function ProfileBody({ profile, cohortStatuses }: ProfileBodyProps) {
  const firstName = profile.displayName.split(/\s+/)[0];
  const years = [...profile.years].sort((a, b) => b.localeCompare(a));

  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="mx-auto grid max-w-[1120px] gap-4 px-4 sm:px-6 lg:grid-cols-12 lg:gap-6">
        <div className="flex flex-col gap-4 lg:col-span-7 lg:gap-6">
          <Block kicker="About" title={`Meet ${firstName}.`}>
            <div className="prose max-w-none text-[16px] leading-7 text-site-body prose-a:text-g-blue">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {profile.bio || "This organiser hasn't written a public bio yet."}
              </ReactMarkdown>
            </div>
          </Block>

          {profile.nowSection && (
            <Block kicker="Right now" title="Current focus.">
              <div className="prose max-w-none text-[15px] leading-7 text-site-body prose-a:text-g-blue">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{profile.nowSection}</ReactMarkdown>
              </div>
            </Block>
          )}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5 lg:gap-6">
          {profile.skills.length > 0 && (
            <Block kicker="Areas of interest" title="Works with.">
              <ul className="flex flex-wrap gap-2">
                {profile.skills.map((skill, idx) => {
                  const normalized = skill.toLowerCase().replace(/[^a-z0-9]/g, "");
                  const Icon = TECH_ICONS[normalized] ?? TECH_ICONS[skill.toLowerCase()];
                  return (
                    <li
                      key={`${skill}-${idx}`}
                      className={cn(
                        "inline-flex items-center gap-2 px-3 py-1.5 text-[13px] font-medium text-site-ink",
                        TAG_TINTS[idx % TAG_TINTS.length]
                      )}
                    >
                      {Icon && <Icon className="h-3.5 w-3.5" aria-hidden />}
                      {skill}
                    </li>
                  );
                })}
              </ul>
            </Block>
          )}

          {years.length > 0 && (
            <Block kicker="Execom membership" title="On the team.">
              <ul className="site-rows border-y border-site-line">
                {years.map((year) => {
                  const status = resolveCohortStatus(year, cohortStatuses);
                  return (
                    <li key={year} className="flex items-center justify-between gap-3 py-3 text-[14px]">
                      <span className="text-site-ink">{publicCohortLabel(year, status)}</span>
                      <span className="site-kicker text-site-muted">
                        {status === "current" ? "Current" : cohortRange(year)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Block>
          )}

          {profile.widgets.map((widget, i) => {
            if (widget.type === "quote" && widget.data?.text) {
              return (
                <figure key={i} className="rounded-site-card bg-tag-yellow p-6 sm:p-8">
                  <blockquote className="site-title text-[19px] leading-snug">
                    &ldquo;{widget.data.text}&rdquo;
                  </blockquote>
                  {widget.data.author && (
                    <figcaption className="site-kicker mt-4 text-site-ink/70">— {widget.data.author}</figcaption>
                  )}
                </figure>
              );
            }
            const embed = widget.type === "spotify" && widget.data?.url ? spotifyEmbedPath(widget.data.url) : null;
            if (embed) {
              return (
                <div key={i} className="site-card p-4">
                  <p className="site-kicker mb-3 text-site-muted">Playlist</p>
                  <iframe
                    title={`${profile.displayName}'s Spotify playlist`}
                    src={`https://open.spotify.com/embed/${embed}?utm_source=generator&theme=0`}
                    width="100%"
                    height="152"
                    loading="lazy"
                    className="border-0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  />
                </div>
              );
            }
            return null;
          })}
        </div>

        {profile.featuredProjects.length > 0 && (
          <div className="lg:col-span-12">
            <div className="mb-6 mt-8">
              <p className="site-kicker text-site-muted">Contributions</p>
              <h2 className="site-title mt-2 text-[32px] leading-tight sm:text-[38px]">Featured projects.</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {profile.featuredProjects.map((proj, i) => (
                <a
                  key={`${proj.url ?? proj.title ?? "project"}-${i}`}
                  href={proj.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="site-card group flex flex-col"
                >
                  {proj.imageUrl && (
                    <div className="m-3 mb-0 aspect-video overflow-hidden rounded-site-media bg-site-fill">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={proj.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                    </div>
                  )}
                  <div className="flex items-start justify-between gap-3 p-5">
                    <div className="min-w-0">
                      <h3 className="site-title text-[19px] leading-tight">{proj.title ?? "Untitled project"}</h3>
                      {proj.description && (
                        <p className="mt-2 line-clamp-2 text-[14px] leading-6 text-site-body">{proj.description}</p>
                      )}
                    </div>
                    <ArrowUpRight className="site-card-arrow mt-1 h-4 w-4 shrink-0" aria-hidden />
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
