"use client";

import { use, useEffect, useRef, useState } from "react";
import { notFound, useRouter } from "next/navigation";
import { doc, getDoc, collection, addDoc, query, where, getDocs, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion, AnimatePresence } from "framer-motion";
import {
    ArrowLeftIcon,
    CheckCircleIcon,
    XMarkIcon,
    ShareIcon,
    DocumentTextIcon,
    PhoneIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useDialog } from "@/context/DialogContext";
import { MemberFieldsForm, CustomFieldsForm } from "@/components/CustomFormRenderer";
import DualUPIPayment from "@/components/DualUPIPayment";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import confetti from "canvas-confetti";
import CreativeEventPoster from "@/components/programs/CreativeEventPoster";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function ProgramDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = use(params);
    const router = useRouter();
    const { user, userData, googleSignIn } = useAuth();
    const dialog = useDialog();

    const [data, setData] = useState<any>(null);
    const [eventId, setEventId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("about");
    const mainRef = useRef<HTMLElement>(null);

    // Registration wizard
    const [showLoginPrompt, setShowLoginPrompt] = useState(false);
    const [showRegisterConfirm, setShowRegisterConfirm] = useState(false);
    const [registering, setRegistering] = useState(false);
    const [isRegistered, setIsRegistered] = useState(false);
    const [registrationSuccess, setRegistrationSuccess] = useState(false);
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
    const steps: string[] = [];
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

    const currentStepId = steps[currentStepIndex] || "review";
    const isLastStep = currentStepIndex === steps.length - 1;

    const isRegistrationClosed = (): boolean => {
        if (!data?.isEvent) return false;
        const now = new Date();
        if (data.regDate) {
            const regDeadline = new Date(data.regDate);
            if (!isNaN(regDeadline.getTime()) && now > regDeadline) return true;
        }
        if (data.date) {
            const eventDate = new Date(data.date);
            if (!isNaN(eventDate.getTime()) && now > eventDate) return true;
        }
        return false;
    };

    useEffect(() => {
        const loadData = async () => {
            try {
                const eventsRef = collection(db, "events");
                const q = query(eventsRef, where("slug", "==", slug));
                const querySnap = await getDocs(q);

                if (!querySnap.empty) {
                    const docSnap = querySnap.docs[0];
                    const ed = docSnap.data();
                    setEventId(docSnap.id);
                    setData({
                        category: ed.category,
                        title: ed.title,
                        tagline: ed.tagline,
                        content: ed.description,
                        date: ed.date,
                        regDate: ed.registrationLastDate,
                        posterUrl: ed.posterUrl,
                        location: ed.location || "Google Meet / Hybrid",
                        isEvent: true,
                        type: "Technical Session",
                        isPaid: ed.isPaid || false,
                        paymentAmount: ed.paymentAmount || 0,
                        upiId: ed.upiId || "",
                        paymentNote: ed.paymentNote || "",
                        rules: ed.rules,
                        prizepool: ed.prizepool,
                        sponsors: ed.sponsors,
                        collaborators: ed.collaborators,
                        featureFlags: ed.featureFlags,
                        customFields: ed.customFields || [],
                        participationType: ed.participationType || "solo",
                        teamConfig: ed.teamConfig || null,
                        postRegistrationLink: ed.postRegistrationLink || ed.whatsappUrl || ed.whatsappLink || ed.whatsappGroup || "",
                        postRegistrationMessage: ed.postRegistrationMessage || (ed.whatsappUrl || ed.whatsappLink || ed.whatsappGroup ? "Join Event WhatsApp Group" : ""),
                        externalRegistrationUrl: ed.externalRegistrationUrl || "",
                        isHidden: ed.isHidden || false,
                        coordinators: ed.coordinators || [],
                        brochureUrl: ed.brochureUrl || ""
                    });
                } else {
                    const docRef = doc(db, "events", slug);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        const ed = docSnap.data();
                        setEventId(docSnap.id);
                        setData({
                            category: ed.category,
                            title: ed.title,
                            tagline: ed.tagline,
                            content: ed.description,
                            date: ed.date,
                            regDate: ed.registrationLastDate,
                            posterUrl: ed.posterUrl,
                            location: ed.location || "Google Meet / Hybrid",
                            isEvent: true,
                            type: "Technical Session",
                            isPaid: ed.isPaid || false,
                            paymentAmount: ed.paymentAmount || 0,
                            upiId: ed.upiId || "",
                            paymentNote: ed.paymentNote || "",
                            rules: ed.rules,
                            prizepool: ed.prizepool,
                            sponsors: ed.sponsors,
                            collaborators: ed.collaborators,
                            featureFlags: ed.featureFlags,
                            customFields: ed.customFields || [],
                            participationType: ed.participationType || "solo",
                            teamConfig: ed.teamConfig || null,
                            postRegistrationLink: ed.postRegistrationLink || ed.whatsappUrl || ed.whatsappLink || ed.whatsappGroup || "",
                            postRegistrationMessage: ed.postRegistrationMessage || (ed.whatsappUrl || ed.whatsappLink || ed.whatsappGroup ? "Join Event WhatsApp Group" : ""),
                            externalRegistrationUrl: ed.externalRegistrationUrl || "",
                            isHidden: ed.isHidden || false,
                            coordinators: ed.coordinators || [],
                            brochureUrl: ed.brochureUrl || ""
                        });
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
                colors: ["#0078FE", "#1BC96F", "#FEE048", "#EF2E2D"],
                disableForReducedMotion: true,
            });
        } catch (error) {
            console.error("Error registering:", error);
            dialog.alert("Failed to complete registration. Please try again.", "Error");
        } finally {
            setRegistering(false);
        }
    };

    useEffect(() => {
        if (loading || !data || prefersReducedMotion() || !mainRef.current) return;
        const ctx = gsap.context(() => {
            gsap.from(".program-detail-reveal", {
                y: 20,
                opacity: 0,
                duration: 0.65,
                stagger: 0.07,
                ease: "power3.out",
                clearProps: "transform",
            });
        }, mainRef);
        return () => ctx.revert();
    }, [loading, data]);

    if (loading) return <LoadingSpinner text="Loading event details..." />;
    if (!data) return notFound();

    return (
        <main ref={mainRef} className="min-h-screen bg-[#FFFFFF] gdg-grid-bg text-[#010203] relative overflow-hidden pb-32">
            <section className="relative z-10 max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-12 sm:pt-16">
                <Link href="/programs" className="program-detail-reveal inline-flex items-center gap-2 text-xs font-mono text-[#52525B] hover:text-[#010203] transition-colors mb-8 group">
                    <ArrowLeftIcon className="w-3.5 h-3.5 transform group-hover:-translate-x-1 transition-transform" />
                    Back to All Events
                </Link>

                <div className="grid lg:grid-cols-[1fr_380px] gap-8 lg:gap-12 items-start">
                    {/* Left Column: Details */}
                    <div className="space-y-8">
                        <div className="program-detail-reveal">
                            <div className="flex items-center gap-2 mb-4">
                                <span className="px-3.5 py-1 rounded-full bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] text-xs font-mono font-medium text-[#0078FE]">
                                    {data.type}
                                </span>
                                <span className={`px-3.5 py-1 rounded-full border text-[10px] font-mono font-bold uppercase tracking-wider ${
                                    isRegistered
                                        ? "bg-[#1BC96F]/10 border-[#1BC96F]/30 text-[#1BC96F]"
                                        : isRegistrationClosed()
                                            ? "bg-[#EF2E2D]/10 border-[#EF2E2D]/30 text-[#EF2E2D]"
                                            : "bg-[#0078FE]/10 border-[#0078FE]/30 text-[#0078FE]"
                                }`}>
                                    {isRegistered ? "Registered" : isRegistrationClosed() ? "Closed" : "Open"}
                                </span>
                            </div>

                            <h1 className="text-3xl sm:text-5xl font-bold text-[#010203] tracking-[-0.04em] leading-[1.06]">
                                {data.title}
                            </h1>

                            <div className="flex flex-wrap items-center gap-5 text-xs text-[#52525B] mt-4 font-mono">
                                {data.date && (
                                    <div className="flex items-center gap-1.5">
                                        <Calendar className="w-4 h-4 text-[#0078FE]" />
                                        <span>Date: <span className="text-[#010203] font-semibold">{data.date}</span></span>
                                    </div>
                                )}
                                {data.regDate && (
                                    <div className="flex items-center gap-1.5">
                                        <Clock className="w-4 h-4 text-[#EF2E2D]" />
                                        <span>Deadline: <span className="text-[#010203] font-semibold">{data.regDate}</span></span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="program-detail-reveal flex items-center gap-1 p-1.5 bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-full w-fit shadow-xs">
                            <button
                                type="button"
                                onClick={() => setActiveTab("about")}
                                className={`px-5 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                                    activeTab === "about"
                                        ? "bg-[#010203] text-[#FFFFFF] shadow-xs"
                                        : "text-[#010203] hover:bg-[#F7F8FA]"
                                }`}
                            >
                                Overview
                            </button>
                            {data.featureFlags?.rules && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab("rules")}
                                    className={`px-5 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                                        activeTab === "rules"
                                            ? "bg-[#010203] text-[#FFFFFF] shadow-xs"
                                            : "text-[#010203] hover:bg-[#F7F8FA]"
                                    }`}
                                >
                                    Guidelines
                                </button>
                            )}
                            {data.featureFlags?.prizepool && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab("prizepool")}
                                    className={`px-5 py-2 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                                        activeTab === "prizepool"
                                            ? "bg-[#010203] text-[#FFFFFF] shadow-xs"
                                            : "text-[#010203] hover:bg-[#F7F8FA]"
                                    }`}
                                >
                                    Prizes
                                </button>
                            )}
                        </div>

                        {/* Tab Content */}
                        <div className="program-detail-reveal bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-[32px] p-6 sm:p-8 shadow-xs">
                            {activeTab === "about" && (
                                <div className="space-y-6">
                                    {data.tagline && (
                                        <p className="text-base text-[#010203] italic border-l-2 border-[#0078FE] pl-4 py-1">
                                            "{data.tagline}"
                                        </p>
                                    )}
                                    <div className="prose prose-sm max-w-none text-[#010203] leading-relaxed">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                            {data.content}
                                        </ReactMarkdown>
                                    </div>

                                    {data.coordinators && data.coordinators.length > 0 && (
                                        <div className="pt-6 border-t border-[rgba(1,2,3,0.12)]">
                                            <h4 className="text-xs font-mono font-bold text-[#52525B] uppercase tracking-wider mb-4">
                                                Event Leads & Coordinators
                                            </h4>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {data.coordinators.map((c: any, idx: number) => (
                                                    <div key={idx} className="p-3.5 rounded-2xl bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] flex items-center justify-between">
                                                        <div>
                                                            <p className="text-xs font-bold text-[#010203]">{c.name}</p>
                                                            <p className="text-[11px] font-mono text-[#52525B]">{c.role || "Lead"}</p>
                                                        </div>
                                                        {c.phone && (
                                                            <a href={`tel:${c.phone}`} className="p-2 rounded-xl bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] hover:border-[#0078FE] text-[#0078FE] transition-colors">
                                                                <PhoneIcon className="w-3.5 h-3.5" />
                                                            </a>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === "rules" && (
                                <div className="prose prose-sm max-w-none text-[#010203]">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {data.rules || "Guidelines and conduct policy apply to all registered attendees."}
                                    </ReactMarkdown>
                                </div>
                            )}

                            {activeTab === "prizepool" && (
                                <div className="prose prose-sm max-w-none text-[#010203]">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {data.prizepool || "Certificates of completion and community credits awarded to active participants."}
                                    </ReactMarkdown>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Sticky Action Card */}
                    <div className="program-detail-reveal sticky top-28 space-y-4">
                        {/* Creative Poster */}
                        <div className="rounded-[28px] overflow-hidden border border-[rgba(1,2,3,0.12)] shadow-xs bg-[#FFFFFF]">
                            <CreativeEventPoster
                                posterUrl={data.posterUrl}
                                title={data.title}
                                category={data.type || "Event"}
                                isClosed={isRegistrationClosed()}
                                seed={slug || data.title}
                                aspectRatio="video"
                                showBadges={false}
                            />
                        </div>

                        <div className="p-6 rounded-[28px] bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] space-y-5 shadow-xs">
                            {/* Action Button */}
                            {isRegistered ? (
                                <div className="space-y-3">
                                    <div className="w-full py-3 bg-[#1BC96F]/10 border border-[#1BC96F]/30 text-[#1BC96F] font-mono font-semibold rounded-full text-center flex items-center justify-center gap-2 text-xs tracking-wide">
                                        <CheckCircleIcon className="w-4 h-4" />
                                        YOU ARE REGISTERED
                                    </div>
                                    {data.postRegistrationLink && (
                                        <a
                                            href={data.postRegistrationLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full py-3 px-4 bg-[#010203] hover:bg-[#0078FE] text-[#FFFFFF] font-semibold rounded-full text-center flex items-center justify-center gap-2 text-xs transition-colors shadow-xs"
                                        >
                                            <ShareIcon className="w-3.5 h-3.5" />
                                            {data.postRegistrationMessage || "Join Event Updates / WhatsApp Group"}
                                        </a>
                                    )}
                                </div>
                            ) : isRegistrationClosed() ? (
                                <div className="w-full py-3 bg-[#EF2E2D]/10 border border-[#EF2E2D]/30 text-[#EF2E2D] font-mono font-semibold rounded-full text-center text-xs">
                                    REGISTRATION CLOSED
                                </div>
                            ) : (
                                <Button
                                    type="button"
                                    onClick={handleRegister}
                                    disabled={registering}
                                    size="lg"
                                    className="w-full py-3.5 bg-[#010203] hover:bg-[#0078FE] text-[#FFFFFF] font-semibold text-xs rounded-full transition-all shadow-xs flex items-center justify-center gap-2 group"
                                >
                                    <span>{data.category === "execom_call" ? "APPLY FOR EXECOM" : "REGISTER FOR EVENT"}</span>
                                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </Button>
                            )}

                            {/* Key Information */}
                            <div className="space-y-3 pt-3 border-t border-[rgba(1,2,3,0.12)] text-xs">
                                <div className="flex justify-between items-center">
                                    <span className="font-mono text-[#52525B]">Participation</span>
                                    <span className="text-[#010203] font-semibold capitalize">{data.participationType || "Solo"}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="font-mono text-[#52525B]">Access Fee</span>
                                    <span className="font-mono text-[#010203] font-bold">
                                        {data.isPaid && data.paymentAmount > 0 ? `₹${data.paymentAmount}` : "Free"}
                                    </span>
                                </div>
                                {data.location && (
                                    <div className="flex justify-between items-center">
                                        <span className="font-mono text-[#52525B]">Venue</span>
                                        <span className="text-[#010203] font-medium truncate max-w-[180px]">{data.location}</span>
                                    </div>
                                )}
                            </div>

                            {data.brochureUrl && (
                                <a
                                    href={data.brochureUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-[rgba(1,2,3,0.12)] hover:bg-[#F7F8FA] text-xs font-semibold text-[#010203] transition-colors"
                                >
                                    <DocumentTextIcon className="w-3.5 h-3.5" />
                                    Download Brochure
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Registration Wizard Dialog */}
            <AnimatePresence>
                {showRegisterConfirm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Event registration">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowRegisterConfirm(false)} className="absolute inset-0 bg-[#010203]/60 backdrop-blur-md" />
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-[32px] p-6 sm:p-8 max-w-lg w-full shadow-xl z-10 max-h-[90vh] flex flex-col">
                            {/* Wizard Header */}
                            <div className="flex items-center justify-between pb-4 border-b border-[rgba(1,2,3,0.12)]">
                                <div>
                                    <span className="text-[10px] font-mono font-semibold text-[#0078FE] uppercase">Step {currentStepIndex + 1} of {steps.length}</span>
                                    <h3 className="text-base font-bold text-[#010203] tracking-tight mt-0.5">
                                        {currentStepId === "team_name" && "Team Registration"}
                                        {currentStepId === "team_members" && "Add Teammates"}
                                        {currentStepId === "custom_form" && "Attendee Survey"}
                                        {currentStepId === "payment" && "UPI Registration Fee"}
                                        {currentStepId === "review" && "Confirm Details"}
                                    </h3>
                                </div>
                                <button type="button" aria-label="Close registration dialog" onClick={() => setShowRegisterConfirm(false)} className="p-1.5 rounded-full text-[#52525B] hover:text-[#010203] hover:bg-[#F7F8FA] cursor-pointer transition-colors">
                                    <XMarkIcon className="w-5 h-5" />
                                </button>
                            </div>

                            {stepError && (
                                <div className="mt-4 p-3 rounded-xl bg-[#EF2E2D]/10 border border-[#EF2E2D]/25 text-[#EF2E2D] text-xs font-medium">
                                    {stepError}
                                </div>
                            )}

                            {/* Wizard Body */}
                            <div className="flex-1 overflow-y-auto py-6 space-y-4">
                                {currentStepId === "team_name" && (
                                    <div className="space-y-2.5">
                                        <label htmlFor="team-name-input" className="text-xs font-semibold text-[#010203] block">Team Name *</label>
                                        <Input
                                            id="team-name-input"
                                            type="text"
                                            value={teamName}
                                            onChange={e => setTeamName(e.target.value)}
                                            placeholder="e.g. Google Cloud Architects"
                                            className="bg-[#F7F8FA] border-[rgba(1,2,3,0.12)] text-[#010203] text-xs focus-visible:border-[#0078FE] focus-visible:bg-[#FFFFFF]"
                                        />
                                    </div>
                                )}

                                {currentStepId === "team_members" && (
                                    <div className="space-y-4">
                                        <MemberFieldsForm
                                            member={teamMembers[0] || {}}
                                            index={0}
                                            memberFields={data?.teamConfig?.memberFields || []}
                                            onChange={(fieldId, val) => {
                                                const updated = [...teamMembers];
                                                updated[0] = { ...(updated[0] || {}), [fieldId]: val };
                                                setTeamMembers(updated);
                                            }}
                                            errors={customFormErrors}
                                        />
                                    </div>
                                )}

                                {currentStepId === "custom_form" && (
                                    <CustomFieldsForm
                                        fields={data?.customFields || []}
                                        values={customFormValues}
                                        onChange={setCustomFormValues}
                                        errors={customFormErrors}
                                    />
                                )}

                                {currentStepId === "payment" && (
                                    <div className="space-y-4">
                                        <DualUPIPayment amount={data?.paymentAmount || 0} payeeName={data?.title || "GDG Event"} />
                                        <div className="space-y-3 pt-3">
                                            <div>
                                                <label htmlFor="payment-upi-input" className="text-xs text-[#010203] font-medium block mb-1.5">Your UPI ID *</label>
                                                <Input
                                                    id="payment-upi-input"
                                                    type="text"
                                                    value={paymentUpiId}
                                                    onChange={e => setPaymentUpiId(e.target.value)}
                                                    placeholder="user@upi"
                                                    className="bg-[#F7F8FA] border-[rgba(1,2,3,0.12)] text-xs text-[#010203] font-mono focus-visible:border-[#0078FE] focus-visible:bg-[#FFFFFF]"
                                                />
                                            </div>
                                            <div>
                                                <label htmlFor="payment-utr-input" className="text-xs text-[#010203] font-medium block mb-1.5">12-Digit UTR / Transaction ID *</label>
                                                <Input
                                                    id="payment-utr-input"
                                                    type="text"
                                                    value={paymentUtr}
                                                    onChange={e => setPaymentUtr(e.target.value)}
                                                    placeholder="12 digit UTR from payment app"
                                                    className="bg-[#F7F8FA] border-[rgba(1,2,3,0.12)] text-xs text-[#010203] font-mono focus-visible:border-[#0078FE] focus-visible:bg-[#FFFFFF]"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {currentStepId === "review" && (
                                    <div className="p-4 rounded-2xl bg-[#F7F8FA] border border-[rgba(1,2,3,0.12)] space-y-2 text-xs">
                                        <p className="text-[#52525B]">Review your registration details for <strong className="text-[#010203]">{data?.title}</strong>.</p>
                                        <p className="text-[#52525B]">Ticket Type: <span className="text-[#1BC96F] font-mono font-semibold">{data?.isPaid ? `Paid (₹${data.paymentAmount})` : "Complimentary Access"}</span></p>
                                    </div>
                                )}
                            </div>

                            {/* Wizard Footer */}
                            <div className="flex items-center justify-between pt-4 border-t border-[rgba(1,2,3,0.12)]">
                                {currentStepIndex > 0 ? (
                                    <Button type="button" variant="ghost" onClick={() => setCurrentStepIndex(prev => prev - 1)} className="px-4 py-2 text-xs text-[#52525B] hover:text-[#010203]">
                                        Back
                                    </Button>
                                ) : <div />}
                                <Button
                                    type="button"
                                    onClick={handleNextStep}
                                    disabled={registering}
                                    className="px-6 py-2.5 rounded-full bg-[#010203] hover:bg-[#0078FE] text-[#FFFFFF] text-xs font-semibold shadow-xs"
                                >
                                    {registering ? "Registering..." : isLastStep ? "Complete Registration" : "Next"}
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Login Prompt Dialog */}
            <AnimatePresence>
                {showLoginPrompt && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Sign in required">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowLoginPrompt(false)} className="absolute inset-0 bg-[#010203]/60 backdrop-blur-md" />
                        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative bg-[#FFFFFF] border border-[rgba(1,2,3,0.12)] rounded-[32px] p-6 max-w-sm w-full text-center space-y-4 shadow-xl">
                            <h3 className="text-lg font-bold text-[#010203]">Sign In Required</h3>
                            <p className="text-xs text-[#52525B]">Sign in with your Google Account to secure your registration.</p>
                            <Button
                                type="button"
                                onClick={async () => {
                                    await googleSignIn();
                                    setShowLoginPrompt(false);
                                }}
                                className="w-full py-2.5 bg-[#010203] hover:bg-[#0078FE] text-[#FFFFFF] font-semibold text-xs rounded-full shadow-xs"
                            >
                                Sign in with Google
                            </Button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </main>
    );
}
