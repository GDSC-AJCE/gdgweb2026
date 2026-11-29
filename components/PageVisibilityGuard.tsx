"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, EyeOff } from "lucide-react";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";
import { Button } from "@/components/ui/Button";

interface PageVisibilityGuardProps {
  pageId: string;
  children: React.ReactNode;
}

export default function PageVisibilityGuard({ pageId, children }: PageVisibilityGuardProps) {
  const { isPageEnabled, loading } = useSiteVisibility();

  if (!loading && !isPageEnabled(pageId)) {
    return (
      <div className="min-h-[70vh] w-full flex items-center justify-center px-4 py-20 bg-[#f8fafc]">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-[28px] p-8 text-center shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-4 text-slate-600">
            <EyeOff className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-[#0f172a] tracking-tight">
            Page Currently Unavailable
          </h1>
          <p className="text-sm text-[#64748b] mt-2 leading-relaxed">
            This page has been temporarily disabled by the chapter administrators. Please check back later or return home.
          </p>
          <div className="mt-6 flex justify-center">
            <Link href="/">
              <Button className="rounded-full bg-[#2563EB] hover:bg-[#1d4ed8] text-white px-6">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
