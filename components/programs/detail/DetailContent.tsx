"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProgramData } from "./types";

type TabId = "about" | "rules" | "prizepool";

const PROSE =
    "prose prose-sm sm:prose-base max-w-none text-site-ink leading-relaxed prose-headings:font-display prose-headings:font-medium prose-headings:tracking-tight prose-a:text-g-blue prose-strong:text-site-ink prose-img:rounded-none";

function SectionHeading({ id, kicker, title }: { id: string; kicker: string; title: string }) {
    return (
        <header className="mb-6">
            <p className="site-kicker mb-2 text-site-muted">{kicker}</p>
            <h2 id={id} className="site-title text-[27px] leading-[1.05] sm:text-[34px]">
                {title}
            </h2>
        </header>
    );
}

/** Overview / Guidelines / Prizes tabs (same tabs + markdown as before, square styling). */
function AboutTabs({ data }: { data: ProgramData }) {
    const [activeTab, setActiveTab] = useState<TabId>("about");
    const tabs: { id: TabId; label: string; show: boolean }[] = [
        { id: "about", label: "Overview", show: true },
        { id: "rules", label: "Guidelines", show: Boolean(data.featureFlags?.rules) },
        { id: "prizepool", label: "Prizes", show: Boolean(data.featureFlags?.prizepool) },
    ];
    const visibleTabs = tabs.filter((t) => t.show);

    return (
        <section aria-labelledby="about-heading">
            <SectionHeading id="about-heading" kicker="About the event" title="What it's about." />

            {visibleTabs.length > 1 && (
                <div role="tablist" aria-label="Event information" className="mb-6 flex w-fit gap-1 rounded-full bg-site-fill p-1">
                    {visibleTabs.map((tab) => (
                        <button
                            key={tab.id}
                            id={`tab-${tab.id}`}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === tab.id}
                            aria-controls="event-tabpanel"
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "h-10 cursor-pointer rounded-full px-5 text-[14px] font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-g-blue",
                                activeTab === tab.id ? "bg-white text-site-ink shadow-sm" : "text-site-muted hover:text-site-ink"
                            )}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            )}

            <div
                id="event-tabpanel"
                role={visibleTabs.length > 1 ? "tabpanel" : undefined}
                aria-labelledby={visibleTabs.length > 1 ? `tab-${activeTab}` : undefined}
                className="site-card p-6 sm:p-8"
            >
                {activeTab === "about" && (
                    <div className={PROSE}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{data.content || "_Full details will be shared soon._"}</ReactMarkdown>
                    </div>
                )}
                {activeTab === "rules" && (
                    <div className={PROSE}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {data.rules || "Guidelines and conduct policy apply to all registered attendees."}
                        </ReactMarkdown>
                    </div>
                )}
                {activeTab === "prizepool" && (
                    <div className={PROSE}>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {data.prizepool || "Certificates of completion and community credits awarded to active participants."}
                        </ReactMarkdown>
                    </div>
                )}
            </div>
        </section>
    );
}

