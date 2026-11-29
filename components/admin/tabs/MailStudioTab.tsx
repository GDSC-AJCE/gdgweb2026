"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  Layout,
  Zap,
  Key,
  ShieldCheck,
  Radio,
  Save,
  FileCode2,
  Globe,
  DownloadCloud,
  CheckCircle,
  FileText,
  Search,
  Monitor,
  Smartphone,
  RotateCw,
  PlusCircle,
  Trash2,
  Edit2,
  Code,
  Sparkles,
  Image as ImageIcon,
  Check,
  X,
  ExternalLink,
  Copy,
  AlertCircle,
  Clock,
  Loader2,
  Palette,
  Megaphone,
  Maximize2,
  Wand2,
  Upload,
} from "lucide-react";
import * as XLSX from "xlsx";
import GeminiMailStudio from "./GeminiMailStudio";

declare global {
  interface Window {
    unlayer?: any;
  }
}

interface Recipient {
  id: number;
  name: string;
  email: string;
  category: string;
  team: string;
  time: string;
  time_slot: string;
  date: string;
  meet_link?: string;
  whatsapp_link?: string;
  status: "Pending" | "Sent";
  isValid: boolean;
  selected?: boolean;
}

interface TemplateMeta {
  id: string;
  name: string;
  hasDesign: boolean;
  type: string;
}

