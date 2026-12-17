"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import CtaPanel from "@/components/site/CtaPanel";
import { Button } from "@/components/ui/Button";

/** Join call to action: Google sign-in, or a link to events when already signed in. */
export default function HomeJoin() {
  const { user, googleSignIn } = useAuth();

  const join = async () => {
    try {
      await googleSignIn();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <CtaPanel
      headingId="join-heading"
      kicker="Open to all AJCE students"
      greeting="Saved you a seat!"
      title="Come build with us."
      description="Membership is free. Sign in with Google to register for events, collect certificates and climb the leaderboard."
    >
      {user ? (
        <Button asChild variant="google" size="square-lg">
          <Link href="/programs">Find your next event</Link>
        </Button>
      ) : (
        <Button variant="google" size="square-lg" onClick={join}>
          Join GDG AJCE
        </Button>
      )}
      <Button asChild variant="frame" size="square-lg">
        <Link href="/about">How it works</Link>
      </Button>
    </CtaPanel>
  );
}
