"use client";

import { use, useEffect, useState } from "react";
import { notFound, useRouter } from "next/navigation";
import { doc, getDoc, collection, addDoc, query, where, getDocs, Timestamp } from "firebase/firestore";
import Link from "next/link";
import confetti from "canvas-confetti";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useDialog } from "@/context/DialogContext";
import LoadingSpinner from "@/components/LoadingSpinner";
import PageHero from "@/components/site/PageHero";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { categoryTagVariant, formatDateRange } from "@/lib/site/events";
import DetailMeta from "@/components/programs/detail/DetailMeta";
import DetailContent from "@/components/programs/detail/DetailContent";
import RegistrationPanel from "@/components/programs/detail/RegistrationPanel";
import RelatedEvents from "@/components/programs/detail/RelatedEvents";
import { LoginPrompt, RegistrationWizard } from "@/components/programs/detail/RegistrationDialogs";
import {
    isProgramRegistrationClosed,
    mapProgramDoc,
    type ProgramData,
    type RegistrationStep,
} from "@/components/programs/detail/types";

/* eslint-disable @typescript-eslint/no-explicit-any -- registration payloads are free-form (custom fields / team members) */

const PHASE_LABEL: Record<ProgramData["phase"], string> = {
    live: "Live now",
    upcoming: "Upcoming",
    past: "Past event",
};

