"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  SiteVisibilityConfig,
  createDefaultSiteVisibility,
  findPageId,
  mergeSiteVisibility,
} from "@/lib/site-visibility";

interface SiteVisibilityContextValue {
  config: SiteVisibilityConfig;
  loading: boolean;
  isPageEnabled: (pageId: string) => boolean;
  isSectionEnabled: (pageId: string, sectionId: string) => boolean;
  /** For links: whether the page behind a path is on. Unknown and external links are. */
  isLinkEnabled: (href: string) => boolean;
}

const SiteVisibilityContext = createContext<SiteVisibilityContextValue>({
  config: createDefaultSiteVisibility(),
  loading: false,
  isPageEnabled: () => true,
  isSectionEnabled: () => true,
  isLinkEnabled: () => true,
});

export function SiteVisibilityProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<SiteVisibilityConfig>(() => createDefaultSiteVisibility());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe = () => {};

    const listen = async () => {
      let legacyHomepage: Record<string, unknown> | null = null;
      try {
        const legacySnap = await getDoc(doc(db, "settings", "homepage"));
        legacyHomepage = legacySnap.data() ?? null;
      } catch (error) {
        console.error("Error fetching legacy homepage config:", error);
      }
      if (cancelled) return;

      unsubscribe = onSnapshot(
        doc(db, "settings", "siteVisibility"),
        (snap) => {
          setConfig(mergeSiteVisibility(snap.data() ?? null, legacyHomepage));
          setLoading(false);
        },
        (error) => {
          console.error("Error listening to site visibility:", error);
          setConfig(mergeSiteVisibility(null, legacyHomepage));
          setLoading(false);
        }
      );
    };
    listen();

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const isPageEnabled = (pageId: string): boolean => {
    const page = config[pageId];
    return page ? page.enabled : true;
  };

  const isSectionEnabled = (pageId: string, sectionId: string): boolean => {
    const page = config[pageId];
    if (!page) return true;
    if (!page.enabled) return false;
    return page.sections[sectionId] ?? true;
  };

  const isLinkEnabled = (href: string): boolean => {
    const pageId = findPageId(href);
    return pageId ? isPageEnabled(pageId) : true;
  };

  return (
    <SiteVisibilityContext.Provider value={{ config, loading, isPageEnabled, isSectionEnabled, isLinkEnabled }}>
      {children}
    </SiteVisibilityContext.Provider>
  );
}

export function useSiteVisibility() {
  return useContext(SiteVisibilityContext);
}
