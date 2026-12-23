"use client";

import { useState, type KeyboardEvent } from "react";
import { doc, setDoc, collectionGroup, query, where, getDocs, updateDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { User, updateProfile, signOut } from "firebase/auth";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { normalizeUrl, toTitleCase, cn } from "@/lib/utils";
import { isAdminEmail } from "@/lib/constants";
import { FaGithub, FaLinkedin, FaInstagram, FaGlobe } from "react-icons/fa6";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  GraduationCap,
  LogOut,
  Phone,
  Sparkles,
} from "lucide-react";
import GDGLogoMark from "./ui/GDGLogoMark";
import { useAuth } from "@/context/AuthContext";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import Portrait from "@/components/site/Portrait";
import SkyClouds from "@/components/site/play/SkyClouds";
import CloudBank from "@/components/site/play/CloudBank";
import Mascot from "@/components/site/mascot/Mascot";

type OnboardingStep = "welcome" | "campus" | "academic" | "links" | "review";

const STEPS: { id: OnboardingStep; label: string; color: string }[] = [
  { id: "welcome", label: "Identity", color: "bg-g-blue" },
  { id: "campus", label: "Campus", color: "bg-g-red" },
  { id: "academic", label: "Academics", color: "bg-g-yellow" },
  { id: "links", label: "Links", color: "bg-g-green" },
  { id: "review", label: "Launch", color: "bg-g-blue" },
];

const DEPARTMENTS = [
  { value: "Computer Science & Engineering", short: "CSE" },
  { value: "Information Technology", short: "IT" },
  { value: "Artificial Intelligence and Data Science", short: "AI & DS" },
  { value: "Electronics and Communication Engineering", short: "ECE" },
  { value: "Electrical and Electronics Engineering", short: "EEE" },
  { value: "Mechanical Engineering", short: "ME" },
  { value: "Civil Engineering", short: "CE" },
  { value: "Chemical Engineering", short: "CHE" },
  { value: "BCA / MCA", short: "BCA / MCA" },
  { value: "Other", short: "Other" },
];

const GRAD_YEARS = ["2025", "2026", "2027", "2028", "2029", "2030"];

const MASCOT_TIPS: Record<OnboardingStep, string[]> = {
  welcome: ["Welcome to GDG AJCE!", "Let's set up your chapter pass."],
  campus: ["Amal Jyothi represent!", "We use WhatsApp for event alerts."],
  academic: ["Pick your branch & batch.", "Almost ready for liftoff!"],
  links: ["Optional — skip if you want.", "Great for team & event profiles!"],
  review: ["Looking sharp!", "Hit launch to enter the chapter."],
};

