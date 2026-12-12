"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import CtaPanel from "@/components/site/CtaPanel";
import { Button } from "@/components/ui/Button";

/** Join-the-team CTA: links to /execom while recruitment is open, otherwise to /contact. */
export default function TeamJoinCta() {
  const [isRecruiting, setIsRecruiting] = useState(false);

  useEffect(() => {
    getDoc(doc(db, "settings", "execomRecruitment"))
      .then((snap) => setIsRecruiting(Boolean(snap.exists() && snap.data()?.isOpen)))
      .catch((e) => console.error("Error checking recruitment:", e));
  }, []);

  return (
    <CtaPanel
      headingId="team-join-heading"
      kicker={isRecruiting ? "Execom recruitment is open" : undefined}
      title="Help lead the next cohort."
      description={
        isRecruiting
          ? "Applications for the executive committee are live. Sign in with Google and tell us what you want to build."
          : "Recruitment is closed right now. Write to the chapter and we'll let you know when the next drive opens."
      }
    >
      <Button asChild variant="blue" size="square-lg">
        {isRecruiting ? <Link href="/execom">Apply to the Execom</Link> : <Link href="/contact">Contact the chapter</Link>}
      </Button>
      <Button asChild variant="frame" size="square-lg">
        <Link href="/about">About the chapter</Link>
      </Button>
    </CtaPanel>
  );
}