export default function MailStudioTab() {
  // Main view state: 'dispatch', 'gemini', or 'studio'
  const [activeView, setActiveView] = useState<"dispatch" | "gemini" | "studio">("dispatch");

  // Engine state: 'gateway' or 'password'
  const [engineTab, setEngineTab] = useState<"gateway" | "password">("gateway");

  // AI Subject Generator Modal state
  const [aiSubjectModalOpen, setAiSubjectModalOpen] = useState(false);
  const [aiSubjectTopic, setAiSubjectTopic] = useState("");
  const [aiSubjectSuggestions, setAiSubjectSuggestions] = useState<
    { text: string; style: string; emoji: string }[]
  >([]);
  const [loadingAiSubjects, setLoadingAiSubjects] = useState(false);

  // Recipients source state: 'sheet' or 'csv'
  const [sourceTab, setSourceTab] = useState<"sheet" | "csv">("sheet");

  // Config & Gateway states
  const [gatewayUrl, setGatewayUrl] = useState(
    "https://script.google.com/macros/s/AKfycbxcIThvSrqiIT-4lKcJA-Z5EjGfwWtbXWMpljIL4ebMhfaNWX-OD2nJ_9qDosCcwq7O/exec"
  );
  const [gatewayApiKey, setGatewayApiKey] = useState("gdgajce");
  const [senderName, setSenderName] = useState("GDG on Campus AJCE");
  const [senderEmail, setSenderEmail] = useState("dsc@amaljyothi.ac.in");
  const [appPassword, setAppPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Gateway status
  const [gatewayStatus, setGatewayStatus] = useState<{
    tested: boolean;
    online: boolean;
    quota?: number;
    message?: string;
    loading: boolean;
  }>({ tested: false, online: false, loading: false });

  // Google Sheet states
  const [sheetId, setSheetId] = useState(
    "https://docs.google.com/spreadsheets/d/1vn4T6EPHooqKAsAfAJWBH3MT__v3drPs9oce7V4SWIw/edit"
  );
  const [sheetTabs, setSheetTabs] = useState<{ name: string; gid: string }[]>([
    { name: "Not Shortlisted", gid: "0" },
  ]);
  const [selectedSheetTab, setSelectedSheetTab] = useState("Not Shortlisted");
  const [fetchingTabs, setFetchingTabs] = useState(false);
  const [loadingSheetData, setLoadingSheetData] = useState(false);

  // CSV Data state
  const [csvText, setCsvText] = useState("");

  // Recipients
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Templates
  const [templates, setTemplates] = useState<TemplateMeta[]>([]);
  const [activeTemplate, setActiveTemplate] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("gdg_mail_active_template") || "not-shortlisted";
    }
    return "not-shortlisted";
  });
  const [emailSubject, setEmailSubject] = useState(
    "Update on your GDG on Campus AJCE Core Team Application"
  );

  useEffect(() => {
    if (activeTemplate && typeof window !== "undefined") {
      localStorage.setItem("gdg_mail_active_template", activeTemplate);
    }
  }, [activeTemplate]);

  // Preview
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [refreshingPreview, setRefreshingPreview] = useState(false);
  const [fullscreenPreviewOpen, setFullscreenPreviewOpen] = useState(false);

  // Sending progress
  const [isSending, setIsSending] = useState(false);
  const [sendProgress, setSendProgress] = useState({
    current: 0,
    total: 0,
    percent: 0,
    statusText: "",
    successCount: 0,
    failCount: 0,
  });

  // Modals
  const [testModalOpen, setTestModalOpen] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [sendingTest, setSendingTest] = useState(false);
  const [testResult, setTestResult] = useState<{ success?: boolean; message?: string } | null>(
    null
  );

  const [appsScriptModalOpen, setAppsScriptModalOpen] = useState(false);
  const [websiteModalOpen, setWebsiteModalOpen] = useState(false);

  const [newTemplateModalOpen, setNewTemplateModalOpen] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState("");
  const [newTemplatePreset, setNewTemplatePreset] = useState<"blank" | "hero" | "announcement">(
    "blank"
  );

  const [renameModalOpen, setRenameModalOpen] = useState(false);
  const [editTemplateName, setEditTemplateName] = useState("");
  const [renamingTemplate, setRenamingTemplate] = useState(false);

  const [figmaModalOpen, setFigmaModalOpen] = useState(false);
  const [figmaUrl, setFigmaUrl] = useState("");
  const [figmaToken, setFigmaToken] = useState("");
  const [figmaTemplateName, setFigmaTemplateName] = useState("figma-email");
  const [figmaImporting, setFigmaImporting] = useState(false);
  const [figmaAlert, setFigmaAlert] = useState<{ success?: boolean; text?: string } | null>(null);

  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportedHtml, setExportedHtml] = useState("");

  // Unlayer Editor state
  const [isUnlayerReady, setIsUnlayerReady] = useState(false);
  const unlayerInitRef = useRef(false);
  const pendingUnlayerDesignRef = useRef<{ design: any; html: string } | null>(null);

  // AI Copilot for Visual Editor (Unlayer)
  const [aiCopilotOpen, setAiCopilotOpen] = useState(false);
  const [aiCopilotGoal, setAiCopilotGoal] = useState("more_engaging");
  const [aiCopilotPrompt, setAiCopilotPrompt] = useState("");
  const [isUpdatingWithAi, setIsUpdatingWithAi] = useState(false);
  const [aiCopilotSummary, setAiCopilotSummary] = useState<string | null>(null);
  const [aiCopilotError, setAiCopilotError] = useState<string | null>(null);

  // 1. Initial Load: Fetch Server Config & Templates
  useEffect(() => {
    async function loadConfig() {
      try {
        const res = await fetch("/api/mail-sender/config");
        if (res.ok) {
          const data = await res.json();
          if (data.gatewayUrl) setGatewayUrl(data.gatewayUrl);
          if (data.gatewayApiKey) setGatewayApiKey(data.gatewayApiKey);
          if (data.senderName) setSenderName(data.senderName);
          if (data.senderEmail) setSenderEmail(data.senderEmail);
          if (data.sheetId) setSheetId(data.sheetId);
          if (data.sheetName) setSelectedSheetTab(data.sheetName);
          if (data.defaultSubject) setEmailSubject(data.defaultSubject);
        }
      } catch (e) {}
    }

    async function loadTemplatesList() {
      try {
        const res = await fetch("/api/mail-sender/templates", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data.templates && data.templates.length > 0) {
            setTemplates(data.templates);
            const savedTemplate =
              typeof window !== "undefined"
                ? localStorage.getItem("gdg_mail_active_template")
                : null;
            if (savedTemplate && data.templates.some((t: any) => t.id === savedTemplate)) {
              setActiveTemplate(savedTemplate);
            } else if (!data.templates.some((t: any) => t.id === activeTemplate)) {
              setActiveTemplate(data.templates[0].id);
            }
          }
        }
      } catch (e) {}
    }

    loadConfig();
    loadTemplatesList();

    // Check if coming from Event Mailer with pre-populated attendees
    try {
      const storedRecipients = localStorage.getItem("gdg_mail_studio_recipients");
      if (storedRecipients) {
        const parsed = JSON.parse(storedRecipients);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setRecipients(parsed);
        }
      }
      const storedEventTitle = localStorage.getItem("gdg_mail_studio_event_title");
      if (storedEventTitle) {
        setEmailSubject(`Update regarding ${storedEventTitle} — GDG on Campus AJCE`);
      }
    } catch (e) {}
  }, []);

  // 2. Fetch live sheet tabs when sheetId changes or on start
  const handleFetchSheetTabs = async () => {
    if (!sheetId.trim()) return;
    setFetchingTabs(true);
    try {
      const res = await fetch("/api/mail-sender/sheet/tabs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sheetId }),
      });
      const data = await res.json();
      if (data.tabs && data.tabs.length > 0) {
        setSheetTabs(data.tabs);
        if (!data.tabs.some((t: any) => t.name === selectedSheetTab)) {
          setSelectedSheetTab(data.tabs[0].name);
        }
      }
    } catch (e) {
    } finally {
      setFetchingTabs(false);
    }
  };

  // 3. Test Gateway Connectivity
  const handleTestGateway = async () => {
    setGatewayStatus({ tested: false, online: false, loading: true });
    try {
      const res = await fetch("/api/mail-sender/gateway/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gatewayUrl, gatewayApiKey }),
      });
      const data = await res.json();
      if (data.success) {
        setGatewayStatus({
          tested: true,
          online: true,
          quota: data.remainingDailyQuota,
          message: `Gateway Online! Remaining Daily Quota: ${data.remainingDailyQuota ?? "1,500"}`,
          loading: false,
        });
      } else {
        setGatewayStatus({
          tested: true,
          online: false,
          message: data.error || "Gateway connection failed",
          loading: false,
        });
      }
    } catch (err: any) {
      setGatewayStatus({
        tested: true,
        online: false,
        message: err.message,
        loading: false,
      });
    }
  };

  // 4. Save Gateway & Engine Settings
  const handleSaveSettings = async () => {
    try {
      const res = await fetch("/api/mail-sender/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gatewayUrl,
          gatewayApiKey,
          senderName,
          senderEmail,
          sheetId,
          sheetName: selectedSheetTab,
          appPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert("Configuration saved successfully!");
      } else {
        alert("Failed to save: " + data.error);
      }
    } catch (e: any) {
      alert("Error saving config: " + e.message);
    }
  };

  // 5. Load Recipients from Google Sheet
  const handleLoadFromSheet = async () => {
    setLoadingSheetData(true);
    try {
      const selectedTabObj = sheetTabs.find((t) => t.name === selectedSheetTab);
      const res = await fetch("/api/mail-sender/recipients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sheetId,
          sheetName: selectedSheetTab,
          gid: selectedTabObj?.gid,
        }),
      });
      const data = await res.json();
      if (data.success && data.recipients) {
        setRecipients(data.recipients.map((r: any) => ({ ...r, selected: true })));
      } else {
        alert(data.error || "Could not load sheet recipients.");
      }
    } catch (err: any) {
      alert("Failed to load recipients: " + err.message);
    } finally {
      setLoadingSheetData(false);
    }
  };

  // 6. Parse CSV or Excel File
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const data = evt.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const firstSheetName = workbook.SheetNames[0];
        const csvContent = XLSX.utils.sheet_to_csv(workbook.Sheets[firstSheetName]);
        setCsvText(csvContent);
        await parseCsvData(csvContent);
      } catch (err: any) {
        alert("Error parsing file: " + err.message);
      }
    };
    reader.readAsBinaryString(file);
  };

  const parseCsvData = async (rawCsv: string) => {
    if (!rawCsv.trim()) return;
    try {
      const res = await fetch("/api/mail-sender/recipients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csvData: rawCsv }),
      });
      const data = await res.json();
      if (data.success && data.recipients) {
        setRecipients(data.recipients.map((r: any) => ({ ...r, selected: true })));
      } else {
        alert(data.error || "Could not parse CSV.");
      }
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  };

  // 7. Live Preview Generation
  const refreshPreview = async () => {
    setRefreshingPreview(true);
    try {
      const sampleRecipient = recipients.find((r) => r.selected) ||
        recipients[0] || {
          name: "Rahul Sharma",
          email: "rahul@amaljyothi.ac.in",
          category: "Web Team",
          team: "Web Team",
        };

      const res = await fetch("/api/mail-sender/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateName: activeTemplate,
          recipient: sampleRecipient,
        }),
      });
      const data = await res.json();
      if (data.success && data.html) {
        setPreviewHtml(data.html);
      }
    } catch (e) {
    } finally {
      setRefreshingPreview(false);
    }
  };

  useEffect(() => {
    refreshPreview();
  }, [activeTemplate]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && fullscreenPreviewOpen) {
        setFullscreenPreviewOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [fullscreenPreviewOpen]);

  // 8. Send Test Email
  const handleSendTestEmail = async () => {
    if (!testEmail.trim()) {
      setTestResult({ success: false, message: "Please enter your test email address." });
      return;
    }
    setSendingTest(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/mail-sender/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toEmail: testEmail.trim(),
          templateName: activeTemplate,
          senderName,
          gatewayUrl,
          gatewayApiKey,
          appPassword,
        }),
      });
      const data = await res.json();
      setTestResult({
        success: data.success,
        message: data.message || data.error,
      });
    } catch (err: any) {
      setTestResult({ success: false, message: err.message });
    } finally {
      setSendingTest(false);
    }
  };

  // 9. Bulk Batch Dispatch with SSE Progress
  const handleStartBatchSend = async () => {
    const selectedRecipients = recipients.filter((r) => r.selected);
    if (!selectedRecipients.length) {
      alert("Please select at least 1 recipient to dispatch emails.");
      return;
    }

    if (
      !confirm(
        `Are you sure you want to broadcast personalized emails to ${selectedRecipients.length} recipients?`
      )
    ) {
      return;
    }

    setIsSending(true);
    setSendProgress({
      current: 0,
      total: selectedRecipients.length,
      percent: 0,
      statusText: "Initiating dispatch engine...",
      successCount: 0,
      failCount: 0,
    });

    try {
      const response = await fetch("/api/mail-sender/send-batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipients: selectedRecipients,
          templateName: activeTemplate,
          subject: emailSubject,
          delay: 800,
          senderName,
          gatewayUrl,
          gatewayApiKey,
          appPassword,
        }),
      });

      if (!response.body) {
        throw new Error("ReadableStream not supported by response");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const matchEvent = line.match(/^event:\s*(\w+)/m);
          const matchData = line.match(/^data:\s*(.*)/m);
          if (matchEvent && matchData) {
            const eventType = matchEvent[1];
            try {
              const eventData = JSON.parse(matchData[1]);

              if (eventType === "progress") {
                const percent = Math.round((eventData.index / eventData.total) * 100);
                setSendProgress((prev) => ({
                  ...prev,
                  current: eventData.index,
                  total: eventData.total,
                  percent,
                  statusText: eventData.success
                    ? `Sent: ${eventData.recipient.name} (${eventData.recipient.email})`
                    : `Failed: ${eventData.recipient.name} - ${eventData.error}`,
                  successCount: eventData.successCount,
                  failCount: eventData.failCount,
                }));

                // Update row status in table
                setRecipients((prev) =>
                  prev.map((r) =>
                    r.email === eventData.recipient.email
                      ? { ...r, status: eventData.success ? "Sent" : "Pending" }
                      : r
                  )
                );
              } else if (eventType === "done") {
                setSendProgress((prev) => ({
                  ...prev,
                  statusText: `Completed! Sent: ${eventData.successCount}, Failed: ${eventData.failCount}`,
                  percent: 100,
                }));
              } else if (eventType === "cancelled") {
                setSendProgress((prev) => ({
                  ...prev,
                  statusText: "Dispatch cancelled by admin.",
                }));
              }
            } catch (e) {}
          }
        }
      }
    } catch (err: any) {
      alert("Error sending batch: " + err.message);
    } finally {
      setIsSending(false);
    }
  };

  const handleCancelSend = async () => {
    try {
      await fetch("/api/mail-sender/cancel", { method: "POST" });
    } catch (e) {}
  };

  // 10. Unlayer Drag & Drop Editor Integration
  const applyDesignToUnlayer = (design: any, html: string) => {
    if (!window.unlayer) return;
    try {
      if (design && design.body && Array.isArray(design.body.rows)) {
        window.unlayer.loadDesign(design);
      } else if (html) {
        window.unlayer.loadDesign({
          counters: { u_row: 1, u_column: 1 },
          body: {
            rows: [
              {
                cells: [1],
                columns: [
                  {
                    contents: [{ type: "html", values: { html } }],
                  },
                ],
              },
            ],
            values: {
              backgroundColor: "#f8fafc",
              contentWidth: "600px",
              fontFamily: { label: "Google Sans", value: "'Google Sans', Roboto, sans-serif" },
            },
          },
        });
      }
    } catch (e) {
      console.error("Error loading design into Unlayer:", e);
    }
  };

  useEffect(() => {
    if (activeView !== "studio") return;

    if (!window.unlayer) {
      const script = document.createElement("script");
      script.src = "https://editor.unlayer.com/embed.js";
      script.async = true;
      script.onload = () => {
        initUnlayer();
      };
      document.body.appendChild(script);
    } else {
      initUnlayer();
    }

    function initUnlayer() {
      if (unlayerInitRef.current) {
        if (pendingUnlayerDesignRef.current) {
          applyDesignToUnlayer(
            pendingUnlayerDesignRef.current.design,
            pendingUnlayerDesignRef.current.html
          );
          pendingUnlayerDesignRef.current = null;
        } else {
          loadTemplateToEditor(activeTemplate);
        }
        return;
      }

      window.unlayer.init({
        id: "unlayer-editor-container",
        projectId: 0,
        displayMode: "email",
        appearance: {
          theme: "light",
          panels: {
            tools: {
              dock: "left",
            },
          },
        },
      });

      window.unlayer.addEventListener("editor:ready", () => {
        unlayerInitRef.current = true;
        setIsUnlayerReady(true);
        if (pendingUnlayerDesignRef.current) {
          applyDesignToUnlayer(
            pendingUnlayerDesignRef.current.design,
            pendingUnlayerDesignRef.current.html
          );
          pendingUnlayerDesignRef.current = null;
        } else {
          loadTemplateToEditor(activeTemplate);
        }
      });
    }
  }, [activeView]);

  const loadTemplateToEditor = async (templateName: string) => {
    if (!window.unlayer) return;
    try {
      const res = await fetch(`/api/mail-sender/templates/${templateName}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        applyDesignToUnlayer(data.design, data.content);
      }
    } catch (e) {
      console.error("Error loading template to editor:", e);
    }
  };

  const handleSaveUnlayerDesign = () => {
    if (!window.unlayer) return;
    window.unlayer.exportHtml(async (data: any) => {
      const { html, design } = data;
      try {
        const activeMeta = templates.find((t) => t.id === activeTemplate);
        const res = await fetch(`/api/mail-sender/templates/${activeTemplate}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: activeMeta?.name || activeTemplate,
            content: html,
            design,
          }),
        });
        const resData = await res.json();
        if (resData.success) {
          if (typeof window !== "undefined") {
            localStorage.setItem("gdg_mail_active_template", activeTemplate);
          }
          alert(`Template '${activeTemplate}' saved successfully!`);
          refreshPreview();
        } else {
          alert("Failed to save: " + resData.error);
        }
      } catch (err: any) {
        alert("Error saving template: " + err.message);
      }
    });
  };

  const handleSaveAndApply = () => {
    if (!window.unlayer) return;
    window.unlayer.exportHtml(async (data: any) => {
      const { html, design } = data;
      try {
        const activeMeta = templates.find((t) => t.id === activeTemplate);
        await fetch(`/api/mail-sender/templates/${activeTemplate}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: activeMeta?.name || activeTemplate,
            content: html,
            design,
          }),
        });
        if (typeof window !== "undefined") {
          localStorage.setItem("gdg_mail_active_template", activeTemplate);
        }
        setActiveView("dispatch");
        refreshPreview();
      } catch (e) {
        setActiveView("dispatch");
      }
    });
  };

  const handleCreateNewTemplate = async () => {
    if (!newTemplateName.trim()) return;
    const cleanName = newTemplateName.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-");

    let initialDesign: any = {
      counters: { u_row: 1, u_column: 1 },
      body: {
        rows: [
          {
            cells: [1],
            columns: [
              {
                contents: [
                  {
                    type: "heading",
                    values: {
                      text: newTemplateName,
                      headingType: "h1",
                      textAlign: "center",
                      color: "#1A73E8",
                    },
                  },
                  {
                    type: "text",
                    values: {
                      text: "<p>Dear {{name}},</p><p>Welcome to Google Developer Groups on Campus AJCE!</p>",
                      lineHeight: "160%",
                      color: "#374151",
                    },
                  },
                ],
              },
            ],
          },
        ],
        values: {
          backgroundColor: "#f8fafc",
          contentWidth: "600px",
          fontFamily: { label: "Google Sans", value: "'Google Sans', Roboto, sans-serif" },
        },
      },
    };

    try {
      const res = await fetch(`/api/mail-sender/templates/${cleanName}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newTemplateName.trim(),
          design: initialDesign,
          content: `<h1>${newTemplateName}</h1><p>Dear {{name}}, Welcome to Google Developer Groups on Campus AJCE!</p>`,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to create template");
      }

      const listRes = await fetch("/api/mail-sender/templates", { cache: "no-store" });
      if (listRes.ok) {
        const listData = await listRes.json();
        if (listData.templates) {
          setTemplates(listData.templates);
        }
      } else {
        setTemplates((prev) => [
          ...prev.filter((t) => t.id !== cleanName),
          { id: cleanName, name: newTemplateName, hasDesign: true, type: "html" },
        ]);
      }

      setActiveTemplate(cleanName);
      if (typeof window !== "undefined") {
        localStorage.setItem("gdg_mail_active_template", cleanName);
      }
      setNewTemplateModalOpen(false);
      setNewTemplateName("");
      if (activeView === "studio" && window.unlayer) {
        window.unlayer.loadDesign(initialDesign);
      }
      refreshPreview();
    } catch (e: any) {
      alert("Error creating template: " + e.message);
    }
  };

  const handleDeleteTemplate = async () => {
    if (!confirm(`Are you sure you want to permanently delete template '${activeTemplate}'?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/mail-sender/templates/${activeTemplate}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        const remaining = templates.filter((t) => t.id !== activeTemplate);
        setTemplates(remaining);
        const nextActive = remaining.length > 0 ? remaining[0].id : "not-shortlisted";
        setActiveTemplate(nextActive);
        if (typeof window !== "undefined") {
          localStorage.setItem("gdg_mail_active_template", nextActive);
        }
        refreshPreview();
      } else {
        alert("Failed to delete template: " + (data.error || "Unknown error"));
      }
    } catch (e: any) {
      alert("Error deleting: " + e.message);
    }
  };

  const handleOpenRenameModal = () => {
    const curr = templates.find((t) => t.id === activeTemplate);
    setEditTemplateName(curr?.name || activeTemplate);
    setRenameModalOpen(true);
  };

  const handleConfirmRenameTemplate = async () => {
    const trimmed = editTemplateName.trim();
    if (!trimmed) {
      alert("Please provide a valid template name.");
      return;
    }

    try {
      setRenamingTemplate(true);
      const res = await fetch(`/api/mail-sender/templates/${activeTemplate}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to rename template");
      }

      setTemplates((prev) =>
        prev.map((t) => (t.id === activeTemplate ? { ...t, name: trimmed } : t))
      );

      try {
        const listRes = await fetch("/api/mail-sender/templates", { cache: "no-store" });
        if (listRes.ok) {
          const listData = await listRes.json();
          if (listData.templates) {
            setTemplates(listData.templates);
          }
        }
      } catch (err) {}

      setRenameModalOpen(false);
    } catch (err: any) {
      alert("Error renaming template: " + err.message);
    } finally {
      setRenamingTemplate(false);
    }
  };

  const handleExportHtml = () => {
    if (!window.unlayer) return;
    window.unlayer.exportHtml((data: any) => {
      setExportedHtml(data.html);
      setExportModalOpen(true);
    });
  };

  const handleFigmaImport = async () => {
    if (!figmaUrl.trim()) return;
    setFigmaImporting(true);
    setFigmaAlert(null);
    try {
      const res = await fetch("/api/mail-sender/figma/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          figmaUrl,
          accessToken: figmaToken,
          templateName: figmaTemplateName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFigmaAlert({
          success: true,
          text: `Imported '${data.templateName}' successfully!`,
        });
        setTemplates((prev) => [
          ...prev.filter((t) => t.id !== data.templateName),
          { id: data.templateName, name: data.templateName, hasDesign: true, type: "html" },
        ]);
        setActiveTemplate(data.templateName);
        if (typeof window !== "undefined") {
          localStorage.setItem("gdg_mail_active_template", data.templateName);
        }
        if (window.unlayer && data.design) {
          window.unlayer.loadDesign(data.design);
        }
      } else {
        setFigmaAlert({ success: false, text: data.error || "Failed to import Figma design." });
      }
    } catch (err: any) {
      setFigmaAlert({ success: false, text: err.message });
    } finally {
      setFigmaImporting(false);
    }
  };

  // Gemini Studio Callbacks
  const handleSaveGeminiTemplate = async (name: string, html: string, design: any) => {
    const res = await fetch(`/api/mail-sender/templates/${name}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: html, design, name }),
    });
    const data = await res.json();
    if (data.success) {
      const listRes = await fetch("/api/mail-sender/templates", { cache: "no-store" });
      if (listRes.ok) {
        const listData = await listRes.json();
        if (listData.templates) setTemplates(listData.templates);
      }
      setActiveTemplate(name);
      if (typeof window !== "undefined") {
        localStorage.setItem("gdg_mail_active_template", name);
      }
      refreshPreview();
    } else {
      throw new Error(data.error || "Failed to save template");
    }
  };

  const handleApplyGeminiToDispatch = (templateId: string, subject: string, html: string) => {
    if (subject) setEmailSubject(subject);
    setActiveView("dispatch");
    refreshPreview();
  };

  const handleOpenGeminiInUnlayer = (design: any, html: string) => {
    pendingUnlayerDesignRef.current = { design, html };
    setActiveView("studio");
    if (isUnlayerReady && window.unlayer) {
      applyDesignToUnlayer(design, html);
      pendingUnlayerDesignRef.current = null;
    }
  };

  const handleApplyAiCopilot = () => {
    if (!window.unlayer) return;
    setIsUpdatingWithAi(true);
    setAiCopilotError(null);

    window.unlayer.exportHtml(async (data: any) => {
      const { html } = data;
      try {
        const res = await fetch("/api/mail-sender/gemini", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "update-editor-content",
            content: html,
            instruction: aiCopilotPrompt,
            goal: aiCopilotGoal,
          }),
        });

        const resData = await res.json();
        if (resData.success && resData.updatedHtml) {
          applyDesignToUnlayer(null, resData.updatedHtml);
          setAiCopilotSummary(
            resData.summary || "Email content successfully updated with Gemini AI!"
          );
          setAiCopilotOpen(false);
          refreshPreview();
        } else {
          setAiCopilotError(resData.error || "Failed to update email content with AI.");
        }
      } catch (err: any) {
        setAiCopilotError(err.message || "Network error while connecting to Gemini AI.");
      } finally {
        setIsUpdatingWithAi(false);
      }
    });
  };

  const handleOpenSubjectGenerator = () => {
    const topicToUse = emailSubject || activeTemplate;
    setAiSubjectTopic(topicToUse);
    setAiSubjectModalOpen(true);
    fetchAiSubjects(topicToUse);
  };

  const fetchAiSubjects = async (topicStr: string) => {
    if (!topicStr.trim()) return;
    setLoadingAiSubjects(true);
    try {
      const savedKey = typeof window !== "undefined" ? localStorage.getItem("gdg_gemini_api_key") || "" : "";
      const res = await fetch("/api/mail-sender/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate-subjects",
          topic: topicStr,
          apiKey: savedKey || undefined,
        }),
      });
      const data = await res.json();
      if (data.success && data.subjects) {
        setAiSubjectSuggestions(data.subjects);
      }
    } catch (e) {
    } finally {
      setLoadingAiSubjects(false);
    }
  };

  // Recipient filtering
  const filteredRecipients = recipients.filter((r) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q)
    );
  });

  const selectedCount = recipients.filter((r) => r.selected).length;

  return (
    <div className="space-y-6">
      {/* ================= TOP SUB-HEADER & NAVIGATION ================= */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Brand & Mode */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600">
            <Send className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-slate-900 leading-none">
                GDG AJCE Mail Studio
              </h2>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                Apps Script & MJML
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Automated high-deliverability email dispatcher & visual Unlayer editor
            </p>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center space-x-2">
          <div className="flex p-1 bg-slate-100 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveView("dispatch")}
              className={`flex items-center px-3.5 py-1.5 rounded-lg transition ${
                activeView === "dispatch"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Send className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
              1. Dispatch Hub
            </button>
            <button
              onClick={() => setActiveView("gemini")}
              className={`flex items-center px-3.5 py-1.5 rounded-lg transition ${
                activeView === "gemini"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Sparkles
                className={`w-3.5 h-3.5 mr-1.5 ${
                  activeView === "gemini" ? "text-amber-300" : "text-indigo-600"
                }`}
              />
              2. Gemini AI Studio
            </button>
            <button
              onClick={() => setActiveView("studio")}
              className={`flex items-center px-3.5 py-1.5 rounded-lg transition ${
                activeView === "studio"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Layout className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
              3. Visual Editor (Unlayer)
            </button>
          </div>

          <button
            onClick={() => setWebsiteModalOpen(true)}
            className="hidden md:inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-xl bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition"
          >
            <Globe className="w-3.5 h-3.5 mr-1 text-blue-600" />
            Website API
          </button>
        </div>
      </div>

      {/* ================= VIEW 1: DISPATCH HUB ================= */}
      <div className={activeView === "dispatch" ? "block" : "hidden"}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN: Controls & Recipients (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Dispatch Engine & Gateway Setup */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                    1
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Dispatch Engine & Gateway
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Send via Google Apps Script Gateway (No App Passwords required)
                    </p>
                  </div>
                </div>

                <div className="flex p-0.5 bg-slate-100 rounded-lg text-xs font-medium">
                  <button
                    onClick={() => setEngineTab("gateway")}
                    className={`px-3 py-1 rounded-md transition flex items-center ${
                      engineTab === "gateway"
                        ? "bg-white text-slate-800 shadow-2xs font-semibold"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Zap className="w-3 h-3 mr-1 text-amber-500" />
                    Apps Script Gateway
                  </button>
                  <button
                    onClick={() => setEngineTab("password")}
                    className={`px-3 py-1 rounded-md transition flex items-center ${
                      engineTab === "password"
                        ? "bg-white text-slate-800 shadow-2xs font-semibold"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    <Key className="w-3 h-3 mr-1 text-slate-400" />
                    App Password
                  </button>
                </div>
              </div>

              {/* ENGINE 1: Apps Script Gateway */}
              {engineTab === "gateway" && (
                <div className="space-y-3.5">
                  <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-900 flex items-start space-x-2.5">
                    <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Organization Google Workspace Mode:</span>
                      <span>
                        {" "}
                        Executes under authenticated session{" "}
                        <strong className="font-semibold">{senderEmail}</strong> with{" "}
                        <strong>1,500 daily quota</strong>. No App Passwords or custom domain needed.
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Apps Script Web App URL <span className="text-slate-400 font-normal">(/exec)</span>
                      </label>
                      <input
                        type="url"
                        value={gatewayUrl}
                        onChange={(e) => setGatewayUrl(e.target.value)}
                        placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                        className="w-full text-xs font-mono px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        API Key / Secret
                      </label>
                      <input
                        type="text"
                        value={gatewayApiKey}
                        onChange={(e) => setGatewayApiKey(e.target.value)}
                        className="w-full text-xs font-mono px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Display Sender Name
                      </label>
                      <input
                        type="text"
                        value={senderName}
                        onChange={(e) => setSenderName(e.target.value)}
                        className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Sender Email
                      </label>
                      <input
                        type="email"
                        value={senderEmail}
                        readOnly
                        className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 bg-slate-100 text-slate-600 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Gateway Status Alert */}
                  {gatewayStatus.tested && (
                    <div
                      className={`text-xs p-3 rounded-xl flex items-center space-x-2 ${
                        gatewayStatus.online
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-red-50 text-red-800 border border-red-200"
                      }`}
                    >
                      {gatewayStatus.online ? (
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                      )}
                      <span>{gatewayStatus.message}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-100 gap-2">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={handleTestGateway}
                        disabled={gatewayStatus.loading}
                        className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
                      >
                        {gatewayStatus.loading ? (
                          <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin text-blue-600" />
                        ) : (
                          <Radio className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
                        )}
                        Test Connection
                      </button>
                      <button
                        onClick={handleSaveSettings}
                        className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition"
                      >
                        <Save className="w-3.5 h-3.5 mr-1.5" />
                        Save Gateway
                      </button>
                      <button
                        onClick={() => setAppsScriptModalOpen(true)}
                        className="inline-flex items-center px-2.5 py-1.5 text-xs font-semibold rounded-lg text-emerald-700 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition"
                      >
                        <FileCode2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                        Setup & Code
                      </button>
                    </div>

                    <button
                      onClick={() => setTestModalOpen(true)}
                      className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
                    >
                      <Send className="w-3.5 h-3.5 mr-1" />
                      Send Test Email
                    </button>
                  </div>
                </div>
              )}

              {/* ENGINE 2: Gmail App Password */}
              {engineTab === "password" && (
                <div className="space-y-3.5">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                    For personal Gmail accounts with 2-Step Verification enabled. Requires generating
                    a 16-character App Password.
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Gmail Address
                      </label>
                      <input
                        type="email"
                        value={senderEmail}
                        onChange={(e) => setSenderEmail(e.target.value)}
                        className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="block text-xs font-semibold text-slate-700">
                          App Password (16-char)
                        </label>
                        <a
                          href="https://myaccount.google.com/apppasswords"
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-blue-600 hover:underline flex items-center"
                        >
                          Create Password <ExternalLink className="w-2.5 h-2.5 ml-0.5" />
                        </a>
                      </div>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={appPassword}
                        onChange={(e) => setAppPassword(e.target.value)}
                        placeholder="xxxx xxxx xxxx xxxx"
                        className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none font-mono"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-2 border-t border-slate-100">
                    <button
                      onClick={handleSaveSettings}
                      className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition"
                    >
                      Save App Password
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Step 2: Recipients Source */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                    2
                  </div>
                  <h3 className="text-sm font-semibold text-slate-800">Recipients Source</h3>
                </div>
                <div className="flex p-0.5 bg-slate-100 rounded-lg text-xs font-medium">
                  <button
                    onClick={() => setSourceTab("sheet")}
                    className={`px-3 py-1 rounded-md transition ${
                      sourceTab === "sheet"
                        ? "bg-white text-slate-800 shadow-2xs font-semibold"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Google Sheet
                  </button>
                  <button
                    onClick={() => setSourceTab("csv")}
                    className={`px-3 py-1 rounded-md transition ${
                      sourceTab === "csv"
                        ? "bg-white text-slate-800 shadow-2xs font-semibold"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Upload Excel / CSV
                  </button>
                </div>
              </div>

              {sourceTab === "sheet" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Google Sheet Link or Sheet ID
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={sheetId}
                          onChange={(e) => setSheetId(e.target.value)}
                          placeholder="Paste full Google Sheet link or Sheet ID"
                          className="w-full text-xs font-mono px-3 py-2 pr-24 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleFetchSheetTabs}
                          disabled={fetchingTabs}
                          className="absolute right-1.5 top-1.5 px-2.5 py-1 text-[11px] font-semibold text-blue-600 hover:bg-blue-50 rounded-md border border-blue-200 transition"
                        >
                          {fetchingTabs ? "Fetching..." : "Fetch Tabs"}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Sheet Tab
                      </label>
                      <select
                        value={selectedSheetTab}
                        onChange={(e) => setSelectedSheetTab(e.target.value)}
                        className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      >
                        {sheetTabs.map((t) => (
                          <option key={t.name} value={t.name}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[11px] text-slate-500">
                      Ensure Sheet Share is set to "Anyone with link: Viewer".
                    </span>
                    <button
                      onClick={handleLoadFromSheet}
                      disabled={loadingSheetData}
                      className="inline-flex items-center px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
                    >
                      {loadingSheetData ? (
                        <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      ) : (
                        <DownloadCloud className="w-3.5 h-3.5 mr-1.5" />
                      )}
                      Load from Sheet
                    </button>
                  </div>
                </div>
              )}

              {sourceTab === "csv" && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Paste CSV or Drop Excel/CSV File
                    </label>
                    <label className="text-xs text-blue-600 hover:underline cursor-pointer font-medium flex items-center gap-1">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload .xlsx or .csv</span>
                      <input
                        type="file"
                        accept=".csv, .xlsx, .xls"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <textarea
                    rows={4}
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    placeholder="Name,Email,Team&#10;Rahul Sharma,rahul@amaljyothi.ac.in,Web Team&#10;Anjali Nair,anjali@amaljyothi.ac.in,AI Team"
                    className="w-full text-xs font-mono p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={() => parseCsvData(csvText)}
                      className="inline-flex items-center px-4 py-2 text-xs font-semibold rounded-lg bg-slate-800 text-white hover:bg-slate-900 transition"
                    >
                      <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
                      Parse Recipients
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Step 3: Recipients Table */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                    3
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">Recipients List</h3>
                    <span className="text-xs text-slate-500">
                      {recipients.length} students loaded ({selectedCount} selected)
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search student..."
                      className="text-xs pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200 focus:ring-1 focus:ring-blue-500 focus:outline-none w-44"
                    />
                  </div>
                  <button
                    onClick={() =>
                      setRecipients((prev) => prev.map((r) => ({ ...r, selected: true })))
                    }
                    className="text-xs text-blue-600 hover:underline font-semibold"
                  >
                    All
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    onClick={() =>
                      setRecipients((prev) => prev.map((r) => ({ ...r, selected: false })))
                    }
                    className="text-xs text-slate-500 hover:underline font-semibold"
                  >
                    None
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto max-h-72 border border-slate-100 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-slate-600 font-semibold sticky top-0 border-b border-slate-200 z-10">
                    <tr>
                      <th className="p-2.5 w-8 text-center">
                        <input
                          type="checkbox"
                          checked={recipients.length > 0 && selectedCount === recipients.length}
                          onChange={(e) => {
                            const val = e.target.checked;
                            setRecipients((prev) => prev.map((r) => ({ ...r, selected: val })));
                          }}
                          className="rounded text-blue-600"
                        />
                      </th>
                      <th className="p-2.5">Name</th>
                      <th className="p-2.5">Email</th>
                      <th className="p-2.5">Category</th>
                      <th className="p-2.5">Time</th>
                      <th className="p-2.5 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-normal">
                    {filteredRecipients.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-slate-400">
                          No recipients loaded yet. Click <strong>"Load from Sheet"</strong> or
                          upload Excel/CSV.
                        </td>
                      </tr>
                    ) : (
                      filteredRecipients.map((r) => (
                        <tr key={r.id} className="hover:bg-slate-50/50">
                          <td className="p-2.5 text-center">
                            <input
                              type="checkbox"
                              checked={r.selected ?? false}
                              onChange={(e) => {
                                const val = e.target.checked;
                                setRecipients((prev) =>
                                  prev.map((item) =>
                                    item.id === r.id ? { ...item, selected: val } : item
                                  )
                                );
                              }}
                              className="rounded text-blue-600"
                            />
                          </td>
                          <td className="p-2.5 font-medium text-slate-800">{r.name}</td>
                          <td className="p-2.5 text-slate-600 font-mono text-[11px]">{r.email}</td>
                          <td className="p-2.5 text-slate-600">{r.category || r.team || "-"}</td>
                          <td className="p-2.5 text-slate-500 text-[11px]">{r.time || "-"}</td>
                          <td className="p-2.5 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                r.status === "Sent"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {r.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Progress & Send Action */}
              <div className="pt-2 space-y-3">
                {isSending && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-slate-700">{sendProgress.statusText}</span>
                      <span className="text-blue-600 font-bold">{sendProgress.percent}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                        style={{ width: `${sendProgress.percent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                      <span>
                        {sendProgress.current} of {sendProgress.total} completed (Success:{" "}
                        {sendProgress.successCount}, Failed: {sendProgress.failCount})
                      </span>
                      <button
                        onClick={handleCancelSend}
                        className="text-red-600 font-semibold hover:underline"
                      >
                        Cancel Sending
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">{selectedCount}</span> selected to
                    send
                  </div>
                  <button
                    onClick={handleStartBatchSend}
                    disabled={isSending || selectedCount === 0}
                    className="inline-flex items-center px-5 py-2.5 text-xs font-bold rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition shadow-sm disabled:opacity-50"
                  >
                    {isSending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4 mr-2" />
                    )}
                    Send Emails to Selected
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Template & Live Preview (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs sticky top-24 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <Palette className="w-5 h-5 text-blue-600" />
                  <h3 className="text-sm font-semibold text-slate-800">Email Template</h3>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setActiveView("studio")}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold flex items-center bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100"
                  >
                    <Layout className="w-3 h-3 mr-1" /> Open in Editor
                  </button>
                  <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg">
                    <button
                      type="button"
                      title="Desktop view"
                      onClick={() => setPreviewDevice("desktop")}
                      className={`p-1 rounded transition-colors ${
                        previewDevice === "desktop"
                          ? "bg-white shadow-2xs text-slate-800"
                          : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Mobile view"
                      onClick={() => setPreviewDevice("mobile")}
                      className={`p-1 rounded transition-colors ${
                        previewDevice === "mobile"
                          ? "bg-white shadow-2xs text-slate-800"
                          : "text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                    </button>
                    <div className="w-px h-3 bg-slate-300 mx-0.5" />
                    <button
                      type="button"
                      title="Expand / Fullscreen Preview Modal"
                      onClick={() => setFullscreenPreviewOpen(true)}
                      className="p-1 rounded text-slate-500 hover:text-slate-800 hover:bg-white transition-colors"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Active Template
                    </label>
                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => setActiveView("gemini")}
                        className="text-[11px] text-indigo-600 hover:underline flex items-center font-bold"
                      >
                        <Sparkles className="w-3 h-3 mr-0.5 text-indigo-500" /> AI Create
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        onClick={() => setNewTemplateModalOpen(true)}
                        className="text-[11px] text-blue-600 hover:underline flex items-center font-semibold"
                      >
                        <PlusCircle className="w-3 h-3 mr-0.5 text-blue-500" /> New
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        type="button"
                        onClick={handleOpenRenameModal}
                        className="text-[11px] text-slate-700 hover:text-blue-600 flex items-center font-medium"
                      >
                        <Edit2 className="w-3 h-3 mr-0.5 text-slate-500" /> Rename
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        onClick={handleDeleteTemplate}
                        className="text-[11px] text-red-600 hover:underline flex items-center font-medium"
                      >
                        <Trash2 className="w-3 h-3 mr-0.5 text-red-500" /> Delete
                      </button>
                    </div>
                  </div>
                  <select
                    value={activeTemplate}
                    onChange={(e) => setActiveTemplate(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Subject Line
                    </label>
                    <button
                      type="button"
                      onClick={handleOpenSubjectGenerator}
                      className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center hover:underline"
                    >
                      <Sparkles className="w-3 h-3 mr-1 text-indigo-500" /> AI Subject Ideas
                    </button>
                  </div>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Preview Frame */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-semibold text-slate-600">Live Preview</span>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => setFullscreenPreviewOpen(true)}
                      className="text-xs text-slate-600 hover:text-blue-600 flex items-center font-semibold transition-colors"
                      title="Expand / Fullscreen Preview Modal"
                    >
                      <Maximize2 className="w-3 h-3 mr-1" />
                      Expand
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      onClick={refreshPreview}
                      disabled={refreshingPreview}
                      className="text-xs text-blue-600 hover:underline flex items-center font-semibold"
                    >
                      <RotateCw
                        className={`w-3 h-3 mr-1 ${refreshingPreview ? "animate-spin" : ""}`}
                      />
                      Refresh
                    </button>
                  </div>
                </div>
                <div
                  className={`bg-slate-50 rounded-xl border border-slate-200 transition-all duration-300 mx-auto overflow-hidden relative shadow-inner ${
                    previewDevice === "mobile" ? "max-w-[360px]" : "w-full"
                  }`}
                  style={{ height: "520px", maxHeight: "520px" }}
                >
                  <iframe
                    title="Live Email Preview"
                    srcDoc={previewHtml}
                    scrolling="yes"
                    className="w-full h-full border-0 bg-white block overflow-y-auto"
                    style={{
                      height: "100%",
                      width: "100%",
                      overflowY: "auto",
                      WebkitOverflowScrolling: "touch",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= VIEW 2: GEMINI AI STUDIO ================= */}
      <div className={activeView === "gemini" ? "block" : "hidden"}>
        <GeminiMailStudio
          onSaveAsTemplate={handleSaveGeminiTemplate}
          onApplyToDispatch={handleApplyGeminiToDispatch}
          onOpenInUnlayer={handleOpenGeminiInUnlayer}
          onSendTestEmail={(subj, html) => {
            if (subj) setEmailSubject(subj);
            setTestModalOpen(true);
          }}
          existingTemplates={templates}
        />
      </div>

      {/* ================= VIEW 3: REACT EMAIL EDITOR (UNLAYER) ================= */}
      <div className={activeView === "studio" ? "block" : "hidden"}>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col h-[calc(100vh-180px)] overflow-hidden">
          {/* Unlayer Top Action Bar */}
          <div className="bg-white border-b border-slate-200 h-12 px-4 flex items-center justify-between flex-none z-20">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Template:
                </span>
                <select
                  value={activeTemplate}
                  onChange={(e) => {
                    setActiveTemplate(e.target.value);
                    loadTemplateToEditor(e.target.value);
                  }}
                  className="text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-300 rounded-md px-2.5 py-1 focus:ring-1 focus:ring-blue-500 focus:outline-none cursor-pointer"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleOpenRenameModal}
                  title="Rename active template"
                  className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-blue-600 transition border border-slate-200 bg-white"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="h-4 w-px bg-slate-200 hidden md:block" />

              <div className="text-xs text-slate-500 hidden lg:flex items-center space-x-1.5">
                <span className="font-medium text-slate-600">Merge Tags:</span>
                <span className="bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded text-[11px] font-mono">
                  {"{{name}}"}
                </span>
                <span className="bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded text-[11px] font-mono">
                  {"{{team}}"}
                </span>
                <span className="bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded text-[11px] font-mono">
                  {"{{email}}"}
                </span>
              </div>
            </div>

            {/* Unlayer Action Buttons */}
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => {
                  setAiCopilotError(null);
                  setAiCopilotOpen(true);
                }}
                className="px-3 py-1 text-xs font-bold rounded-md bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 flex items-center shadow-2xs transition"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-300" />
                AI Assistant
              </button>

              <button
                type="button"
                onClick={() => setActiveView("gemini")}
                className="px-2.5 py-1 text-xs font-bold rounded-md border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 flex items-center shadow-2xs"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1 text-indigo-600" /> Gemini Studio
              </button>

              <button
                onClick={() => setFigmaModalOpen(true)}
                className="px-2.5 py-1 text-xs font-semibold rounded-md border border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 flex items-center shadow-2xs"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1 text-purple-600" /> Figma
              </button>

              <button
                onClick={() => setNewTemplateModalOpen(true)}
                className="px-2.5 py-1 text-xs font-semibold rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 flex items-center shadow-2xs"
              >
                <PlusCircle className="w-3.5 h-3.5 mr-1 text-blue-600" /> + New
              </button>

              <button
                onClick={handleSaveUnlayerDesign}
                className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 flex items-center shadow-2xs"
              >
                <Save className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Save
              </button>

              <button
                onClick={handleExportHtml}
                className="px-2.5 py-1 text-xs font-semibold rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 flex items-center shadow-2xs"
              >
                <Code className="w-3.5 h-3.5 mr-1 text-amber-600" /> HTML
              </button>

              <button
                onClick={handleSaveAndApply}
                className="px-3.5 py-1 text-xs font-bold rounded-md bg-blue-600 text-white hover:bg-blue-700 flex items-center shadow-2xs transition"
              >
                <Check className="w-3.5 h-3.5 mr-1.5" /> Save & Apply
              </button>
            </div>
          </div>

          {/* AI Copilot Update Summary Banner */}
          {aiCopilotSummary && (
            <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 flex items-center justify-between text-xs text-emerald-800 flex-none z-10">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  <strong>AI Update Applied:</strong> {aiCopilotSummary}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAiCopilotSummary(null)}
                className="text-emerald-600 hover:text-emerald-900 ml-4 font-bold p-0.5 rounded hover:bg-emerald-100 transition"
                title="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Unlayer Full Viewport Container */}
          <div className="flex-1 w-full h-full relative">
            <div id="unlayer-editor-container" className="w-full h-full min-h-[500px]" />
          </div>
        </div>
      </div>

      {/* ================= MODAL 1: TEST EMAIL ================= */}
      {testModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 flex items-center text-sm">
                <Send className="w-4 h-4 text-blue-600 mr-2" /> Send Test Email
              </h3>
              <button
                onClick={() => setTestModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Send a single sample email to your personal address to check inbox appearance, images,
              and formatting before bulk dispatch.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Email Address
              </label>
              <input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="you@amaljyothi.ac.in"
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            {testResult && (
              <div
                className={`text-xs p-3 rounded-xl flex items-center space-x-2 ${
                  testResult.success
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-red-50 text-red-800 border border-red-200"
                }`}
              >
                {testResult.success ? (
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setTestModalOpen(false)}
                className="px-4 py-2 text-xs font-medium rounded-lg text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>
              <button
                onClick={handleSendTestEmail}
                disabled={sendingTest}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center shadow-xs"
              >
                {sendingTest ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : null}
                Send Test
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: APPS SCRIPT SETUP ================= */}
      {appsScriptModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 flex flex-col max-h-[88vh] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 flex items-center text-sm">
                <Zap className="w-4 h-4 text-amber-500 mr-2" /> Google Apps Script Setup & Deploy
              </h3>
              <button
                onClick={() => setAppsScriptModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-2 space-y-3 overflow-y-auto text-xs text-slate-600 leading-relaxed">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900">
                <strong>Critical Permission Requirement:</strong>
                <p className="mt-1">
                  In Google Apps Script (<code>script.google.com</code>), when clicking{" "}
                  <strong>Deploy &gt; New deployment (or Manage deployments)</strong>, set:
                </p>
                <ul className="list-disc list-inside mt-1 font-semibold">
                  <li>Execute as: Me ({senderEmail})</li>
                  <li>Who has access: Anyone (allows your website server to dispatch emails)</li>
                </ul>
              </div>

              <div>
                <p className="font-bold text-slate-800 mb-1">Copy this Apps Script code:</p>
                <pre className="bg-slate-900 text-slate-100 p-3 rounded-xl font-mono text-[11px] overflow-x-auto">
{`function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    if (data.action === "ping") {
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        remainingDailyQuota: MailApp.getRemainingDailyEmails()
      })).setMimeType(ContentService.MimeType.JSON);
    }
    MailApp.sendEmail({
      to: data.to,
      subject: data.subject,
      htmlBody: data.html,
      name: data.name || "GDG on Campus AJCE"
    });
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      remainingDailyQuota: MailApp.getRemainingDailyEmails()
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}`}
                </pre>
              </div>
            </div>
            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setAppsScriptModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 3: FIGMA IMPORT ================= */}
      {figmaModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 flex items-center text-sm">
                <Sparkles className="w-4 h-4 text-purple-600 mr-2" /> Import Design from Figma
              </h3>
              <button
                onClick={() => setFigmaModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Paste your Figma frame URL and Personal Access Token. Frames will be imported as an
              editable email template.
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Figma File / Frame Link
                </label>
                <input
                  type="text"
                  value={figmaUrl}
                  onChange={(e) => setFigmaUrl(e.target.value)}
                  placeholder="https://www.figma.com/design/AbC123XyZ/Email-Template?node-id=1-23"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-purple-500 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Figma Personal Access Token
                </label>
                <input
                  type="password"
                  value={figmaToken}
                  onChange={(e) => setFigmaToken(e.target.value)}
                  placeholder="figd_xxxx..."
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-purple-500 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Save as Template Name
                </label>
                <input
                  type="text"
                  value={figmaTemplateName}
                  onChange={(e) => setFigmaTemplateName(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              {figmaAlert && (
                <div
                  className={`text-xs p-3 rounded-xl ${
                    figmaAlert.success
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-red-50 text-red-800 border border-red-200"
                  }`}
                >
                  {figmaAlert.text}
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setFigmaModalOpen(false)}
                className="px-4 py-2 text-xs font-medium rounded-lg text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleFigmaImport}
                disabled={figmaImporting}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-purple-600 text-white hover:bg-purple-700 flex items-center shadow-xs"
              >
                {figmaImporting ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : null}
                Import Frame
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 4: NEW TEMPLATE ================= */}
      {newTemplateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 flex items-center text-sm">
                <PlusCircle className="w-4 h-4 text-blue-600 mr-2" /> Create New Email Template
              </h3>
              <button
                onClick={() => setNewTemplateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Template Name
              </label>
              <input
                type="text"
                value={newTemplateName}
                onChange={(e) => setNewTemplateName(e.target.value)}
                placeholder="e.g. Workshop Invite, Community Newsletter"
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setNewTemplateModalOpen(false)}
                className="px-4 py-2 text-xs font-medium rounded-lg text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateNewTemplate}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                Create Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: RENAME TEMPLATE ================= */}
      {renameModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 flex items-center text-sm">
                <Edit2 className="w-4 h-4 text-blue-600 mr-2" /> Rename Email Template
              </h3>
              <button
                type="button"
                onClick={() => setRenameModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Template Name
              </label>
              <input
                type="text"
                value={editTemplateName}
                onChange={(e) => setEditTemplateName(e.target.value)}
                placeholder="e.g. Workshop Invite, Community Newsletter"
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleConfirmRenameTemplate();
                  }
                }}
                autoFocus
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setRenameModalOpen(false)}
                disabled={renamingTemplate}
                className="px-4 py-2 text-xs font-medium rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRenameTemplate}
                disabled={renamingTemplate || !editTemplateName.trim()}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 flex items-center shadow-xs"
              >
                {renamingTemplate ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> Saving...
                  </>
                ) : (
                  "Save Name"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 5: EXPORT HTML ================= */}
      {exportModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 flex flex-col max-h-[85vh] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 flex items-center text-sm">
                <Code className="w-4 h-4 text-amber-600 mr-2" /> Exported HTML Output
              </h3>
              <button
                onClick={() => setExportModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <textarea
              readOnly
              value={exportedHtml}
              className="w-full flex-1 p-3 bg-slate-900 text-slate-100 font-mono text-xs rounded-xl focus:outline-none resize-none h-80"
            />
            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(exportedHtml);
                  alert("Copied HTML code to clipboard!");
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800"
              >
                Copy Code
              </button>
              <button
                onClick={() => setExportModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 6: GDG WEBSITE INTEGRATION ================= */}
      {websiteModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 flex flex-col max-h-[85vh] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 flex items-center text-sm">
                <Globe className="w-4 h-4 text-blue-600 mr-2" /> GDG Website Email Integration
              </h3>
              <button
                onClick={() => setWebsiteModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="py-2 space-y-3 overflow-y-auto text-xs text-slate-600 leading-relaxed">
              <p>
                This Mail Studio is natively integrated into your GDG website. You can also trigger
                email dispatch from anywhere across the site (e.g. event RSVPs, contact forms, execom
                acceptance letters) using the Google Apps Script Gateway.
              </p>
              <pre className="bg-slate-900 text-slate-100 p-3 rounded-xl font-mono text-[11px] overflow-x-auto">
{`// Dispatch email from anywhere in the app:
await fetch("${gatewayUrl}", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    to: studentEmail,
    subject: "Update on your GDG on Campus Application",
    html: renderedHtml,
    name: "GDG on Campus AJCE",
    apiKey: "gdgajce"
  })
});`}
              </pre>
            </div>
            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setWebsiteModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 7: FULLSCREEN EMAIL PREVIEW ================= */}
      {fullscreenPreviewOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 z-50 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setFullscreenPreviewOpen(false);
            }
          }}
        >
          <div className="bg-white rounded-2xl max-w-5xl w-full h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex-none">
              <div className="flex items-center space-x-3">
                <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
                  <Palette className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm flex items-center">
                    Email Preview
                    <span className="ml-2 text-[11px] font-normal text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                      {templates.find((t) => t.id === activeTemplate)?.name || activeTemplate}
                    </span>
                  </h3>
                  {emailSubject && (
                    <p className="text-[11px] text-slate-500 truncate max-w-md">
                      <span className="font-semibold text-slate-600">Subject:</span> {emailSubject}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-3">
                {/* Device Switcher */}
                <div className="flex items-center space-x-1 bg-white p-1 rounded-lg border border-slate-200 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("desktop")}
                    className={`flex items-center px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                      previewDevice === "desktop"
                        ? "bg-blue-50 text-blue-700 shadow-2xs font-semibold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5 mr-1.5" />
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    className={`flex items-center px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                      previewDevice === "mobile"
                        ? "bg-blue-50 text-blue-700 shadow-2xs font-semibold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5 mr-1.5" />
                    Mobile
                  </button>
                </div>

                <button
                  type="button"
                  onClick={refreshPreview}
                  disabled={refreshingPreview}
                  className="px-2.5 py-1.5 text-xs text-slate-700 hover:text-blue-600 bg-white border border-slate-200 rounded-lg flex items-center font-medium shadow-2xs hover:bg-slate-50 transition-colors"
                >
                  <RotateCw
                    className={`w-3.5 h-3.5 mr-1.5 ${refreshingPreview ? "animate-spin text-blue-600" : ""}`}
                  />
                  Refresh
                </button>

                <div className="h-4 w-px bg-slate-200" />

                <button
                  type="button"
                  onClick={() => setFullscreenPreviewOpen(false)}
                  className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors"
                  title="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body / Scrollable email canvas */}
            <div className="flex-1 bg-slate-100 p-4 sm:p-6 overflow-y-auto flex justify-center items-start">
              <div
                className={`bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden transition-all duration-300 w-full ${
                  previewDevice === "mobile" ? "max-w-[420px]" : "max-w-[760px]"
                }`}
                style={{ height: "calc(92vh - 110px)" }}
              >
                <iframe
                  title="Fullscreen Live Email Preview"
                  srcDoc={previewHtml}
                  scrolling="yes"
                  className="w-full h-full border-0 bg-white block overflow-y-auto"
                  style={{
                    height: "100%",
                    width: "100%",
                    overflowY: "auto",
                    WebkitOverflowScrolling: "touch",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 8: AI SUBJECT IDEAS ================= */}
      {aiSubjectModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 flex items-center text-sm">
                <Sparkles className="w-4 h-4 text-indigo-600 mr-2" /> Gemini AI Subject Generator
              </h3>
              <button
                onClick={() => setAiSubjectModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Topic / Intent
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={aiSubjectTopic}
                  onChange={(e) => setAiSubjectTopic(e.target.value)}
                  placeholder="e.g. Flutter workshop announcement, Core team shortlist"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => fetchAiSubjects(aiSubjectTopic)}
                  disabled={loadingAiSubjects || !aiSubjectTopic.trim()}
                  className="px-3 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition shrink-0 flex items-center"
                >
                  {loadingAiSubjects ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RotateCw className="w-3.5 h-3.5" />
                  )}
                  <span className="ml-1.5 hidden sm:inline">Generate</span>
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto">
              {loadingAiSubjects && (
                <div className="py-8 text-center text-xs text-slate-500 flex flex-col items-center justify-center space-y-2">
                  <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                  <span>Gemini is analyzing open-rate patterns and generating subject lines...</span>
                </div>
              )}

              {!loadingAiSubjects && aiSubjectSuggestions.length === 0 && (
                <div className="py-6 text-center text-xs text-slate-400">
                  Enter a topic and click "Generate" to brainstorm 5 high-converting subject lines.
                </div>
              )}

              {!loadingAiSubjects &&
                aiSubjectSuggestions.map((subj, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setEmailSubject(subj.text);
                      setAiSubjectModalOpen(false);
                    }}
                    className="p-3 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 cursor-pointer transition flex items-center justify-between group"
                  >
                    <div className="space-y-0.5 pr-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm">{subj.emoji}</span>
                        <span className="text-xs font-semibold text-slate-800 group-hover:text-indigo-700">
                          {subj.text}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium ml-6">
                        Style: {subj.style}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-indigo-600 shrink-0 opacity-0 group-hover:opacity-100 transition">
                      Use This →
                    </span>
                  </div>
                ))}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setAiSubjectModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 9: AI VISUAL EDITOR COPILOT ================= */}
      {aiCopilotOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-xs">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">AI Visual Editor Copilot</h3>
                  <p className="text-[11px] text-slate-500">
                    Update, rewrite, or polish email copy directly on your visual canvas with Gemini AI
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAiCopilotOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Select AI Goal / Focus Preset:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    {
                      id: "more_engaging",
                      label: "Make More Engaging & Punchy",
                      desc: "Elevate tone and inject community excitement.",
                    },
                    {
                      id: "condense",
                      label: "Condense & Shorten (Cut Fluff)",
                      desc: "Trim excess words while keeping dates and links.",
                    },
                    {
                      id: "improve_cta",
                      label: "Improve Call-to-Action (CTA)",
                      desc: "Make buttons and RSVP requests high-converting.",
                    },
                    {
                      id: "add_guidelines",
                      label: "Add Participation Guidelines / FAQs",
                      desc: "Add structured eligibility rules or prerequisites.",
                    },
                    {
                      id: "urgent_countdown",
                      label: "Urgent 24-Hour Countdown Mode",
                      desc: "Create urgency around seat limits and final hours.",
                    },
                    {
                      id: "custom",
                      label: "Custom Prompt",
                      desc: "Provide custom instructions for Gemini.",
                    },
                  ].map((preset) => {
                    const isSelected = aiCopilotGoal === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setAiCopilotGoal(preset.id)}
                        className={`text-left p-2.5 rounded-xl border transition flex flex-col justify-between ${
                          isSelected
                            ? "bg-indigo-50/70 border-indigo-500 ring-2 ring-indigo-500/20 text-indigo-950"
                            : "bg-white border-slate-200 hover:border-slate-300 text-slate-700"
                        }`}
                      >
                        <span className="font-semibold text-xs flex items-center">
                          {isSelected && <Check className="w-3.5 h-3.5 mr-1 text-indigo-600" />}
                          {preset.label}
                        </span>
                        <span className="text-[11px] text-slate-500 mt-1 leading-tight">
                          {preset.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {aiCopilotGoal === "custom"
                    ? "Custom Instructions for Gemini (Required):"
                    : "Additional Custom Instructions (Optional):"}
                </label>
                <textarea
                  rows={3}
                  value={aiCopilotPrompt}
                  onChange={(e) => setAiCopilotPrompt(e.target.value)}
                  placeholder={
                    aiCopilotGoal === "custom"
                      ? "e.g. Add a reminder that laptops are mandatory and doors close at 9:30 AM."
                      : "Optional extra instructions to tailor this update..."
                  }
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
                />
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-[11px] text-slate-600">
                <span className="font-semibold text-slate-800">Merge Tag Guarantee:</span>
                <p>
                  Tags like <code className="bg-white px-1 py-0.5 rounded border border-slate-200">{"{{name}}"}</code>,{" "}
                  <code className="bg-white px-1 py-0.5 rounded border border-slate-200">{"{{team}}"}</code>, and{" "}
                  <code className="bg-white px-1 py-0.5 rounded border border-slate-200">{"{{date}}"}</code> will be safely preserved.
                </p>
              </div>

              {aiCopilotError && (
                <div className="p-3 rounded-xl bg-red-50 text-red-800 border border-red-200 text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{aiCopilotError}</span>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setAiCopilotOpen(false)}
                disabled={isUpdatingWithAi}
                className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-600 hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyAiCopilot}
                disabled={isUpdatingWithAi || (aiCopilotGoal === "custom" && !aiCopilotPrompt.trim())}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 flex items-center shadow-xs transition disabled:opacity-50"
              >
                {isUpdatingWithAi ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    Updating Canvas with AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-300" />
                    Apply AI Updates to Editor
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