export default function Onboarding({ user }: { user: User }) {
  const [step, setStep] = useState<OnboardingStep>("welcome");
  const [direction, setDirection] = useState(1);
  const [fullName, setFullName] = useState(() => {
    const rawName = user.displayName || "";
    return rawName.split(/\s+/).filter((w) => !/[0-9-]/.test(w)).join(" ").trim();
  });
  const [countryCode, setCountryCode] = useState("91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [college, setCollege] = useState("Amal Jyothi College of Engineering");
  const [otherCollege, setOtherCollege] = useState("");
  const [dept, setDept] = useState("");
  const [otherDept, setOtherDept] = useState("");
  const [gradYear, setGradYear] = useState("");
  const [github, setGithub] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [instagram, setInstagram] = useState("");
  const [portfolio, setPortfolio] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [exiting, setExiting] = useState(false);

  const { logOut } = useAuth();
  const currentIndex = STEPS.findIndex((s) => s.id === step);

  const cleanPhone = phoneNumber.replace(/\D/g, "");
  const finalCollege = college === "Other" ? otherCollege.trim() : college;
  const finalDept = dept === "Other" ? otherDept.trim() : dept;

  const canProceed = (() => {
    if (step === "welcome") return fullName.trim().length >= 2;
    if (step === "campus") return Boolean(finalCollege) && cleanPhone.length >= 10;
    if (step === "academic") return Boolean(finalDept) && Boolean(gradYear);
    return true;
  })();

  const goTo = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= STEPS.length) return;
    setErrorMsg(null);
    setDirection(nextIdx > currentIndex ? 1 : -1);
    setStep(STEPS[nextIdx].id);
  };

  const nextStep = () => {
    if (!canProceed) {
      if (step === "welcome") setErrorMsg("Please enter your full name.");
      else if (step === "campus") setErrorMsg("Enter your college and a valid 10-digit phone number.");
      else if (step === "academic") setErrorMsg("Select your department and graduation year.");
      return;
    }
    goTo(currentIndex + 1);
  };

  const prevStep = () => goTo(currentIndex - 1);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" && step !== "review" && canProceed) {
      e.preventDefault();
      nextStep();
    }
  };

  const handleExitAndSwitchAccount = async () => {
    if (exiting) return;
    setExiting(true);
    try {
      await logOut?.();
      await signOut(auth);
    } catch {
      await signOut(auth).catch(() => {});
    } finally {
      window.location.href = "/";
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setErrorMsg(null);

    const fullPhone = `+${countryCode.replace(/\D/g, "") || "91"} ${cleanPhone}`;
    const socialLinks = {
      github: normalizeUrl(github),
      linkedin: normalizeUrl(linkedin),
      instagram: normalizeUrl(instagram),
      portfolio: normalizeUrl(portfolio),
    };

    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.55 },
      colors: ["#4285F4", "#EA4335", "#FBBC04", "#34A853"],
    });

    try {
      const titleCaseName = toTitleCase(fullName.trim());
      await updateProfile(user, { displayName: titleCaseName });
      const userEmail = user.email ? user.email.toLowerCase() : "";
      const isMaster = isAdminEmail(userEmail);

      await setDoc(
        doc(db, "users", user.uid),
        {
          fullName: titleCaseName,
          displayName: titleCaseName,
          name: titleCaseName,
          department: finalDept,
          graduationYear: parseInt(gradYear, 10) || 2026,
          phoneNumber: fullPhone,
          college: finalCollege,
          email: user.email,
          uid: user.uid,
          photoURL: user.photoURL,
          role: isMaster ? "admin" : "member",
          is_admin: isMaster,
          isAdmin: isMaster,
          socialLinks,
          onboardingCompleted: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      if (userEmail) {
        const [partsSnap, certsSnap] = await Promise.all([
          getDocs(query(collectionGroup(db, "participants"), where("email", "==", userEmail), where("userId", "==", "manual"))),
          getDocs(query(collectionGroup(db, "issuedCertificates"), where("recipientEmail", "==", userEmail), where("userId", "==", "manual"))),
        ]);
        await Promise.all([
          ...partsSnap.docs.map((d) => updateDoc(d.ref, { userId: user.uid })),
          ...certsSnap.docs.map((d) => updateDoc(d.ref, { userId: user.uid })),
        ]);
      }
    } catch (error) {
      console.error("Onboarding error:", error);
      setErrorMsg("Could not save your profile. Please check your connection and try again.");
      setSubmitting(false);
    }
  };

  const displayPreviewName = fullName.trim() || user.displayName || "GDG Member";

  return (
    <div className="hero-sky relative flex min-h-dvh w-full flex-col justify-between overflow-x-hidden px-4 py-5 text-site-ink sm:px-6 sm:py-7">
      <SkyClouds layout="page" />

      {/* Top Glassmorphic Progress Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-[920px] flex-wrap items-center justify-between gap-3 rounded-full border border-white/80 bg-white/75 px-4 py-2.5 shadow-[0_10px_30px_-10px_rgb(15_23_42/0.15),inset_0_1px_0_rgb(255_255_255/0.95)] backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <GDGLogoMark width={30} height={18} />
          <span className="text-[14px] tracking-tight text-site-ink">
            <span className="font-bold">GDG</span>
            <span className="font-semibold">AJCE</span>
          </span>
        </div>

        {/* Interactive Step Pills */}
        <div className="hidden items-center gap-1.5 sm:flex" aria-label="Onboarding progress">
          {STEPS.map((s, i) => {
            const done = i < currentIndex;
            const active = i === currentIndex;
            return (
              <button
                key={s.id}
                type="button"
                disabled={i > currentIndex}
                onClick={() => i < currentIndex && goTo(i)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold transition-all",
                  active && "bg-white text-site-ink shadow-xs",
                  done && "text-site-ink/80 hover:bg-white/60 cursor-pointer",
                  !active && !done && "text-site-muted/70 cursor-default"
                )}
              >
                <span
                  className={cn(
                    "h-2 w-2 rounded-full transition-all",
                    active || done ? s.color : "bg-site-line",
                    active && "w-4"
                  )}
                />
                {s.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleExitAndSwitchAccount}
          disabled={exiting}
          className="inline-flex items-center gap-1.5 rounded-full border border-site-line bg-white/80 px-3 py-1.5 text-[12px] font-semibold text-site-ink transition-colors hover:bg-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{exiting ? "Signing out..." : "Switch account"}</span>
        </button>
      </header>

      {/* Center Interactive Card + Mascot */}
      <main className="relative z-10 mx-auto my-auto flex w-full max-w-[920px] flex-col items-center gap-6 py-6 lg:flex-row lg:items-center lg:justify-center">
        <div className="w-full max-w-[560px]" onKeyDown={handleKeyDown}>
          <div className="site-card relative overflow-hidden border border-white/90 bg-white/95 p-6 shadow-[0_24px_60px_-15px_rgb(15_23_42/0.18)] backdrop-blur-xl sm:p-8">
            {/* Mobile Step Counter */}
            <div className="mb-5 flex items-center justify-between sm:hidden">
              <Badge variant="tag-blue">
                Step {currentIndex + 1} of {STEPS.length}
              </Badge>
              <span className="text-[12px] font-semibold text-site-muted">{STEPS[currentIndex].label}</span>
            </div>

            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                initial={{ opacity: 0, x: direction * 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -24 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                {step === "welcome" && (
                  <div className="space-y-5">
                    <div className="flex items-center gap-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-white bg-tag-yellow shadow-sm ring-4 ring-site-wash">
                        <Portrait name={displayPreviewName} src={user.photoURL ?? undefined} alt="" initialsClassName="text-[22px]" />
                      </div>
                      <div className="min-w-0">
                        <Badge variant="tag-green" className="mb-1">
                          <Sparkles className="mr-1 h-3 w-3" /> Welcome aboard
                        </Badge>
                        <h1 className="site-title text-[26px] leading-tight sm:text-[32px]">
                          Let&apos;s set up your pass.
                        </h1>
                        <p className="truncate text-[13px] text-site-muted">{user.email}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="onboarding-name" className="text-[14px] font-semibold text-site-ink">
                        Your full name (printed on certificates)
                      </label>
                      <Input
                        id="onboarding-name"
                        autoFocus
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Karthik Sambhu"
                        className="h-12 border-site-line bg-site-wash/50 text-[16px] font-medium focus-visible:border-g-blue focus-visible:bg-white"
                      />
                    </div>
                  </div>
                )}

                {step === "campus" && (
                  <div className="space-y-5">
                    <div>
                      <Badge variant="tag-red" className="mb-2">Campus &amp; Contact</Badge>
                      <h2 className="site-title text-[26px] leading-tight sm:text-[30px]">Where are you studying?</h2>
                      <p className="mt-1 text-[14px] text-site-body">Used for event check-ins and WhatsApp updates.</p>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {[
                        { value: "Amal Jyothi College of Engineering", label: "Amal Jyothi (AJCE)", sub: "Home chapter" },
                        { value: "Other", label: "Another College", sub: "Guest / external" },
                      ].map((opt) => {
                        const selected = college === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setCollege(opt.value)}
                            className={cn(
                              "flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all",
                              selected
                                ? "border-g-blue bg-tag-blue/40 ring-2 ring-g-blue/20"
                                : "border-site-line bg-site-wash/40 hover:bg-site-wash"
                            )}
                          >
                            <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-xl", selected ? "bg-g-blue text-white" : "bg-white text-site-ink")}>
                              <Building2 className="h-4 w-4" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-[14px] font-semibold text-site-ink">{opt.label}</span>
                              <span className="block text-[12px] text-site-muted">{opt.sub}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {college === "Other" && (
                      <Input
                        value={otherCollege}
                        onChange={(e) => setOtherCollege(e.target.value)}
                        placeholder="Enter your college name"
                        className="h-11 border-site-line bg-site-wash/50 text-[15px]"
                      />
                    )}

                    <div className="space-y-2">
                      <label htmlFor="onboarding-phone" className="text-[14px] font-semibold text-site-ink">
                        WhatsApp / Phone number
                      </label>
                      <div className="flex items-center gap-2">
                        <div className="flex h-12 items-center gap-1 rounded-xl border border-site-line bg-site-wash px-3 text-[14px] font-semibold text-site-ink">
                          <Phone className="h-3.5 w-3.5 text-site-muted" />
                          <span>+</span>
                          <input
                            aria-label="Country code"
                            value={countryCode}
                            onChange={(e) => setCountryCode(e.target.value.replace(/\D/g, "").slice(0, 3))}
                            className="w-7 bg-transparent text-center outline-none"
                          />
                        </div>
                        <Input
                          id="onboarding-phone"
                          type="tel"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, "").slice(0, 12))}
                          placeholder="98765 43210"
                          className="h-12 flex-1 border-site-line bg-site-wash/50 text-[16px] font-medium focus-visible:border-g-blue focus-visible:bg-white"
                        />
                        {cleanPhone.length >= 10 && (
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-tag-green text-play-green">
                            <Check className="h-4 w-4" />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {step === "academic" && (
                  <div className="space-y-5">
                    <div>
                      <Badge variant="tag-yellow" className="mb-2">Academics</Badge>
                      <h2 className="site-title text-[26px] leading-tight sm:text-[30px]">Branch &amp; batch</h2>
                      <p className="mt-1 text-[14px] text-site-body">Tap to pick your department and graduation year.</p>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[13px] font-semibold text-site-ink">Department</span>
                      <div className="flex flex-wrap gap-2">
                        {DEPARTMENTS.map((d) => {
                          const selected = dept === d.value;
                          return (
                            <button
                              key={d.value}
                              type="button"
                              onClick={() => setDept(d.value)}
                              className={cn(
                                "rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-all",
                                selected
                                  ? "border-g-blue bg-g-blue text-white shadow-xs"
                                  : "border-site-line bg-site-wash/60 text-site-ink hover:bg-site-fill"
                              )}
                            >
                              {d.short}
                            </button>
                          );
                        })}
                      </div>
                      {dept === "Other" && (
                        <Input
                          value={otherDept}
                          onChange={(e) => setOtherDept(e.target.value)}
                          placeholder="Enter your department"
                          className="mt-2 h-11 border-site-line bg-site-wash/50 text-[14px]"
                        />
                      )}
                    </div>

                    <div className="space-y-2">
                      <span className="text-[13px] font-semibold text-site-ink">Graduation year</span>
                      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                        {GRAD_YEARS.map((yr) => {
                          const selected = gradYear === yr;
                          return (
                            <button
                              key={yr}
                              type="button"
                              onClick={() => setGradYear(yr)}
                              className={cn(
                                "rounded-xl border py-2.5 text-[14px] font-bold tabular-nums transition-all",
                                selected
                                  ? "border-g-green bg-tag-green text-site-ink ring-2 ring-g-green/30"
                                  : "border-site-line bg-site-wash/60 text-site-ink hover:bg-site-fill"
                              )}
                            >
                              {yr}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {step === "links" && (
                  <div className="space-y-4">
                    <div>
                      <Badge variant="tag-green" className="mb-2">Optional</Badge>
                      <h2 className="site-title text-[26px] leading-tight sm:text-[30px]">Developer links</h2>
                      <p className="mt-1 text-[14px] text-site-body">Connect your profiles or skip and add them later.</p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {[
                        { icon: FaGithub, label: "GitHub", value: github, set: setGithub, placeholder: "github.com/you" },
                        { icon: FaLinkedin, label: "LinkedIn", value: linkedin, set: setLinkedin, placeholder: "linkedin.com/in/you" },
                        { icon: FaInstagram, label: "Instagram", value: instagram, set: setInstagram, placeholder: "instagram.com/you" },
                        { icon: FaGlobe, label: "Portfolio", value: portfolio, set: setPortfolio, placeholder: "yoursite.dev" },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <div key={item.label} className="space-y-1.5">
                            <label className="flex items-center gap-1.5 text-[13px] font-semibold text-site-ink">
                              <Icon className="h-3.5 w-3.5 text-site-muted" /> {item.label}
                            </label>
                            <Input
                              value={item.value}
                              onChange={(e) => item.set(e.target.value)}
                              placeholder={item.placeholder}
                              className="h-11 border-site-line bg-site-wash/50 text-[14px] focus-visible:border-g-blue focus-visible:bg-white"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === "review" && (
                  <div className="space-y-5">
                    <div>
                      <Badge variant="tag-blue" className="mb-2">Ready to launch</Badge>
                      <h2 className="site-title text-[26px] leading-tight sm:text-[30px]">Your GDG Member Pass</h2>
                    </div>

                    <div className="rounded-site-card border border-site-line bg-gradient-to-br from-site-wash via-white to-tag-blue/35 p-5 shadow-xs">
                      <div className="flex items-center gap-4">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-white bg-tag-yellow shadow-sm">
                          <Portrait name={displayPreviewName} src={user.photoURL ?? undefined} alt="" initialsClassName="text-[20px]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[18px] font-bold text-site-ink">{toTitleCase(displayPreviewName)}</p>
                          <p className="truncate text-[13px] text-site-muted">{user.email}</p>
                        </div>
                        <Badge variant="tag-green">Member</Badge>
                      </div>

                      <div className="mt-4 grid gap-2 border-t border-site-line pt-4 text-[13px] sm:grid-cols-2">
                        <div className="flex items-center gap-2 text-site-body">
                          <Building2 className="h-4 w-4 shrink-0 text-g-blue" />
                          <span className="truncate font-medium text-site-ink">{finalCollege}</span>
                        </div>
                        <div className="flex items-center gap-2 text-site-body">
                          <GraduationCap className="h-4 w-4 shrink-0 text-g-green" />
                          <span className="truncate font-medium text-site-ink">{finalDept} · {gradYear}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {errorMsg && (
              <p role="alert" className="mt-4 text-[13px] font-semibold text-g-red">
                {errorMsg}
              </p>
            )}

            {/* Footer Controls */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-site-line pt-5">
              {currentIndex > 0 ? (
                <Button type="button" variant="frame" size="square" onClick={prevStep} disabled={submitting}>
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
              ) : (
                <span className="text-[12px] font-medium text-site-muted">Takes ~30 seconds</span>
              )}

              <div className="flex items-center gap-2">
                {step === "links" && (
                  <Button type="button" variant="frame" size="square" onClick={() => goTo(currentIndex + 1)}>
                    Skip
                  </Button>
                )}

                {step !== "review" ? (
                  <Button type="button" variant="blue" size="square" onClick={nextStep} disabled={!canProceed}>
                    Continue <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button type="button" variant="green" size="square" onClick={handleSubmit} disabled={submitting}>
                    {submitting ? "Launching..." : "Complete & Enter"} <Sparkles className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mascot Guide on Desktop */}
        <div className="hidden lg:block">
          <Mascot
            mood={step === "review" ? "love" : "wave"}
            lines={MASCOT_TIPS[step]}
            className="w-[230px]"
          />
        </div>
      </main>

      <div className="pointer-events-none relative z-0 h-10" aria-hidden>
        <CloudBank />
      </div>
    </div>
  );
}
