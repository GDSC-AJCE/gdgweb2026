import type { ReactNode } from "react";
import { CalendarDays, Clock, MapPin, Users } from "lucide-react";
import { formatDateRange } from "@/lib/site/events";
import type { ProgramData } from "./types";

function formatLongDate(value?: string): string {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

function formatTime(data: ProgramData): string {
    if (data.time) return data.time;
    if (!data.date || !data.date.includes("T")) return "To be announced";
    const d = new Date(data.date);
    if (Number.isNaN(d.getTime())) return "To be announced";
    return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

function MetaCell({ icon, label, value, sub }: { icon: ReactNode; label: string; value: string; sub?: string }) {
    return (
        <div className="flex flex-col gap-2 bg-white p-5 sm:p-6">
            <dt className="site-kicker flex items-center gap-2 text-site-muted">
                {icon}
                {label}
            </dt>
            <dd className="text-[16px] font-semibold leading-6 text-site-ink">
                {value}
                {sub && <span className="mt-1 block text-[13px] font-normal text-site-body">{sub}</span>}
            </dd>
        </div>
    );
}

/** Hairline date / time / venue / organiser row under the hero. */
export default function DetailMeta({ data }: { data: ProgramData }) {
    const range = data.date ? formatDateRange(data.date, data.endDate) : "Date TBA";
    const deadline = data.regDate ? `Register by ${formatLongDate(data.regDate)}` : undefined;

    return (
        <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-site-card border border-site-line bg-site-line sm:grid-cols-2 lg:grid-cols-4">
            <MetaCell icon={<CalendarDays className="h-3.5 w-3.5" aria-hidden />} label="Date" value={range} sub={deadline} />
            <MetaCell icon={<Clock className="h-3.5 w-3.5" aria-hidden />} label="Time" value={formatTime(data)} />
            <MetaCell icon={<MapPin className="h-3.5 w-3.5" aria-hidden />} label="Venue" value={data.location} />
            <MetaCell
                icon={<Users className="h-3.5 w-3.5" aria-hidden />}
                label="Organiser"
                value={data.organizer}
                sub={`${capitalize(data.participationType || "solo")} · ${data.isPaid && data.paymentAmount > 0 ? `₹${data.paymentAmount}` : "Free"}`}
            />
        </dl>
    );
}
