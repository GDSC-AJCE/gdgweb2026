"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  SiteVisibilityConfig,
  createDefaultSiteVisibility,
  mergeSiteVisibility,
} from "@/lib/site-visibility";

interface SiteVisibilityContextValue {
  config: SiteVisibilityConfig;
  loading: boolean;
  isPageEnabled: (pageId: string) => boolean;
  isSectionEnabled: (pageId: string, sectionId: string) => boolean;
}

const SiteVisibilityContext = createContext<SiteVisibilityContextValue>({
  config: createDefaultSiteVisibility(),
  loading: false,
  isPageEnabled: () => true,
  isSectionEnabled: () => true,
});

export function SiteVisibilityProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<SiteVisibilityConfig>(() => createDefaultSiteVisibility());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let legacyHomepage: Record<string, any> | null = null;
    let isMounted = true;

    const loadInitialLegacy = async () => {
      try {
        const legacySnap = await getDoc(doc(db, "settings", "homepage"));
        if (legacySnap.exists()) {
          legacyHomepage = legacySnap.data();
        }
      } catch (error) {
        console.error("Error fetching legacy homepage config:", error);
      }
    };

    loadInitialLegacy();

    const unsubscribe = onSnapshot(
      doc(db, "settings", "siteVisibility"),
      (snap) => {
        if (!isMounted) return;
        const raw = snap.exists() ? snap.data() : null;
        setConfig(mergeSiteVisibility(raw, legacyHomepage));
        setLoading(false);
      },
      (error) => {
        console.error("Error listening to site visibility:", error);
        if (isMounted) {
          setConfig(mergeSiteVisibility(null, legacyHomepage));
          setLoading(false);
        }
      }
    );

    return () => {
      isMounted = false;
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

  return (
    <SiteVisibilityContext.Provider value={{ config, loading, isPageEnabled, isSectionEnabled }}>
      {children}
    </SiteVisibilityContext.Provider>
  );
}

export function useSiteVisibility() {
  return useContext(SiteVisibilityContext);
}
