"use client";

import React, { useState, useEffect, useMemo } from "react";
import MDEditor from "@uiw/react-md-editor";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";
import { db } from "@/lib/firebase";
import {
  doc,
  getDoc,
  setDoc,
  query,
  collection,
  where,
  getDocs,
} from "firebase/firestore";
import {
  PlusIcon,
  TrashIcon,
  AtSymbolIcon,
  PencilSquareIcon,
  PaintBrushIcon,
  SparklesIcon,
  IdentificationIcon,
  LinkIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowTopRightOnSquareIcon,
} from "@heroicons/react/24/outline";
import {
  FaGithub,
  FaLinkedin,
  FaInstagram,
  FaTwitter,
  FaYoutube,
  FaGlobe,
} from "react-icons/fa";
import { ensureAbsoluteUrl, cn } from "@/lib/utils";
import Portrait from "@/components/site/Portrait";
import CustomImageUploader from "@/components/ui/CustomImageUploader";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Input,
  Textarea,
  Label,
  Badge,
  Button,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui";

interface SocialLink {
  platform: string;
  url: string;
}

interface CustomLink {
  label: string;
  url: string;
}

export interface CoreProfileData {
  uid: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  socialLinks: SocialLink[];
  customLinks: CustomLink[];
  batchYears: string[];
  cardBgColor?: string;
  cardFgColor?: string;
  skills?: string;
  nowSection?: string;
  bgPattern?: string;
  bannerUrl?: string;
  motto?: string;
  featuredProjects?: { title: string; url: string; imageUrl?: string }[];
  themePreset?: string;
  widgets?: { type: string; data: unknown }[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

interface CoreProfileModalProps {
  uid: string;
  displayName: string;
  photoURL?: string;
  onClose: () => void;
}

type TabType = "basics" | "theme" | "links" | "more";

const SOCIAL_PLATFORMS = [
  { id: "github", label: "GitHub", icon: FaGithub, placeholder: "https://github.com/yourhandle" },
  { id: "linkedin", label: "LinkedIn", icon: FaLinkedin, placeholder: "https://linkedin.com/in/yourhandle" },
  { id: "instagram", label: "Instagram", icon: FaInstagram, placeholder: "https://instagram.com/yourhandle" },
  { id: "twitter", label: "Twitter / X", icon: FaTwitter, placeholder: "https://twitter.com/yourhandle" },
  { id: "youtube", label: "YouTube", icon: FaYoutube, placeholder: "https://youtube.com/@yourchannel" },
  { id: "website", label: "Portfolio / Website", icon: FaGlobe, placeholder: "https://yourwebsite.com" },
];

const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

const THEME_PRESETS = [
  { id: "google-blue", label: "Google Blue", bg: "#4285F4", fg: "#ffffff", pattern: "grid" },
  { id: "google-green", label: "Google Green", bg: "#34A853", fg: "#ffffff", pattern: "dots" },
  { id: "google-yellow", label: "Google Amber", bg: "#FBBC04", fg: "#18191b", pattern: "mesh" },
  { id: "google-red", label: "Google Red", bg: "#EA4335", fg: "#ffffff", pattern: "grid" },
  { id: "slate-minimal", label: "Deep Slate", bg: "#1f2023", fg: "#e3e3e3", pattern: "dots" },
];

const SKILL_TAG_VARIANTS = [
  "tag-blue",
  "tag-green",
  "tag-yellow",
  "tag-red",
  "tag-lilac",
] as const;

function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[([^\]]+)\]\(.*?\)/g, "$1")
    .replace(/[#>*_~-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function CoreProfileModal({
  uid,
  displayName,
  photoURL,
  onClose,
}: CoreProfileModalProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("basics");
  const [showPreview, setShowPreview] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );

  const [username, setUsername] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState(photoURL || "");
  const [cardBgColor, setCardBgColor] = useState("#4285F4");
  const [cardFgColor, setCardFgColor] = useState("#ffffff");
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([
    { platform: "github", url: "" },
  ]);
  const [customLinks, setCustomLinks] = useState<CustomLink[]>([]);
  const [skills, setSkills] = useState("");
  const [nowSection, setNowSection] = useState("");
  const [bgPattern, setBgPattern] = useState("grid");
  const [bannerUrl, setBannerUrl] = useState("");
  const [motto, setMotto] = useState("");
  const [featuredProjects, setFeaturedProjects] = useState<
    { title: string; url: string; imageUrl?: string }[]
  >([]);
  const [themePreset, setThemePreset] = useState("google-blue");
  const [batchYears, setBatchYears] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDoc(doc(db, "coreProfiles", uid));
        if (snap.exists()) {
          const d = snap.data() as CoreProfileData;
          setUsername(d.username || "");
          setBio(d.bio || "");
          setAvatarUrl(d.avatarUrl || photoURL || "");
          setCardBgColor(d.cardBgColor || "#4285F4");
          setCardFgColor(d.cardFgColor || "#ffffff");
          setSocialLinks(
            d.socialLinks?.length ? d.socialLinks : [{ platform: "github", url: "" }]
          );
          setCustomLinks(d.customLinks || []);
          setBatchYears(d.batchYears || []);
          setSkills(d.skills || "");
          setNowSection(d.nowSection || "");
          setBgPattern(d.bgPattern || "grid");
          setBannerUrl(d.bannerUrl || "");
          setMotto(d.motto || "");
          setFeaturedProjects(d.featuredProjects || []);
          setThemePreset(d.themePreset || "google-blue");
        }
      } catch (e) {
        console.error("Error loading core profile:", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [uid, photoURL]);

  const validateUsername = async (value: string) => {
    setUsernameError("");
    if (!value) {
      setUsernameError("Username is required.");
      return false;
    }
    if (!USERNAME_REGEX.test(value)) {
      setUsernameError("3–20 chars: lowercase letters, numbers, underscores only.");
      return false;
    }
    setCheckingUsername(true);
    try {
      const q = query(collection(db, "coreProfiles"), where("username", "==", value));
      const snap = await getDocs(q);
      const taken = snap.docs.some((d) => d.id !== uid);
      if (taken) {
        setUsernameError("That username is already taken.");
        return false;
      }
    } catch {
      // Ignore offline errors during pre-check
    } finally {
      setCheckingUsername(false);
    }
    return true;
  };

  const addSocial = () =>
    setSocialLinks((prev) => [...prev, { platform: "github", url: "" }]);
  const removeSocial = (i: number) =>
    setSocialLinks((prev) => prev.filter((_, idx) => idx !== i));
  const updateSocial = (i: number, field: "platform" | "url", val: string) =>
    setSocialLinks((prev) =>
      prev.map((s, idx) => (idx === i ? { ...s, [field]: val } : s))
    );

  const addCustomLink = () =>
    setCustomLinks((prev) => [...prev, { label: "", url: "" }]);
  const removeCustomLink = (i: number) =>
    setCustomLinks((prev) => prev.filter((_, idx) => idx !== i));
  const updateCustomLink = (i: number, field: "label" | "url", val: string) =>
    setCustomLinks((prev) =>
      prev.map((l, idx) => (idx === i ? { ...l, [field]: val } : l))
    );

  const handleSave = async () => {
    setSaveMsg(null);
    const usernameOk = await validateUsername(username);
    if (!usernameOk) {
      setActiveTab("basics");
      return;
    }

    setSaving(true);
    try {
      const now = new Date();
      const snap = await getDoc(doc(db, "coreProfiles", uid));
      const existingBatchYears = snap.exists() ? snap.data().batchYears || [] : [];

      const profileData: CoreProfileData = {
        uid,
        username: username.toLowerCase().trim(),
        displayName,
        bio: bio.trim(),
        avatarUrl: avatarUrl.trim(),
        cardBgColor: cardBgColor || "#4285F4",
        cardFgColor: cardFgColor || "#ffffff",
        socialLinks: socialLinks
          .filter((s) => s.url.trim())
          .map((s) => ({ ...s, url: ensureAbsoluteUrl(s.url) })),
        customLinks: customLinks
          .filter((l) => l.url.trim() && l.label.trim())
          .map((l) => ({ ...l, url: ensureAbsoluteUrl(l.url) })),
        batchYears: existingBatchYears,
        skills: skills.trim(),
        nowSection: nowSection.trim(),
        bgPattern,
        bannerUrl: bannerUrl.trim(),
        motto: motto.trim(),
        featuredProjects: featuredProjects.filter((p) => p.title.trim() && p.url.trim()),
        themePreset,
        updatedAt: now,
      };

      if (!snap.exists()) profileData.createdAt = now;

      await setDoc(doc(db, "coreProfiles", uid), profileData, { merge: true });
      setSaveMsg({ ok: true, text: "Profile updated successfully!" });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to save profile.";
      setSaveMsg({ ok: false, text: msg });
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(null), 3000);
    }
  };

  const parsedSkills = useMemo(
    () =>
      skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 8),
    [skills]
  );

  const activeSocials = useMemo(
    () => socialLinks.filter((s) => s.url.trim()),
    [socialLinks]
  );

  const activeCustomLinks = useMemo(
    () => customLinks.filter((l) => l.label.trim() && l.url.trim()),
    [customLinks]
  );

  const bioPreview = useMemo(() => stripMarkdown(bio), [bio]);
  const activePresetLabel =
    THEME_PRESETS.find((p) => p.id === themePreset)?.label || "Custom Theme";

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent
        data-scroll-allow
        data-lenis-prevent
        className="w-[95vw] max-w-6xl h-[88vh] sm:h-[760px] p-0 gap-0 flex flex-col bg-white border border-site-line rounded-site-panel text-site-ink overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <DialogHeader className="flex flex-row items-center justify-between gap-4 px-5 sm:px-6 py-4 pr-12 border-b border-site-line bg-white shrink-0 space-y-0 text-left">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-site-control bg-tag-blue border border-site-line flex items-center justify-center shrink-0">
              <PencilSquareIcon className="w-5 h-5 text-g-blue" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="site-title text-lg font-bold text-site-ink truncate">
                Edit my public card
              </DialogTitle>
              <DialogDescription className="text-xs text-site-muted truncate">
                Configure your public showcase on GDG on Campus AJCE
              </DialogDescription>
            </div>
          </div>

          <Button
            type="button"
            variant="frame"
            size="sm"
            onClick={() => setShowPreview((prev) => !prev)}
            className="shrink-0 gap-1.5"
          >
            {showPreview ? (
              <>
                <EyeSlashIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Hide Preview</span>
                <span className="sm:hidden">Editor</span>
              </>
            ) : (
              <>
                <EyeIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Live Preview</span>
                <span className="sm:hidden">Preview</span>
              </>
            )}
          </Button>
        </DialogHeader>

        {loading ? (
          <div className="flex-1 flex items-center justify-center bg-site-wash/40">
            <div className="w-8 h-8 border-2 border-g-blue border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
            {/* Sidebar Nav Tabs */}
            <nav className="w-full md:w-52 border-b md:border-b-0 md:border-r border-site-line bg-site-wash/60 p-3 sm:p-4 flex flex-row md:flex-col gap-1.5 shrink-0 overflow-x-auto">
              {[
                { id: "basics", label: "Identity & Bio", icon: IdentificationIcon },
                { id: "theme", label: "Theme & Palette", icon: PaintBrushIcon },
                { id: "links", label: "Social & Links", icon: LinkIcon },
                { id: "more", label: "Skills & Now", icon: SparklesIcon },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(tab.id as TabType);
                      if (typeof window !== "undefined" && window.innerWidth < 1024) {
                        setShowPreview(false);
                      }
                    }}
                    className={cn(
                      "flex items-center gap-2.5 px-3 py-2.5 rounded-site-control text-xs font-semibold transition-all whitespace-nowrap md:w-full text-left cursor-pointer border",
                      active
                        ? "bg-tag-blue text-site-ink border-site-line shadow-xs"
                        : "text-site-muted hover:text-site-ink hover:bg-white border-transparent"
                    )}
                  >
                    <Icon className={cn("w-4 h-4 shrink-0", active ? "text-g-blue" : "")} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Editor Content */}
            <div
              className={cn(
                "flex-1 overflow-y-auto p-5 sm:p-7 space-y-6 bg-white",
                showPreview && "hidden lg:block"
              )}
            >
              {activeTab === "basics" && (
                <div className="space-y-5 max-w-xl">
                  <div>
                    <Label className="text-xs font-semibold text-site-ink block mb-1.5">
                      Username / Handle *
                    </Label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-site-muted">
                        <AtSymbolIcon className="w-4 h-4" />
                      </div>
                      <Input
                        type="text"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value.toLowerCase());
                          setUsernameError("");
                        }}
                        onBlur={() => username && validateUsername(username)}
                        placeholder="yourhandle"
                        className="w-full bg-white rounded-site-control pl-10 pr-4 h-10 text-site-ink text-sm font-mono border-site-line focus-visible:border-g-blue"
                      />
                    </div>
                    {checkingUsername && (
                      <p className="text-xs text-site-muted mt-1.5">Checking availability...</p>
                    )}
                    {usernameError && (
                      <p className="text-xs text-g-red mt-1.5">{usernameError}</p>
                    )}
                    {username && !usernameError && !checkingUsername && (
                      <p className="text-xs text-site-muted mt-1.5">
                        Public URL:{" "}
                        <span className="text-g-blue font-medium">/team/{username}</span>
                      </p>
                    )}
                  </div>

                  <div className="space-y-3">
                    <CustomImageUploader
                      value={avatarUrl}
                      onChange={setAvatarUrl}
                      folder="core-profiles"
                      fallbackUrl={photoURL}
                      label="Profile Photo"
                      description="Upload a JPG, PNG, or WebP photo to Firebase Storage."
                    />
                    <div>
                      <Label className="text-xs font-semibold text-site-ink block mb-1.5">
                        Direct Avatar URL
                      </Label>
                      <Input
                        type="url"
                        value={avatarUrl}
                        onChange={(e) => setAvatarUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full bg-white rounded-site-control px-4 h-10 text-site-ink text-xs font-mono border-site-line focus-visible:border-g-blue"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-xs font-semibold text-site-ink block mb-1.5">
                      Motto or Tagline
                    </Label>
                    <Input
                      type="text"
                      value={motto}
                      onChange={(e) => setMotto(e.target.value)}
                      placeholder="e.g. Building scalable cloud apps and mentoring engineers."
                      className="w-full bg-white rounded-site-control px-4 h-10 text-site-ink text-sm border-site-line focus-visible:border-g-blue"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-semibold text-site-ink block mb-1.5">
                      Bio (Markdown)
                    </Label>
                    <div
                      data-color-mode="light"
                      className="border border-site-line rounded-site-media overflow-hidden bg-white"
                    >
                      <MDEditor
                        value={bio}
                        onChange={(val) => setBio(val || "")}
                        preview="edit"
                        height={190}
                        visibleDragbar={false}
                        style={{ backgroundColor: "transparent", border: "none" }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "theme" && (
                <div className="space-y-6 max-w-xl">
                  <div>
                    <Label className="text-xs font-semibold text-site-ink block mb-3">
                      Color Presets
                    </Label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {THEME_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setThemePreset(preset.id);
                            setCardBgColor(preset.bg);
                            setCardFgColor(preset.fg);
                            setBgPattern(preset.pattern);
                          }}
                          className={cn(
                            "p-3 rounded-site-media border text-left flex items-center gap-3 transition-all cursor-pointer",
                            themePreset === preset.id
                              ? "bg-tag-blue/50 border-g-blue shadow-xs"
                              : "bg-site-wash border-site-line hover:bg-white"
                          )}
                        >
                          <div
                            className="w-5 h-5 rounded-full shrink-0 shadow-xs border border-black/10"
                            style={{ backgroundColor: preset.bg }}
                          />
                          <span className="text-xs font-semibold text-site-ink truncate">
                            {preset.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <Label className="text-xs font-semibold text-site-ink block mb-1.5">
                        Card Background
                      </Label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={cardBgColor}
                          onChange={(e) => setCardBgColor(e.target.value)}
                          className="w-10 h-10 rounded-site-control bg-transparent border border-site-line cursor-pointer shrink-0"
                        />
                        <Input
                          type="text"
                          value={cardBgColor}
                          onChange={(e) => setCardBgColor(e.target.value)}
                          className="w-full bg-white rounded-site-control h-10 text-xs font-mono border-site-line"
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-semibold text-site-ink block mb-1.5">
                        Card Foreground
                      </Label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={cardFgColor}
                          onChange={(e) => setCardFgColor(e.target.value)}
                          className="w-10 h-10 rounded-site-control bg-transparent border border-site-line cursor-pointer shrink-0"
                        />
                        <Input
                          type="text"
                          value={cardFgColor}
                          onChange={(e) => setCardFgColor(e.target.value)}
                          className="w-full bg-white rounded-site-control h-10 text-xs font-mono border-site-line"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "links" && (
                <div className="space-y-6 max-w-xl">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <Label className="text-xs font-semibold text-site-ink">
                        Social Links
                      </Label>
                      <button
                        type="button"
                        onClick={addSocial}
                        className="text-xs text-g-blue hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                      >
                        <PlusIcon className="w-3.5 h-3.5" /> Add Link
                      </button>
                    </div>
                    <div className="space-y-3">
                      {socialLinks.map((s, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <Select
                            value={s.platform}
                            onValueChange={(val) => updateSocial(idx, "platform", val)}
                          >
                            <SelectTrigger className="w-40 bg-white border-site-line rounded-site-control h-10 text-xs text-site-ink shrink-0">
                              <SelectValue placeholder="Platform" />
                            </SelectTrigger>
                            <SelectContent>
                              {SOCIAL_PLATFORMS.map((p) => (
                                <SelectItem key={p.id} value={p.id}>
                                  {p.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Input
                            type="url"
                            value={s.url}
                            onChange={(e) => updateSocial(idx, "url", e.target.value)}
                            placeholder={
                              SOCIAL_PLATFORMS.find((p) => p.id === s.platform)?.placeholder ||
                              "https://..."
                            }
                            className="flex-1 bg-white rounded-site-control h-10 text-xs font-mono border-site-line"
                          />
                          <button
                            type="button"
                            onClick={() => removeSocial(idx)}
                            className="p-2 text-site-muted hover:text-g-red transition-colors cursor-pointer"
                            aria-label="Remove social link"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-site-line">
                    <div className="flex items-center justify-between mb-3">
                      <Label className="text-xs font-semibold text-site-ink">
                        Custom Links
                      </Label>
                      <button
                        type="button"
                        onClick={addCustomLink}
                        className="text-xs text-g-blue hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                      >
                        <PlusIcon className="w-3.5 h-3.5" /> Add Link
                      </button>
                    </div>
                    {customLinks.length === 0 ? (
                      <p className="text-xs text-site-muted">
                        Add custom links to your resume, portfolio, or featured project.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {customLinks.map((l, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <Input
                              type="text"
                              value={l.label}
                              onChange={(e) => updateCustomLink(idx, "label", e.target.value)}
                              placeholder="Label"
                              className="w-36 bg-white rounded-site-control h-10 text-xs border-site-line"
                            />
                            <Input
                              type="url"
                              value={l.url}
                              onChange={(e) => updateCustomLink(idx, "url", e.target.value)}
                              placeholder="https://..."
                              className="flex-1 bg-white rounded-site-control h-10 text-xs font-mono border-site-line"
                            />
                            <button
                              type="button"
                              onClick={() => removeCustomLink(idx)}
                              className="p-2 text-site-muted hover:text-g-red transition-colors cursor-pointer"
                              aria-label="Remove custom link"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "more" && (
                <div className="space-y-6 max-w-xl">
                  <div>
                    <Label className="text-xs font-semibold text-site-ink block mb-1.5">
                      Skills / Focus Areas (Comma-separated)
                    </Label>
                    <Input
                      type="text"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                      placeholder="e.g. Flutter, Android Jetpack, Gemini API, Cloud Run, Firebase"
                      className="w-full bg-white rounded-site-control h-10 text-site-ink text-sm border-site-line"
                    />
                    {parsedSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {parsedSkills.map((skill, idx) => (
                          <Badge
                            key={`${skill}-${idx}`}
                            variant={SKILL_TAG_VARIANTS[idx % SKILL_TAG_VARIANTS.length]}
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <Label className="text-xs font-semibold text-site-ink block mb-1.5">
                      What I&apos;m Working On (&quot;Now&quot; Section)
                    </Label>
                    <Textarea
                      value={nowSection}
                      onChange={(e) => setNowSection(e.target.value)}
                      rows={3}
                      placeholder="Exploring LLM agents and preparing the next GDG workshop..."
                      className="w-full bg-white rounded-site-control p-3 text-site-ink text-xs border-site-line"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Live Preview Pane */}
            {showPreview && (
              <aside className="flex-1 lg:flex-none lg:w-[360px] xl:w-[390px] border-t lg:border-t-0 lg:border-l border-site-line bg-site-wash/70 p-5 sm:p-6 overflow-y-auto shrink-0">
                <div className="flex items-center justify-between mb-3">
                  <span className="site-kicker text-xs font-semibold text-site-muted">
                    Live Card Preview
                  </span>
                  <Badge variant="tag-outline" className="text-[11px]">
                    {activePresetLabel}
                  </Badge>
                </div>

                {/* Campus Sky Public Card Preview */}
                <div className="rounded-site-card bg-white border border-site-line overflow-hidden shadow-sm">
                  {/* Accent Header */}
                  <div
                    className="px-5 pt-5 pb-4 transition-colors"
                    style={{ backgroundColor: cardBgColor, color: cardFgColor }}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="relative w-16 h-16 rounded-site-media overflow-hidden bg-white/20 border border-white/30 shrink-0">
                        <Portrait
                          name={displayName || "GDG Member"}
                          src={avatarUrl || photoURL}
                          initialsClassName="text-xl"
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="site-title text-lg font-bold leading-tight truncate">
                          {displayName || "Member Name"}
                        </h3>
                        <p className="text-xs opacity-90 font-mono truncate mt-0.5">
                          @{username || "yourhandle"}
                        </p>
                        {batchYears.length > 0 && (
                          <p className="text-[11px] opacity-80 mt-1">
                            Batch {batchYears.join(", ")}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 space-y-4">
                    {motto ? (
                      <p className="text-sm font-medium text-site-ink leading-snug">
                        “{motto}”
                      </p>
                    ) : (
                      <p className="text-xs text-site-muted italic">
                        Add a motto or tagline to introduce yourself...
                      </p>
                    )}

                    {bioPreview ? (
                      <p className="text-xs text-site-body leading-relaxed line-clamp-4">
                        {bioPreview}
                      </p>
                    ) : (
                      <p className="text-xs text-site-muted">
                        Your markdown bio summary will appear here.
                      </p>
                    )}

                    {nowSection.trim() && (
                      <div className="rounded-site-control bg-site-wash border border-site-line p-3">
                        <p className="text-[11px] font-semibold text-site-muted uppercase tracking-wide mb-1">
                          Now
                        </p>
                        <p className="text-xs text-site-body line-clamp-2">
                          {nowSection}
                        </p>
                      </div>
                    )}

                    {parsedSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {parsedSkills.map((skill, idx) => (
                          <Badge
                            key={`${skill}-${idx}`}
                            variant={SKILL_TAG_VARIANTS[idx % SKILL_TAG_VARIANTS.length]}
                            className="text-[11px]"
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {(activeSocials.length > 0 || activeCustomLinks.length > 0) && (
                      <div className="pt-3 border-t border-site-line space-y-2.5">
                        {activeSocials.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {activeSocials.map((s, idx) => {
                              const plat = SOCIAL_PLATFORMS.find((p) => p.id === s.platform);
                              const Icon = plat?.icon || FaGlobe;
                              return (
                                <span
                                  key={`${s.platform}-${idx}`}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-site-wash border border-site-line text-[11px] font-medium text-site-ink"
                                >
                                  <Icon className="w-3 h-3 text-g-blue" />
                                  {plat?.label || s.platform}
                                </span>
                              );
                            })}
                          </div>
                        )}

                        {activeCustomLinks.length > 0 && (
                          <div className="space-y-1.5">
                            {activeCustomLinks.map((l, idx) => (
                              <div
                                key={`${l.label}-${idx}`}
                                className="flex items-center justify-between px-3 py-1.5 rounded-site-control bg-site-wash border border-site-line text-xs text-site-ink"
                              >
                                <span className="font-medium truncate">{l.label}</span>
                                <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 text-site-muted shrink-0" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-[11px] text-site-muted mt-3 text-center">
                  Preview updates live as you edit your profile.
                </p>
              </aside>
            )}
          </div>
        )}

        {/* Footer */}
        <DialogFooter className="px-5 sm:px-6 py-4 border-t border-site-line bg-white flex flex-row items-center justify-between gap-3 shrink-0 sm:justify-between">
          <div className="min-w-0">
            {saveMsg && (
              <p
                className={cn(
                  "text-xs font-semibold truncate",
                  saveMsg.ok ? "text-g-green" : "text-g-red"
                )}
              >
                {saveMsg.text}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <Button type="button" variant="frame" size="square" onClick={onClose}>
              Close
            </Button>
            <Button
              type="button"
              variant="blue"
              size="square"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Profile"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