function Speakers({ data }: { data: ProgramData }) {
    if (data.speakers.length === 0) return null;
    return (
        <section aria-labelledby="speakers-heading">
            <SectionHeading id="speakers-heading" kicker="Speakers" title="Who's leading it." />
            <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                {data.speakers.map((s, i) => (
                    <li key={`${s.name}-${i}`} className="site-card flex gap-4 p-5">
                        {s.avatarUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={s.avatarUrl} alt="" className="h-16 w-16 shrink-0 rounded-full object-cover" loading="lazy" />
                        ) : (
                            <span aria-hidden className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-tag-blue site-title text-[22px]">
                                {s.name.charAt(0)}
                            </span>
                        )}
                        <div className="min-w-0">
                            <p className="text-[16px] font-semibold text-site-ink">{s.name}</p>
                            {(s.role || s.company) && (
                                <p className="text-[14px] text-site-body">{[s.role, s.company].filter(Boolean).join(" · ")}</p>
                            )}
                            {s.bio && <p className="mt-2 line-clamp-3 text-[14px] leading-6 text-site-body">{s.bio}</p>}
                            {(s.linkedin || s.twitter) && (
                                <p className="mt-2 flex gap-3 text-[13px] font-medium">
                                    {s.linkedin && (
                                        <a href={s.linkedin} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-g-blue">
                                            LinkedIn
                                        </a>
                                    )}
                                    {s.twitter && (
                                        <a href={s.twitter} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-g-blue">
                                            X / Twitter
                                        </a>
                                    )}
                                </p>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function Agenda({ data }: { data: ProgramData }) {
    if (data.agenda.length === 0) return null;
    return (
        <section aria-labelledby="agenda-heading">
            <SectionHeading id="agenda-heading" kicker="Agenda" title="How the day runs." />
            <ol className="site-rows site-cells">
                {data.agenda.map((item, i) => (
                    <li key={`${item.time}-${i}`} className="grid grid-cols-[88px_1fr] gap-4 px-5 py-5 sm:grid-cols-[120px_1fr] sm:px-7">
                        <p className="text-[14px] font-semibold tabular-nums text-site-ink">{item.time}</p>
                        <div>
                            <p className="text-[16px] font-semibold text-site-ink">{item.title}</p>
                            {item.speaker && <p className="text-[14px] text-site-muted">{item.speaker}</p>}
                            {item.description && <p className="mt-1 text-[14px] leading-6 text-site-body">{item.description}</p>}
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    );
}

function Coordinators({ data }: { data: ProgramData }) {
    if (data.coordinators.length === 0) return null;
    return (
        <section aria-labelledby="coordinators-heading">
            <SectionHeading id="coordinators-heading" kicker="Contacts" title="Event leads." />
            <ul className="grid gap-3 sm:grid-cols-2">
                {data.coordinators.map((c, idx) => (
                    <li key={idx} className="site-card flex items-center justify-between gap-3 p-4">
                        <div>
                            <p className="text-[15px] font-semibold text-site-ink">{c.name}</p>
                            <p className="text-[13px] text-site-muted">{c.role || "Lead"}</p>
                        </div>
                        {c.phone && (
                            <a
                                href={`tel:${c.phone}`}
                                aria-label={`Call ${c.name}`}
                                className="grid h-10 w-10 place-items-center rounded-full bg-site-fill text-site-ink transition-colors hover:bg-site-ink hover:text-white"
                            >
                                <Phone className="h-4 w-4" aria-hidden />
                            </a>
                        )}
                    </li>
                ))}
            </ul>
        </section>
    );
}

function Media({ data }: { data: ProgramData }) {
    if (data.media.length === 0 && !data.recordingUrl) return null;
    return (
        <section aria-labelledby="media-heading">
            <SectionHeading id="media-heading" kicker="From the event" title="Moments & media." />
            {data.recordingUrl && (
                <a
                    href={data.recordingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mb-4 inline-flex h-11 items-center rounded-full bg-site-ink px-6 text-[15px] font-medium text-white hover:bg-[#333336]"
                >
                    Watch the recording
                </a>
            )}
            {data.media.length > 0 && (
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {data.media.map((m, i) => (
                        <li key={`${m.url}-${i}`} className="relative aspect-square overflow-hidden rounded-site-media bg-site-wash">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={m.url} alt={m.caption || `${data.title} photo ${i + 1}`} className="h-full w-full object-cover" loading="lazy" />
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

/** Main column of the event detail page. */
export default function DetailContent({ data }: { data: ProgramData }) {
    return (
        <div className="flex flex-col gap-14 sm:gap-16">
            <AboutTabs data={data} />
            <Speakers data={data} />
            <Agenda data={data} />
            <Coordinators data={data} />
            <Media data={data} />
        </div>
    );
}
