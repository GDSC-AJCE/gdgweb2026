"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { updateProfile } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import CoreProfileModal from "@/components/CoreProfileModal";
import LoadingSpinner from "@/components/LoadingSpinner";
import ProfileActivity from "@/components/profile/ProfileActivity";
import ProfileForm, { type SaveMessage } from "@/components/profile/ProfileForm";
import ProfileLinks from "@/components/profile/ProfileLinks";
import ProfileMeter from "@/components/profile/ProfileMeter";
import { EMPTY_DETAILS, type ProfileDetails } from "@/components/profile/profileDetails";
import PageStage from "@/components/site/PageStage";
import Portrait from "@/components/site/Portrait";
import SkyHeader from "@/components/site/SkyHeader";
import CloudBank from "@/components/site/play/CloudBank";
import SkyClouds from "@/components/site/play/SkyClouds";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { normalizeUrl, toTitleCase } from "@/lib/utils";

const MESSAGE_MS = 3000;

export default function ProfilePage() {
  const { user, userData, loading: authLoading, googleSignIn, logOut } = useAuth();
  const router = useRouter();
  const [details, setDetails] = useState<ProfileDetails>(EMPTY_DETAILS);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<SaveMessage | null>(null);
  const [isEditingCard, setIsEditingCard] = useState(false);
  const [coreUsername, setCoreUsername] = useState<string | null>(null);
  const [activityCounts, setActivityCounts] = useState<{ tickets: number; certificates: number } | null>(null);

  const isAdmin = Boolean(userData?.isAdmin || userData?.is_admin);
  const isCore = ["core", "ex-core", "core-manage"].includes(userData?.role) || isAdmin;
  const canManageEvents = ["core", "core-manage"].includes(userData?.role) || isAdmin;

  useEffect(() => {
    if (!user) return;
    setDetails({
      name: String(userData?.displayName || userData?.name || user.displayName || ""),
      phone: String(userData?.phoneNumber || user.phoneNumber || ""),
      college: String(userData?.college || ""),
      department: String(userData?.department || ""),
      graduationYear: String(userData?.graduationYear ?? ""),
      github: String(userData?.socialLinks?.github || ""),
      linkedin: String(userData?.socialLinks?.linkedin || ""),
      portfolio: String(userData?.socialLinks?.portfolio || ""),
    });
  }, [user, userData]);

  useEffect(() => {
    if (!user || !isCore) return;
    getDoc(doc(db, "coreProfiles", user.uid))
      .then((snap) => setCoreUsername(snap.exists() ? snap.data().username || null : null))
      .catch((error: unknown) => console.warn("Could not load the public profile link:", error));
  }, [user, isCore]);

  useEffect(() => {
    if (message?.type !== "success") return;
    const timer = setTimeout(() => setMessage(null), MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [message]);

  if (authLoading) return <LoadingSpinner text="Loading profile..." />;

  if (!user) {
    return (
      <main className="bg-white">
        <SkyHeader
          title="Your profile."
          tone="blue"
          description="Sign in with your Google account to manage your member details, view event tickets, and access verified certificates."
        >
          <Button variant="blue" size="square" onClick={googleSignIn}>
            Sign in with Google
          </Button>
          <Button variant="frame" size="square" asChild>
            <Link href="/programs">Browse events</Link>
          </Button>
        </SkyHeader>
      </main>
    );
  }

  const save = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      const displayName = toTitleCase(details.name.trim());
      if (displayName && displayName !== user.displayName) {
        await updateProfile(user, { displayName });
      }
      await setDoc(
        doc(db, "users", user.uid),
        {
          uid: user.uid,
          email: user.email,
          displayName: displayName || user.displayName || "",
          name: displayName || user.displayName || "",
          fullName: displayName || user.displayName || "",
          phoneNumber: details.phone.trim(),
          college: details.college.trim(),
          department: details.department.trim(),
          graduationYear: details.graduationYear.trim(),
          socialLinks: {
            github: normalizeUrl(details.github),
            linkedin: normalizeUrl(details.linkedin),
            portfolio: normalizeUrl(details.portfolio),
          },
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setMessage({ text: "Saved.", type: "success" });
    } catch (error) {
      console.error("Error updating profile:", error);
      setMessage({ text: "That didn't save. Check your connection and try again.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const signOut = async () => {
    await logOut();
    router.push("/");
  };

  const fullName = details.name || user.displayName || user.email || "Member";
  const points = typeof userData?.points === "number" ? userData.points : null;

  return (
    <main className="bg-white">
      <PageStage className="hero-sky -mt-[72px] px-5 pb-20 pt-[104px] sm:pb-24 sm:pt-[112px]">
        <SkyClouds layout="page" />
        <div className="relative mx-auto max-w-[1112px]" />
        <CloudBank />
      </PageStage>

      <section className="relative z-10 mx-auto -mt-14 max-w-[1112px] px-5">
        <div className="site-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex min-w-0 items-center gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-white bg-tag-yellow shadow-sm ring-4 ring-site-wash sm:h-[72px] sm:w-[72px]">
              <Portrait name={fullName} src={user.photoURL ?? undefined} alt="" initialsClassName="text-[24px]" />
            </div>
            <div className="min-w-0">
              <h1 className="site-title truncate text-[24px] leading-tight sm:text-[28px]">{fullName}</h1>
              <p className="truncate text-[14px] text-site-muted">{user.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {isCore ? <Badge variant="tag-yellow">GDG core organizer</Badge> : <Badge variant="tag-blue">Chapter member</Badge>}
                {points !== null && points > 0 && <Badge variant="tag-green">{points} pts</Badge>}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1112px] items-start gap-5 px-5 pb-24 pt-6 lg:grid-cols-[300px_1fr]">
        <div className="space-y-5 max-lg:order-2">
          <ProfileMeter details={details} />
          <ProfileLinks
            canManageEvents={canManageEvents}
            isCore={isCore}
            coreUsername={coreUsername}
            onEditCard={() => setIsEditingCard(true)}
            onSignOut={signOut}
          />
        </div>

        <Tabs defaultValue="details" className="w-full">
          <TabsList className="mb-4 h-auto w-full justify-start gap-1 rounded-full border border-site-line bg-site-wash p-1.5 sm:w-auto">
            <TabsTrigger value="details" className="rounded-full px-4 py-2 text-[13px] font-semibold data-[state=active]:bg-white data-[state=active]:text-site-ink">
              Details
            </TabsTrigger>
            <TabsTrigger value="tickets" className="rounded-full px-4 py-2 text-[13px] font-semibold data-[state=active]:bg-white data-[state=active]:text-site-ink">
              Tickets{activityCounts ? ` (${activityCounts.tickets})` : ""}
            </TabsTrigger>
            <TabsTrigger value="certificates" className="rounded-full px-4 py-2 text-[13px] font-semibold data-[state=active]:bg-white data-[state=active]:text-site-ink">
              Certificates{activityCounts ? ` (${activityCounts.certificates})` : ""}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="mt-0">
            <ProfileForm details={details} onChange={setDetails} onSave={save} isSaving={isSaving} message={message} />
          </TabsContent>

          <TabsContent value="tickets" className="mt-0">
            <ProfileActivity uid={user.uid} email={user.email} mode="tickets" onCountsChange={setActivityCounts} />
          </TabsContent>

          <TabsContent value="certificates" className="mt-0">
            <ProfileActivity uid={user.uid} email={user.email} mode="certificates" onCountsChange={setActivityCounts} />
          </TabsContent>
        </Tabs>
      </section>

      {isEditingCard && (
        <CoreProfileModal
          uid={user.uid}
          displayName={user.displayName || ""}
          photoURL={user.photoURL || undefined}
          onClose={() => setIsEditingCard(false)}
        />
      )}
    </main>
  );
}
