"use client";

import { Suspense, useEffect, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import LoadingSpinner from "@/components/LoadingSpinner";
import SkyHeader from "@/components/site/SkyHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

function VerifyCertificate() {
  const id = useSearchParams().get("id");
  const router = useRouter();

  useEffect(() => {
    if (id) router.replace(`/verify/${encodeURIComponent(id)}`);
  }, [id, router]);

  if (id) return <LoadingSpinner text="Checking the certificate..." />;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const entered = String(new FormData(event.currentTarget).get("certId") ?? "").trim();
    if (entered) router.push(`/verify/${encodeURIComponent(entered)}`);
  };

  return (
    <SkyHeader title="Is it real?" tone="green" description="Type the number printed on a GDG AJCE certificate to see who earned it, and for what.">
      <form onSubmit={submit} className="flex w-full max-w-[520px] flex-wrap gap-3">
        <label htmlFor="certId" className="sr-only">
          Certificate number
        </label>
        <Input id="certId" name="certId" placeholder="GDG-2026-N8N-4892" required className="h-11 min-w-[220px] flex-1 border-site-line bg-white text-[15px] focus-visible:border-g-blue" />
        <Button type="submit" variant="blue" size="square">
          Check it
        </Button>
      </form>
    </SkyHeader>
  );
}

export default function VerifyCertificatePage() {
  return (
    <main className="min-h-[70vh] bg-white">
      <Suspense fallback={<LoadingSpinner />}>
        <VerifyCertificate />
      </Suspense>
    </main>
  );
}
