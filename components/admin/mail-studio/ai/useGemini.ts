"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "@/components/ui";
import type { GeneratedEmailResult } from "@/lib/gemini";
import { getErrorMessage } from "../types";
import { AI_MERGE_TAGS, type EventDetails } from "./aiPresets";

const KEY_STORAGE = "gdg_gemini_api_key";

export interface GeminiStatus {
  loading: boolean;
  online: boolean;
  message: string;
  model?: string;
}

export interface SubjectIdea {
  text: string;
  style: string;
  emoji: string;
}

export interface GenerateRequest {
  prompt: string;
  category: string;
  tone: string;
  themeColor: string;
  details: EventDetails;
  templateFormat: "shortlisted" | "standard";
  negativePrompt: string;
  temperature: number;
  headerBannerUrl: string;
}

function readKey(): string {
  try {
    return window.localStorage.getItem(KEY_STORAGE) || "";
  } catch {
    return "";
  }
}

export function useGemini() {
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState<GeminiStatus>({ loading: true, online: false, message: "Checking Gemini…" });
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<GeneratedEmailResult | null>(null);
  const [subjects, setSubjects] = useState<SubjectIdea[]>([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);

  const checkStatus = useCallback(async (key: string) => {
    setStatus((s) => ({ ...s, loading: true }));
    try {
      const res = await fetch("/api/mail-sender/gemini", { headers: key ? { "x-gemini-key": key } : {} });
      const data = (await res.json()) as { connection?: { success?: boolean; message?: string; model?: string } };
      if (data.connection?.success) {
        setStatus({ loading: false, online: true, message: data.connection.message || "Gemini is online", model: data.connection.model });
        return;
      }
      if (key) {
        const post = await fetch("/api/mail-sender/gemini", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "test-key", apiKey: key }),
        });
        const p = (await post.json()) as { success?: boolean; message?: string; model?: string };
        setStatus({ loading: false, online: Boolean(p.success), message: p.message || "Key check failed", model: p.model });
        return;
      }
      setStatus({ loading: false, online: false, message: "No Gemini API key configured on the server. Add one to generate." });
    } catch (err) {
      setStatus({ loading: false, online: false, message: getErrorMessage(err) });
    }
  }, []);

  useEffect(() => {
    const saved = readKey();
    setApiKey(saved);
    void checkStatus(saved);
  }, [checkStatus]);

  const saveKey = useCallback(
    (key: string) => {
      const trimmed = key.trim();
      try {
        if (trimmed) window.localStorage.setItem(KEY_STORAGE, trimmed);
        else window.localStorage.removeItem(KEY_STORAGE);
      } catch {
        /* per-viewer convenience only */
      }
      setApiKey(trimmed);
      void checkStatus(trimmed);
    },
    [checkStatus],
  );

  const generate = useCallback(
    async (req: GenerateRequest) => {
      if (!req.prompt.trim()) {
        toast.error("Describe the email you want first.");
        return;
      }
      setGenerating(true);
      try {
        const res = await fetch("/api/mail-sender/gemini", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "generate",
            ...req,
            negativePrompt: req.negativePrompt.trim() || undefined,
            headerBannerUrl: req.headerBannerUrl || undefined,
            tags: AI_MERGE_TAGS.map((t) => t.tag),
            apiKey: apiKey || undefined,
          }),
        });
        const json = (await res.json()) as { success?: boolean; error?: string; data?: GeneratedEmailResult };
        if (!json.success || !json.data) throw new Error(json.error || "Gemini could not generate the email.");
        setResult(json.data);
        setSubjects(
          (json.data.suggestedSubjects ?? []).map((text, i) => ({
            text,
            style: ["Curiosity hook", "Urgent / action", "Community vibe"][i] ?? "Alternative",
            emoji: "✨",
          })),
        );
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setGenerating(false);
      }
    },
    [apiKey],
  );

  const moreSubjects = useCallback(
    async (topic: string, category: string) => {
      setLoadingSubjects(true);
      try {
        const res = await fetch("/api/mail-sender/gemini", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "generate-subjects", topic, category, apiKey: apiKey || undefined }),
        });
        const data = (await res.json()) as { success?: boolean; error?: string; subjects?: SubjectIdea[] };
        if (!data.success || !data.subjects) throw new Error(data.error || "No subject ideas returned.");
        setSubjects(data.subjects);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoadingSubjects(false);
      }
    },
    [apiKey],
  );

  return { apiKey, status, saveKey, generating, result, setResult, subjects, loadingSubjects, generate, moreSubjects };
}

export type GeminiState = ReturnType<typeof useGemini>;
