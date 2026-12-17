"use client";

import React, { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, addDoc, Timestamp, doc, getDoc } from "firebase/firestore";
import {
    ArrowRight,
    User,
    CalendarClock,
    ChevronDown,
    AlertCircle
} from "lucide-react";
import confetti from "canvas-confetti";
import { useAuth } from "@/context/AuthContext";
import PageVisibilityGuard from "@/components/PageVisibilityGuard";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";
import CustomFormRenderer from "@/components/CustomFormRenderer";
import { resolveName } from "@/lib/utils";
import { GDG_EXECOM_2026 } from "@/lib/data/TeamData";
import CustomImageUploader from "@/components/ui/CustomImageUploader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import {
    ExecomClosed,
    ExecomLoading,
    ExecomShell,
    ExecomSignIn,
    ExecomSubmitted,
} from "@/components/team/execom/ExecomStates";

export default function ExecomPage() {
    const { user, userData, loading: authLoading, googleSignIn } = useAuth();
    const { isSectionEnabled } = useSiteVisibility();
    
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const [formValues, setFormValues] = useState<Record<string, any>>({});
    const [errors, setErrors] = useState<Record<string, string>>({});
    
    const [applicantProfile, setApplicantProfile] = useState({
        name: "",
        email: "",
        phone: "",
        department: "CSE",
        semester: "S4",
        college: "Amal Jyothi College of Engineering",
        photoURL: "",
    });

    useEffect(() => {
        if (user) {
            const knownMember = GDG_EXECOM_2026.find(
                (m) => m.email?.toLowerCase().trim() === user.email?.toLowerCase().trim()
            );

            // Filter out institutional or chapter default names
            const isGeneric = (val?: string | null) =>
                Boolean(
                    val &&
                    (val.toLowerCase().includes("developers group") ||
                     val.toLowerCase().includes("gdsc") ||
                     val.toLowerCase() === "applicant" ||
                     val.toLowerCase() === "member")
                );

            const authName = user.displayName && !isGeneric(user.displayName) ? user.displayName : "";
            const provName = user.providerData?.[0]?.displayName && !isGeneric(user.providerData[0].displayName) ? user.providerData[0].displayName : "";

            const detectedName = resolveName(
                userData?.name && !isGeneric(userData.name) ? userData.name : "",
                userData?.displayName && !isGeneric(userData.displayName) ? userData.displayName : authName || provName,
                userData?.fullName && !isGeneric(userData.fullName) ? userData.fullName : "",
                user.email,
                knownMember?.name || ""
            );

            setApplicantProfile((prev) => ({
                ...prev,
                name: prev.name && !isGeneric(prev.name) ? prev.name : (detectedName !== "Applicant" ? detectedName : ""),
                email: user.email || prev.email,
                phone: prev.phone || userData?.phoneNumber || userData?.phone || "",
                department: prev.department && prev.department !== "CSE" ? prev.department : (userData?.department || userData?.dept || knownMember?.dept || "CSE"),
                semester: prev.semester && prev.semester !== "S4" ? prev.semester : (userData?.semester || userData?.sem || "S4"),
                college: userData?.college || "Amal Jyothi College of Engineering",
                photoURL: prev.photoURL || userData?.photoURL || userData?.avatarUrl || user.photoURL || "",
            }));
        }
    }, [user, userData]);
    
    const [driveSettings, setDriveSettings] = useState<{ isOpen: boolean; title: string; description: string; deadline: string; fields?: any[] } | null>(null);
    const [loadingSettings, setLoadingSettings] = useState(true);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const docRef = doc(db, "settings", "execomRecruitment");
                const snap = await getDoc(docRef);
                if (snap.exists()) {
                    setDriveSettings(snap.data() as any);
                } else {
                    setDriveSettings({ isOpen: false, title: "Recruitment Closed", description: "We are not accepting applications at this time.", deadline: "" });
                }
            } catch (err) {
                console.error("Error fetching drive settings:", err);
                setDriveSettings({ isOpen: false, title: "Error", description: "Could not load recruitment details.", deadline: "" });
            } finally {
                setLoadingSettings(false);
            }
        };
        fetchSettings();
    }, []);

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!applicantProfile.name.trim()) {
            newErrors.name = "Full name is required.";
        }
        if (!applicantProfile.phone.trim()) {
            newErrors.phone = "Phone number is required.";
        }

        if (driveSettings?.fields) {
            driveSettings.fields.forEach(field => {
                if (field.required) {
                    const val = formValues[field.id];
                    if (val === undefined || val === null || val === "" || (Array.isArray(val) && val.length === 0)) {
                        newErrors[field.id] = `${field.label || "This field"} is required.`;
                    }
                }
            });
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;
        if (!user) return;
        
        setSubmitting(true);

        try {
            const candidateName = applicantProfile.name.trim();
            const candidatePhone = applicantProfile.phone.trim();
            const candidateEmail = user.email || applicantProfile.email;
            const candidateDept = applicantProfile.department;
            const candidateSem = applicantProfile.semester;
            const candidatePhoto = (applicantProfile.photoURL || "").trim() || user.photoURL || "";

            await addDoc(collection(db, "execomApplications"), {
                userId: user.uid,
                name: candidateName,
                fullName: candidateName,
                displayName: candidateName,
                email: candidateEmail,
                phone: candidatePhone,
                phoneNumber: candidatePhone,
                semester: candidateSem,
                department: candidateDept,
                college: applicantProfile.college,
                photoURL: candidatePhoto,
                
                // Custom answers
                answers: formValues,
                
                status: "pending",
                submittedAt: Timestamp.now(),
            });

            // Also sync profile to users/{uid} so user profile details are remembered (never overwrite super admin)
            const userEmail = (user.email || "").toLowerCase().trim();
            if (userEmail !== "dsc@amaljyothi.ac.in" && userEmail !== "karthiksambhu123@gmail.com") {
                try {
                    const { setDoc: setFirestoreDoc } = await import("firebase/firestore");
                    await setFirestoreDoc(doc(db, "users", user.uid), {
                        name: candidateName,
                        displayName: candidateName,
                        fullName: candidateName,
                        phoneNumber: candidatePhone,
                        department: candidateDept,
                        semester: candidateSem,
                        college: applicantProfile.college,
                        photoURL: candidatePhoto,
                    }, { merge: true });
                } catch (syncErr) {
                    console.warn("Could not sync user profile:", syncErr);
                }
            }

            setSubmitted(true);
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
                colors: ["#0078FE", "#1BC96F", "#FEE048", "#EF2E2D"],
                disableForReducedMotion: true,
            });
        } catch (err) {
            console.error("Error saving Execom application:", err);
            setErrors({ submit: "Failed to submit application. Please try again." });
        } finally {
            setSubmitting(false);
        }
    };

    if (loadingSettings || authLoading) {
        return <ExecomLoading />;
    }

    if (!driveSettings?.isOpen) {
        return <ExecomClosed title={driveSettings?.title} description={driveSettings?.description} />;
    }

    if (!isSectionEnabled("execom", "applicationPortal")) {
        return <PageVisibilityGuard pageId="execom" sectionId="applicationPortal">{null}</PageVisibilityGuard>;
    }

    if (!user) {
        return <ExecomSignIn onSignIn={googleSignIn} />;
    }

    const deadlineLabel = driveSettings.deadline
        ? new Date(driveSettings.deadline).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
        : null;
    const fallbackAvatar = user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${user.email}`;

    return (
        <ExecomShell
            title={driveSettings.title}
            description={driveSettings.description}
            meta={
                deadlineLabel ? (
                    <span className="site-kicker inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-site-ink">
                        <CalendarClock className="h-3.5 w-3.5 text-g-red" aria-hidden />
                        Deadline · {deadlineLabel}
                    </span>
                ) : undefined
            }
        >
            <div className="site-card mx-auto max-w-[760px] p-6 sm:p-10">
                {submitted ? (
                    <ExecomSubmitted />
                ) : (
                    <div className={FORM_SQUARE}>
                        {/* Applicant Information Form */}
                        <section aria-labelledby="candidate-heading">
                            <div className="flex items-center gap-4 border-b border-site-line pb-5">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={(applicantProfile.photoURL || "").trim() || fallbackAvatar}
                                    alt=""
                                    className="h-12 w-12 shrink-0 rounded-full object-cover"
                                    onError={(e) => {
                                        e.currentTarget.src = fallbackAvatar;
                                    }}
                                />
                                <div className="min-w-0">
                                    <p className="site-kicker text-site-muted">Section 01</p>
                                    <h2 id="candidate-heading" className="site-title flex items-center gap-2 text-[22px] leading-tight">
                                        <User className="h-5 w-5 text-g-blue" aria-hidden />
                                        Candidate profile
                                    </h2>
                                    <p className="text-[13px] text-site-body">Verify your contact, academic, and profile details.</p>
                                </div>
                            </div>

                            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="execom-name" className={LABEL}>
                                        <span>Full Name</span>
                                        <span className={REQUIRED}>Required</span>
                                    </Label>
                                    <Input
                                        id="execom-name"
                                        type="text"
                                        value={applicantProfile.name}
                                        onChange={(e) => {
                                            setApplicantProfile({ ...applicantProfile, name: e.target.value });
                                            if (errors.name) setErrors({ ...errors, name: "" });
                                        }}
                                        placeholder="Your full name"
                                        error={Boolean(errors.name)}
                                        aria-invalid={Boolean(errors.name)}
                                        className={INPUT}
                                    />
                                    {errors.name && <p className={ERROR_TEXT}>{errors.name}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="execom-email" className={LABEL}>Email Address</Label>
                                    <Input id="execom-email" type="email" value={user.email || ""} disabled className={INPUT} />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="execom-phone" className={LABEL}>
                                        <span>Phone / WhatsApp</span>
                                        <span className={REQUIRED}>Required</span>
                                    </Label>
                                    <Input
                                        id="execom-phone"
                                        type="tel"
                                        value={applicantProfile.phone}
                                        onChange={(e) => {
                                            setApplicantProfile({ ...applicantProfile, phone: e.target.value });
                                            if (errors.phone) setErrors({ ...errors, phone: "" });
                                        }}
                                        placeholder="+91 XXXXX XXXXX"
                                        error={Boolean(errors.phone)}
                                        aria-invalid={Boolean(errors.phone)}
                                        className={INPUT}
                                    />
                                    {errors.phone && <p className={ERROR_TEXT}>{errors.phone}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="execom-dept" className={LABEL}>Department / Branch</Label>
                                    <div className="relative">
                                        <select
                                            id="execom-dept"
                                            value={applicantProfile.department}
                                            onChange={(e) => setApplicantProfile({ ...applicantProfile, department: e.target.value })}
                                            className={SELECT}
                                        >
                                            <option value="CSE">Computer Science & Engineering (CSE)</option>
                                            <option value="IT">Information Technology (IT)</option>
                                            <option value="ECE">Electronics & Communication (ECE)</option>
                                            <option value="EEE">Electrical & Electronics (EEE)</option>
                                            <option value="ME">Mechanical Engineering (ME)</option>
                                            <option value="CE">Civil Engineering (CE)</option>
                                            <option value="AI & DS">Artificial Intelligence & Data Science</option>
                                            <option value="MCA">Computer Applications (MCA)</option>
                                        </select>
                                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-site-muted" aria-hidden />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="execom-sem" className={LABEL}>Current Semester</Label>
                                    <div className="relative">
                                        <select
                                            id="execom-sem"
                                            value={applicantProfile.semester}
                                            onChange={(e) => setApplicantProfile({ ...applicantProfile, semester: e.target.value })}
                                            className={SELECT}
                                        >
                                            {["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8"].map((sem) => (
                                                <option key={sem} value={sem}>{sem}</option>
                                            ))}
                                        </select>
                                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-site-muted" aria-hidden />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="execom-college" className={LABEL}>College</Label>
                                    <Input id="execom-college" type="text" value={applicantProfile.college} disabled className={INPUT} />
                                </div>

                                <div className="pt-2 sm:col-span-2">
                                    <CustomImageUploader
                                        value={applicantProfile.photoURL}
                                        onChange={(url) => setApplicantProfile({ ...applicantProfile, photoURL: url })}
                                        folder="execom_applicants"
                                        fallbackUrl={fallbackAvatar}
                                        label="Profile Photo / Custom Avatar"
                                        description="Upload a custom photo or leave empty to use your Gmail profile photo."
                                        allowUrlToggle={true}
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Custom Form Questions */}
                        <section aria-labelledby="questions-heading" className="mt-10">
                            <div className="border-b border-site-line pb-4">
                                <p className="site-kicker text-site-muted">Section 02</p>
                                <h2 id="questions-heading" className="site-title text-[22px] leading-tight">Application questionnaire</h2>
                                <p className="text-[13px] text-site-body">Please respond thoughtfully to help us evaluate your nomination.</p>
                            </div>
                            <div className="mt-6">
                                {driveSettings.fields && driveSettings.fields.length > 0 ? (
                                    <CustomFormRenderer
                                        fields={driveSettings.fields}
                                        values={formValues}
                                        onChange={setFormValues}
                                        errors={errors}
                                    />
                                ) : (
                                    <p className="rounded-site-media border border-dashed border-site-ink/25 px-5 py-6 text-center text-[14px] text-site-body">
                                        No additional questions configured for this drive. You may submit your nomination directly.
                                    </p>
                                )}
                            </div>
                        </section>

                        {errors.submit && (
                            <div role="alert" className="mt-6 flex items-center gap-2 rounded-site-control bg-tag-red/60 p-3.5 text-[13px] text-site-ink">
                                <AlertCircle className="h-4 w-4 shrink-0 text-g-red" aria-hidden />
                                <span>{errors.submit}</span>
                            </div>
                        )}

                        <div className="mt-8 flex items-center justify-end border-t border-site-line pt-6">
                            <Button
                                type="button"
                                variant="blue"
                                size="square-lg"
                                onClick={handleSubmit}
                                disabled={submitting}
                            >
                                {submitting ? "Submitting..." : "Submit Execom Application"}
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </ExecomShell>
    );
}

const LABEL = "flex items-center justify-between text-[13px] font-medium text-site-ink";
const REQUIRED = "site-kicker text-[10px] text-g-red";
const ERROR_TEXT = "text-[12px] font-medium text-g-red";
const INPUT =
    "rounded-site-control border-site-line bg-white shadow-none focus-visible:border-site-ink focus-visible:ring-2 focus-visible:ring-g-blue/30 disabled:bg-site-wash disabled:text-site-body";
const SELECT =
    "flex h-11 w-full cursor-pointer appearance-none rounded-site-control border border-site-line bg-white px-4 py-2 pr-10 text-sm text-site-ink transition-colors hover:border-site-ink/40 focus-visible:border-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-blue/30";
/** Squares off the rounded controls rendered by the shared form/uploader components. */
const FORM_SQUARE =
    "[&_input]:rounded-site-control [&_select]:rounded-site-control [&_textarea]:rounded-site-control";