export default function ProgramDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = use(params);
    const router = useRouter();
    const { user, userData, googleSignIn } = useAuth();
    const dialog = useDialog();

    const [data, setData] = useState<ProgramData | null>(null);
    const [eventId, setEventId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // Registration wizard
    const [showLoginPrompt, setShowLoginPrompt] = useState(false);
    const [showRegisterConfirm, setShowRegisterConfirm] = useState(false);
    const [registering, setRegistering] = useState(false);
    const [isRegistered, setIsRegistered] = useState(false);
    const [, setRegistrationSuccess] = useState(false);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);

    // Form inputs
    const [customFormValues, setCustomFormValues] = useState<Record<string, any>>({});
    const [customFormErrors, setCustomFormErrors] = useState<Record<string, string>>({});
    const [stepError, setStepError] = useState<string | null>(null);

    // Team registration inputs
    const [teamName, setTeamName] = useState("");
    const [teamMembers, setTeamMembers] = useState<any[]>([]);

    // Payment state
    const [paymentUpiId, setPaymentUpiId] = useState("");
    const [paymentUtr, setPaymentUtr] = useState("");

    const isTeamEvent = Boolean(data?.participationType === "team" || data?.teamConfig?.enabled);

    // Dynamic steps builder
    const steps: RegistrationStep[] = [];
    if (isTeamEvent) {
        steps.push("team_name");
        steps.push("team_members");
    }
    if (data?.customFields && data.customFields.length > 0) {
        steps.push("custom_form");
    }
    if (data?.isPaid && data?.paymentAmount > 0) {
        steps.push("payment");
    } else {
        steps.push("review");
    }

    const currentStepId: RegistrationStep = steps[currentStepIndex] || "review";
    const isLastStep = currentStepIndex === steps.length - 1;

    const isRegistrationClosed = (): boolean => isProgramRegistrationClosed(data);

    useEffect(() => {
        const loadData = async () => {
            try {
                const eventsRef = collection(db, "events");
                const q = query(eventsRef, where("slug", "==", slug));
                const querySnap = await getDocs(q);

                if (!querySnap.empty) {
                    const docSnap = querySnap.docs[0];
                    setEventId(docSnap.id);
                    setData(mapProgramDoc(docSnap.data()));
                } else {
                    const docRef = doc(db, "events", slug);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        setEventId(docSnap.id);
                        setData(mapProgramDoc(docSnap.data()));
                    } else {
                        setData(null);
                    }
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [slug]);

    useEffect(() => {
        const checkRegistration = async () => {
            if (!user || !eventId) return;
            try {
                const q = query(
                    collection(db, "events", eventId, "participants"),
                    where("userId", "==", user.uid)
                );
                const snap = await getDocs(q);
                setIsRegistered(!snap.empty);
            } catch (error) {
                console.error("Error checking registration:", error);
            }
        };
        checkRegistration();
    }, [user, eventId]);

    const handleRegister = () => {
        if (!eventId) return;

        if (isRegistrationClosed()) {
            dialog.alert("Registration for this event is closed.", "Notice");
            return;
        }

        if (data?.externalRegistrationUrl) {
            window.open(data.externalRegistrationUrl, "_blank");
            return;
        }

        if (data?.category === "execom_call") {
            router.push("/execom");
            return;
        }

        if (!user) {
            sessionStorage.setItem("registrationReturnUrl", window.location.pathname);
            setShowLoginPrompt(true);
            return;
        }

        if (isRegistered) {
            dialog.alert("You are already registered for this event!", "Notice");
            return;
        }

        setCustomFormValues({});
        setCustomFormErrors({});
        setTeamName("");

        const isTeam = data?.participationType === "team" || data?.teamConfig?.enabled;
        if (isTeam && data?.teamConfig) {
            const minTeammates = Math.max(0, (data.teamConfig.minMembers || 2) - 1);
            setTeamMembers(Array.from({ length: minTeammates }, () => ({})));
        } else {
            setTeamMembers([]);
        }

        setPaymentUpiId("");
        setPaymentUtr("");
        setCurrentStepIndex(0);
        setShowRegisterConfirm(true);
    };

    const handleNextStep = () => {
        setStepError(null);

        if (currentStepId === "team_name") {
            if (!teamName.trim()) {
                setCustomFormErrors({ teamName: "Team Name is required" });
                setStepError("Please provide a name for your team.");
                return;
            }
        } else if (currentStepId === "team_members") {
            const minAllowed = data?.teamConfig?.minMembers || 2;
            if (teamMembers.length + 1 < minAllowed) {
                setStepError(`Minimum ${minAllowed} members required.`);
                return;
            }
        } else if (currentStepId === "custom_form") {
            const errors: Record<string, string> = {};
            (data?.customFields || []).forEach((f: any) => {
                if (f.required && !customFormValues[f.id]) {
                    errors[f.id] = "This question is required";
                }
            });
            if (Object.keys(errors).length > 0) {
                setCustomFormErrors(errors);
                setStepError("Please answer all required questions.");
                return;
            }
        } else if (currentStepId === "payment") {
            if (!paymentUpiId.trim() || !paymentUtr.trim()) {
                setStepError("Please enter your UPI ID and payment reference / UTR number.");
                return;
            }
        }

        if (isLastStep) {
            confirmRegistration();
        } else {
            setCurrentStepIndex(prev => prev + 1);
        }
    };

    const confirmRegistration = async () => {
        if (!eventId || !user) return;
        setRegistering(true);

        try {
            const isTeam = Boolean(data?.participationType === "team" || data?.teamConfig?.enabled);
            const participantData: any = {
                userId: user.uid,
                name: user.displayName || userData?.displayName || "Anonymous",
                email: user.email,
                department: userData?.department || "",
                college: userData?.college || "",
                graduationYear: userData?.graduationYear || "",
                phoneNumber: userData?.phoneNumber || "",
                registeredAt: Timestamp.now(),
                customFormResponses: customFormValues,
                isTeamRegistration: isTeam,
                participationType: isTeam ? "team" : "solo",
                ...(isTeam ? {
                    teamName: teamName.trim(),
                    teamMembers: teamMembers,
                    teamSize: teamMembers.length + 1
                } : {})
            };

            if (data?.isPaid && data?.paymentAmount > 0) {
                participantData.paymentStatus = "pending_verification";
                participantData.paymentAmount = data.paymentAmount;
                participantData.paymentUpiId = paymentUpiId.trim();
                participantData.paymentUtr = paymentUtr.trim();
            }

            await addDoc(collection(db, "events", eventId, "participants"), participantData);
            setShowRegisterConfirm(false);
            setIsRegistered(true);
            setRegistrationSuccess(true);

            confetti({
                particleCount: 80,
                spread: 70,
                origin: { y: 0.6 },
                colors: ["#4285f4", "#34a853", "#fbbc04", "#ea4335"],
                disableForReducedMotion: true,
            });
        } catch (error) {
            console.error("Error registering:", error);
            dialog.alert("Failed to complete registration. Please try again.", "Error");
        } finally {
            setRegistering(false);
        }
    };

    if (loading) return <LoadingSpinner text="Loading event details..." />;
    if (!data) return notFound();

    const closed = isRegistrationClosed();
    const showRegisterCta = !isRegistered && !closed;

    return (
        <main className="bg-white">
            <PageHero
                kicker={`${PHASE_LABEL[data.phase]} · ${data.date ? formatDateRange(data.date, data.endDate) : "Date TBA"}`}
                title={<span className="block text-[44px] leading-[1.02] sm:text-[64px] lg:text-[80px]">{data.title}</span>}
                description={data.tagline}
            >
                {showRegisterCta ? (
                    <Button type="button" variant="blue" size="square" onClick={handleRegister} disabled={registering}>
                        {data.category === "execom_call" ? "Apply for Execom" : "Register now"}
                        <ArrowRight className="h-4 w-4" aria-hidden />
                    </Button>
                ) : (
                    <Badge variant={isRegistered ? "tag-green" : "tag-red"} className="h-11 px-5 text-[14px]">
                        {isRegistered ? "You're registered" : "Registration closed"}
                    </Badge>
                )}
                <Button asChild variant="frame" size="square" className="bg-white">
                    <Link href="/programs">
                        <ArrowLeft className="h-4 w-4" aria-hidden /> All events
                    </Link>
                </Button>
            </PageHero>

            <section className="bg-white pb-16 pt-10 sm:pb-24 sm:pt-12" aria-label="Event details">
                <div className="mx-auto w-full max-w-[1120px] px-4 sm:px-6">
                    <div className="site-rise mb-6 flex flex-wrap items-center gap-2">
                        {data.category && data.category !== "execom_call" && (
                            <Badge variant={categoryTagVariant(data.category)} className="capitalize">
                                {data.category}
                            </Badge>
                        )}
                        <Badge variant="tag-outline">{PHASE_LABEL[data.phase]}</Badge>
                        <Badge variant={isRegistered ? "tag-green" : closed ? "tag-red" : "tag-blue"}>
                            {isRegistered ? "Registered" : closed ? "Registration closed" : "Registration open"}
                        </Badge>
                    </div>

                    <div className="site-rise mb-12 sm:mb-16" style={{ animationDelay: "80ms" }}>
                        <DetailMeta data={data} />
                    </div>

                    <div className="grid items-start gap-12 lg:grid-cols-[1fr_360px] lg:gap-12">
                        <DetailContent data={data} />
                        <RegistrationPanel
                            data={data}
                            seed={slug || data.title}
                            isRegistered={isRegistered}
                            isClosed={closed}
                            registering={registering}
                            onRegister={handleRegister}
                        />
                    </div>
                </div>
            </section>

            <RelatedEvents excludeId={eventId} excludeSlug={slug} />

            <RegistrationWizard
                open={showRegisterConfirm}
                onClose={() => setShowRegisterConfirm(false)}
                data={data}
                steps={steps}
                currentStepIndex={currentStepIndex}
                currentStepId={currentStepId}
                isLastStep={isLastStep}
                stepError={stepError}
                registering={registering}
                teamName={teamName}
                onTeamNameChange={setTeamName}
                teamMembers={teamMembers}
                onTeamMembersChange={setTeamMembers}
                customFormValues={customFormValues}
                onCustomFormValuesChange={setCustomFormValues}
                customFormErrors={customFormErrors}
                paymentUpiId={paymentUpiId}
                onPaymentUpiIdChange={setPaymentUpiId}
                paymentUtr={paymentUtr}
                onPaymentUtrChange={setPaymentUtr}
                onBack={() => setCurrentStepIndex(prev => prev - 1)}
                onNext={handleNextStep}
            />

            <LoginPrompt
                open={showLoginPrompt}
                onClose={() => setShowLoginPrompt(false)}
                onSignIn={async () => {
                    await googleSignIn();
                    setShowLoginPrompt(false);
                }}
            />
        </main>
    );
}
