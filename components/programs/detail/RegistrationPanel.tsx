import { ArrowRight, CheckCircle2, FileText, MessageCircle } from "lucide-react";
import CreativeEventPoster from "@/components/programs/CreativeEventPoster";
import Mascot from "@/components/site/mascot/Mascot";
import { Button } from "@/components/ui/Button";
import type { ProgramData } from "./types";

interface RegistrationPanelProps {
    data: ProgramData;
    seed: string;
    isRegistered: boolean;
    isClosed: boolean;
    registering: boolean;
    onRegister: () => void;
}

const REGISTERED_LINES = ["Bring your laptop!", "Bring a friend, too.", "I'll be in the front row."];

function InfoRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-center justify-between gap-4 py-3 text-[14px]">
            <dt className="text-site-muted">{label}</dt>
            <dd className="max-w-[200px] truncate text-right font-semibold capitalize text-site-ink">{value}</dd>
        </div>
    );
}

/** Sticky poster + registration call-to-action card. Behaviour is driven by the page's handlers. */
export default function RegistrationPanel({ data, seed, isRegistered, isClosed, registering, onRegister }: RegistrationPanelProps) {
    const fee = data.isPaid && data.paymentAmount > 0 ? `₹${data.paymentAmount}` : "Free";

    return (
        <aside id="register" aria-label="Registration" className="flex scroll-mt-28 flex-col gap-3 lg:sticky lg:top-28">
            <div className="site-cells">
                <CreativeEventPoster
                    posterUrl={data.posterUrl}
                    title={data.title}
                    category={data.type || "Event"}
                    isClosed={isClosed}
                    seed={seed}
                    aspectRatio="video"
                    showBadges={false}
                />
            </div>

            <div className="site-card flex flex-col gap-5 p-6">
                <div>
                    <p className="site-kicker text-site-muted">Registration</p>
                    <p className="site-title mt-1 text-[24px] leading-tight">
                        {isRegistered ? "You're in." : isClosed ? "Registration closed." : "Save your seat."}
                    </p>
                </div>

                {isRegistered ? (
                    <div className="flex flex-col gap-3">
                        <Mascot
                            mood="cheer"
                            greeting="See you there!"
                            lines={REGISTERED_LINES}
                            className="mx-auto w-[190px]"
                        />
                        <p className="flex h-12 items-center justify-center gap-2 rounded-full bg-tag-green text-[14px] font-semibold text-site-ink">
                            <CheckCircle2 className="h-4 w-4 text-g-green" aria-hidden />
                            You are registered
                        </p>
                        {data.postRegistrationLink && (
                            <Button asChild variant="blue" size="square" className="w-full">
                                <a href={data.postRegistrationLink} target="_blank" rel="noopener noreferrer">
                                    <MessageCircle className="h-4 w-4" aria-hidden />
                                    <span className="truncate">{data.postRegistrationMessage || "Join Event Updates / WhatsApp Group"}</span>
                                </a>
                            </Button>
                        )}
                    </div>
                ) : isClosed ? (
                    <p className="flex h-12 items-center justify-center rounded-full bg-tag-red text-[14px] font-semibold text-site-ink">
                        Registration closed
                    </p>
                ) : (
                    <Button type="button" variant="blue" size="square-lg" onClick={onRegister} disabled={registering} className="w-full">
                        {data.category === "execom_call" ? "Apply for Execom" : "Register for event"}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </Button>
                )}

                <dl className="site-rows border-t border-site-line">
                    <InfoRow label="Participation" value={data.participationType || "Solo"} />
                    <InfoRow label="Access fee" value={fee} />
                    {data.location && <InfoRow label="Venue" value={data.location} />}
                </dl>

                {data.brochureUrl && (
                    <Button asChild variant="frame" size="square" className="w-full">
                        <a href={data.brochureUrl} target="_blank" rel="noopener noreferrer">
                            <FileText className="h-4 w-4" aria-hidden />
                            Download brochure
                        </a>
                    </Button>
                )}
            </div>
        </aside>
    );
}
