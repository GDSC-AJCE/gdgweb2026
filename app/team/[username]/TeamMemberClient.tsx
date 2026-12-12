"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { doc, getDoc, query, where, collection, getDocs, limit } from "firebase/firestore";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/firebase";
import { subscribeCohortStatuses, type CohortStatusMap } from "@/lib/execom-cohorts";
import { Button } from "@/components/ui/Button";
import { SiteEmpty } from "@/components/site/States";
import ProfileHeader from "@/components/team/profile/ProfileHeader";
import ProfileBody from "@/components/team/profile/ProfileBody";
import {
  findLocalProfile,
  normaliseProfile,
  type MemberProfile,
} from "@/components/team/profile/profileData";

function ProfileSkeleton() {
  return (
    <div className="bg-white" aria-busy="true" aria-label="Loading profile">
      <section className="-mt-[72px] bg-site-wash pt-[72px]">
        <div className="mx-auto grid max-w-[1120px] gap-8 px-4 pb-16 pt-20 sm:px-6 md:grid-cols-12">
          <div className="aspect-square animate-pulse rounded-site-panel bg-white md:col-span-5" />
          <div className="flex flex-col justify-end gap-4 md:col-span-7">
            <div className="h-4 w-40 animate-pulse rounded-full bg-white" />
            <div className="h-16 w-4/5 animate-pulse rounded-full bg-white" />
            <div className="h-4 w-24 animate-pulse rounded-full bg-white" />
          </div>
        </div>
      </section>
    </div>
  );
}

export default function TeamMemberClient({ username }: { username: string }) {
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [cohortStatuses, setCohortStatuses] = useState<CohortStatusMap>({});

  useEffect(() => subscribeCohortStatuses(setCohortStatuses), []);

  useEffect(() => {
    if (!username) return;
    const fetchProfile = async () => {
      let found: MemberProfile | null = null;
      try {
        const q = query(
          collection(db, "coreProfiles"),
          where("username", "==", username.toLowerCase().trim()),
          limit(1)
        );
        const querySnap = await getDocs(q);

        if (!querySnap.empty) {
          found = normaliseProfile(querySnap.docs[0].data(), username);
        } else {
          const directDocSnap = await getDoc(doc(db, "coreProfiles", username));
          if (directDocSnap.exists()) {
            found = normaliseProfile(directDocSnap.data(), username);
          }
        }
      } catch (e) {
        console.error("Error fetching profile:", e);
      }
      setProfile(found ?? findLocalProfile(username));
      setLoading(false);
    };
    fetchProfile();
  }, [username]);

  if (loading) return <ProfileSkeleton />;

  if (!profile) {
    return (
      <div className="bg-white">
        <section className="-mt-[72px] bg-site-wash pt-[72px]">
          <div className="h-24" />
        </section>
        <section className="bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-[720px] px-4 sm:px-6">
            <SiteEmpty
              title="Organiser not found."
              description={
                <>
                  No GDG AJCE team member is registered under{" "}
                  <span className="font-medium text-site-ink">@{username}</span>.
                </>
              }
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Button asChild variant="blue" size="square">
                    <Link href="/team">
                      <ArrowLeft className="h-4 w-4" /> Back to the team
                    </Link>
                  </Button>
                  <Button asChild variant="frame" size="square">
                    <Link href="/">Home</Link>
                  </Button>
                </div>
              }
            />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <ProfileHeader profile={profile} />
      <ProfileBody profile={profile} cohortStatuses={cohortStatuses} />
      <section className="bg-white pb-16 sm:pb-24">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3 border-t border-site-line px-4 pt-8 sm:px-6">
          <Button asChild variant="frame" size="square">
            <Link href="/team">
              <ArrowLeft className="h-4 w-4" /> Back to the team
            </Link>
          </Button>
          <Button asChild variant="blue" size="square">
            <Link href="/execom">Join the Execom</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
