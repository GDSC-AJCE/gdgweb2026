"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfile } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import CoreProfileModal from "@/components/CoreProfileModal";
import LoadingSpinner from "@/components/LoadingSpinner";
import ProfileForm, { type SaveMessage } from "@/components/profile/ProfileForm";
import ProfileLinks from "@/components/profile/ProfileLinks";
import ProfileMeter from "@/components/profile/ProfileMeter";
import { EMPTY_DETAILS, type ProfileDetails } from "@/components/profile/profileDetails";
import Portrait from "@/components/site/Portrait";
import SkyHeader from "@/components/site/SkyHeader";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { normalizeUrl, toTitleCase } from "@/lib/utils";

const MESSAGE_MS = 3000;

export default function ProfilePage() {
  const { user, userData, logOut } = useAuth();
  const router = useRouter();
  const [details, setDetails] = useState<ProfileDetails>(EMPTY_DETAILS);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<SaveMessage | null>(null);
  const [isEditingCard, setIsEditingCard] = useState(false);
  const [coreUsername, setCoreUsername] = useState<string | null>(null);

  const isAdmin = Boolean(userData?.isAdmin);
  const isCore = ["core", "ex-core", "core-manage"].includes(userData?.role) || isAdmin;
  const canManageEvents = ["core", "core-manage"].includes(userData?.role) || isAdmin;

  useEffect(() => {
    if (!user) return;
    setDetails({
      name: user.displayName || "",
      phone: userData?.phoneNumber || user.phoneNumber || "",
      college: userData?.college || "",
      department: userData?.department || "",
      graduationYear: userData?.graduationYear || "",
      github: userData?.socialLinks?.github || "",
      linkedin: userData?.socialLinks?.linkedin || "",
      portfolio: userData?.socialLinks?.portfolio || "",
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

  if (!user) return <LoadingSpinner text="Loading profile..." />;

  const save = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      const displayName = toTitleCase(details.name);
      if (displayName !== user.displayName) await updateProfile(user, { displayName });
      await setDoc(
        doc(db, "users", user.uid),
        {
          uid: user.uid,
          email: user.email,
          displayName,
          phoneNumber: details.phone,
          college: details.college,
          department: details.department,
          graduationYear: details.graduationYear,
          socialLinks: {
            github: normalizeUrl(details.github),
            linkedin: normalizeUrl(details.linkedin),
            portfolio: normalizeUrl(details.portfolio),
          },
          updatedAt: new Date(),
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

  const firstName = (user.displayName || user.email || "there").split(/[\s@]/)[0];

  return (
    <main className="bg-white">
      <SkyHeader
        title={`Hi, ${firstName}.`}
        tone="green"
        description={user.email}
        media={
          <div className="relative h-[112px] w-[112px] overflow-hidden rounded-site-panel border-4 border-white bg-tag-yellow shadow-[var(--site-shadow-lift)] sm:h-[148px] sm:w-[148px]">
            <Portrait name={user.displayName || user.email || "?"} src={user.photoURL ?? undefined} alt="" initialsClassName="text-[44px]" />
          </div>
        }
      >
        {isCore && <Badge variant="tag-yellow">GDG core organizer</Badge>}
      </SkyHeader>

      <section className="mx-auto grid max-w-[1112px] items-start gap-5 px-5 pb-24 pt-8 lg:grid-cols-[320px_1fr]">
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
        <ProfileForm details={details} onChange={setDetails} onSave={save} isSaving={isSaving} message={message} />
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
