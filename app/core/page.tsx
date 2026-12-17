"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SkyHeader from "@/components/site/SkyHeader";
import { Button } from "@/components/ui/Button";

export default function CoreRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin");
  }, [router]);

  return (
    <main className="min-h-[70vh] bg-white">
      <SkyHeader title="Off to the admin panel." description="This page has moved. You'll be there in a second.">
        <Button asChild variant="blue" size="square">
          <Link href="/admin">Go to the admin panel</Link>
        </Button>
      </SkyHeader>
    </main>
  );
}
