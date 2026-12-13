"use client";

import React, { useState, useEffect, useMemo } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  Save,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Globe,
  Layers,
  Search,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Button as PrimaryButton } from "@/components/base/buttons/button";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import {
  SITE_PAGES_SCHEMA,
  SiteVisibilityConfig,
  createDefaultSiteVisibility,
  mergeSiteVisibility,
} from "@/lib/site-visibility";

interface WebsiteManagementTabProps {
  adminName?: string | null;
}

export default function WebsiteManagementTab({ adminName }: WebsiteManagementTabProps) {
  const [config, setConfig] = useState<SiteVisibilityConfig>(() => createDefaultSiteVisibility());
  const [expandedPages, setExpandedPages] = useState<Record<string, boolean>>({ home: true });
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const [siteSnap, legacySnap] = await Promise.all([
          getDoc(doc(db, "settings", "siteVisibility")),
          getDoc(doc(db, "settings", "homepage")),
        ]);

        const rawSite = siteSnap.exists() ? siteSnap.data() : null;
        const rawLegacy = legacySnap.exists() ? legacySnap.data() : null;
        const merged = mergeSiteVisibility(rawSite, rawLegacy);
        setConfig(merged);
      } catch (e) {
        console.error("Error fetching site visibility config:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const toggleExpand = (pageId: string) => {
    setExpandedPages((prev) => ({ ...prev, [pageId]: !prev[pageId] }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    for (const p of SITE_PAGES_SCHEMA) next[p.id] = true;
    setExpandedPages(next);
  };

  const collapseAll = () => {
    setExpandedPages({});
  };

  const handleTogglePage = (pageId: string) => {
    setConfig((prev) => ({
      ...prev,
      [pageId]: {
        ...prev[pageId],
        enabled: !prev[pageId]?.enabled,
      },
    }));
  };

  const handleToggleSection = (pageId: string, sectionId: string) => {
    setConfig((prev) => ({
      ...prev,
      [pageId]: {
        ...prev[pageId],
        sections: {
          ...prev[pageId]?.sections,
          [sectionId]: !(prev[pageId]?.sections?.[sectionId] ?? true),
        },
      },
    }));
  };

  const handleSetAllSections = (pageId: string, value: boolean) => {
    const pageSchema = SITE_PAGES_SCHEMA.find((p) => p.id === pageId);
    if (!pageSchema) return;
    const nextSections: Record<string, boolean> = {};
    for (const s of pageSchema.sections) {
      nextSections[s.id] = value;
    }
    setConfig((prev) => ({
      ...prev,
      [pageId]: {
        ...prev[pageId],
        sections: nextSections,
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      const homeSections = config.home?.sections || {};
      await Promise.all([
        setDoc(doc(db, "settings", "siteVisibility"), config, { merge: true }),
        setDoc(
          doc(db, "settings", "homepage"),
          {
            showHero: homeSections.hero ?? true,
            showEvents: homeSections.events ?? true,
            showTracks: homeSections.tracks ?? true,
            showCommunity: homeSections.community ?? true,
            showGallery: homeSections.gallery ?? true,
            showContact: homeSections.contact ?? true,
            updatedBy: adminName || "Admin",
          },
          { merge: true }
        ),
      ]);
      setSaveMessage({ text: "Page & section visibility saved successfully.", type: "success" });
    } catch (e) {
      console.error("Error saving site visibility:", e);
      setSaveMessage({ text: "Failed to save configuration.", type: "error" });
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMessage(null), 3500);
    }
  };

  const filteredPages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SITE_PAGES_SCHEMA;
    return SITE_PAGES_SCHEMA.filter(
      (page) =>
        page.label.toLowerCase().includes(q) ||
        page.route.toLowerCase().includes(q) ||
        page.description.toLowerCase().includes(q) ||
        page.sections.some(
          (s) => s.label.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
        )
    );
  }, [searchQuery]);

  const totalPagesEnabled = SITE_PAGES_SCHEMA.filter((p) => config[p.id]?.enabled ?? true).length;

  if (loading) {
    return (
      <div className="bg-background-primary-default rounded-3xl p-6 md:p-8 shadow-sm border border-separator-border animate-pulse space-y-4">
        <div className="h-6 w-1/3 bg-background-tertiary-default rounded" />
        <div className="h-14 w-full bg-background-tertiary-default rounded-2xl" />
        <div className="h-14 w-full bg-background-tertiary-default rounded-2xl" />
        <div className="h-14 w-full bg-background-tertiary-default rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header Card */}
      <div className="bg-background-primary-default rounded-site-card border border-separator-border overflow-hidden shadow-sm">
        <div className="p-6 sm:p-8 border-b border-separator-border flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-background-secondary-default">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-lg font-bold text-text-primary">
                Website &amp; pages
              </h3>
              <Badge variant="outline" className="text-[11px] font-mono">
                {totalPagesEnabled} / {SITE_PAGES_SCHEMA.length} pages on
              </Badge>
            </div>
            <p className="text-xs text-text-secondary mt-1.5 max-w-2xl leading-relaxed">
              Enable or disable entire public pages, or expand any page below to toggle its individual sections. Disabled pages are hidden from navigation and show an unavailable notice if visited directly.
            </p>
          </div>
          <PrimaryButton type="button" variant="primary" size="medium" leadingIcon={Save} className="shrink-0" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </PrimaryButton>
        </div>

        {saveMessage && (
          <div
            className={`px-6 sm:px-8 py-3 text-xs font-medium flex items-center gap-2 border-b border-separator-border ${
              saveMessage.type === "success"
                ? "bg-tag-green text-site-ink"
                : "bg-tag-red text-site-ink"
            }`}
          >
            {saveMessage.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{saveMessage.text}</span>
          </div>
        )}

        {/* Filter & Expand Controls */}
        <div className="p-4 sm:px-6 border-b border-separator-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-background-primary-default">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-text-tertiary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pages, routes, or sections..."
              className="pl-9 h-9 text-xs"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={expandAll}
              className="h-8 text-xs rounded-lg"
            >
              Expand All
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={collapseAll}
              className="h-8 text-xs rounded-lg"
            >
              Collapse All
            </Button>
          </div>
        </div>

        {/* Expandable Page List */}
        <div className="p-4 sm:p-6 space-y-3">
          {filteredPages.length === 0 ? (
            <div className="text-center py-10 text-xs text-text-secondary">
              No pages or sections match &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            filteredPages.map((page) => {
              const pageConfig = config[page.id] || { enabled: true, sections: {} };
              const isPageOn = pageConfig.enabled;
              const isExpanded = Boolean(expandedPages[page.id]);
              const activeSectionsCount = page.sections.filter(
                (s) => pageConfig.sections?.[s.id] ?? true
              ).length;

              return (
                <div
                  key={page.id}
                  className={`rounded-2xl border transition-all bg-background-primary-default overflow-hidden ${
                    isPageOn
                      ? "border-separator-border shadow-xs"
                      : "border-separator-border opacity-80"
                  }`}
                >
                  {/* Page Header Row */}
                  <div className="flex items-center justify-between gap-3 p-4 sm:px-5">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleExpand(page.id)}
                        aria-label={isExpanded ? `Collapse ${page.label}` : `Expand ${page.label}`}
                        className="h-8 w-8 rounded-lg shrink-0 text-text-secondary hover:bg-background-tertiary-default"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </Button>

                      <div
                        onClick={() => toggleExpand(page.id)}
                        className="min-w-0 flex-1 cursor-pointer select-none"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <Globe className="w-3.5 h-3.5 text-play-blue shrink-0" />
                          <span className="text-sm font-semibold text-text-primary truncate">
                            {page.label}
                          </span>
                          <Badge variant="outline" className="font-mono text-[10px] px-2 py-0">
                            {page.route}
                          </Badge>
                          <Badge
                            variant={isPageOn ? "default" : "secondary"}
                            className={`text-[10px] px-2 py-0 ${
                              isPageOn
                                ? "border-transparent bg-tag-green text-site-ink hover:bg-tag-green"
                                : "bg-background-tertiary-default text-text-secondary"
                            }`}
                          >
                            {isPageOn ? (
                              <span className="inline-flex items-center gap-1">
                                <Eye className="w-3 h-3" />
                                {activeSectionsCount}/{page.sections.length} sections
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1">
                                <EyeOff className="w-3 h-3" />
                                Page off
                              </span>
                            )}
                          </Badge>
                        </div>
                        <p className="text-xs text-text-secondary mt-0.5 truncate">
                          {page.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`text-[11px] font-semibold hidden sm:inline ${isPageOn ? "text-text-primary" : "text-text-tertiary"}`}>
                        {isPageOn ? "Enabled" : "Disabled"}
                      </span>
                      <Switch
                        checked={isPageOn}
                        onCheckedChange={() => handleTogglePage(page.id)}
                        aria-label={`Toggle ${page.label} page`}
                      />
                    </div>
                  </div>

                  {/* Expanded Sections Panel */}
                  {isExpanded && (
                    <div className="border-t border-separator-border bg-background-secondary-default px-4 sm:px-6 py-4 space-y-2.5">
                      <div className="flex items-center justify-between pb-1">
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-text-secondary font-semibold">
                          <Layers className="w-3.5 h-3.5" />
                          Sections inside {page.label}
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSetAllSections(page.id, true)}
                            className="h-7 px-2.5 text-[11px] text-play-blue"
                          >
                            Enable All
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSetAllSections(page.id, false)}
                            className="h-7 px-2.5 text-[11px] text-text-secondary hover:bg-background-tertiary-default"
                          >
                            Disable All
                          </Button>
                        </div>
                      </div>

                      {!isPageOn && (
                        <div className="text-[11px] bg-tag-yellow text-site-ink rounded-xl px-3 py-2">
                          This entire page is currently disabled. Section toggles are preserved and will take effect when the page is re-enabled.
                        </div>
                      )}

                      <div className="divide-y divide-separator-border rounded-xl border border-separator-border bg-background-primary-default overflow-hidden">
                        {page.sections.map((section) => {
                          const isSectionOn = pageConfig.sections?.[section.id] ?? true;
                          return (
                            <div
                              key={section.id}
                              onClick={() => handleToggleSection(page.id, section.id)}
                              className={`flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-background-secondary-default cursor-pointer ${
                                !isPageOn ? "opacity-60" : ""
                              }`}
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <Checkbox
                                  checked={isSectionOn}
                                  onCheckedChange={() => handleToggleSection(page.id, section.id)}
                                  onClick={(e) => e.stopPropagation()}
                                  aria-label={`Check ${section.label}`}
                                  className="mt-0.5 shrink-0"
                                />
                                <div className="min-w-0">
                                  <h4 className="text-xs sm:text-sm font-medium text-text-primary">
                                    {section.label}
                                  </h4>
                                  <p className="text-[11px] text-text-secondary mt-0.5">
                                    {section.description}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                                <span className={`text-[11px] font-medium hidden sm:inline ${isSectionOn ? "text-play-blue" : "text-text-tertiary"}`}>
                                  {isSectionOn ? "Visible" : "Hidden"}
                                </span>
                                <Switch
                                  checked={isSectionOn}
                                  onCheckedChange={() => handleToggleSection(page.id, section.id)}
                                  aria-label={`Toggle ${section.label}`}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
