"use client";

import { use, useEffect, useState, useRef } from "react";
import { db } from "@/lib/firebase";
import { collectionGroup, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import Link from "next/link";
import { Check, CheckCircle2, Copy, Download, Share2 } from "lucide-react";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useDialog } from "@/context/DialogContext";
import QRCode from "qrcode";
import CertificateFacts from "@/components/certificates/CertificateFacts";
import SkyHeader from "@/components/site/SkyHeader";
import { Button } from "@/components/ui/Button";

interface CertificateData {
    certificateId: string;
    recipientName: string;
    recipientEmail: string;
    eventTitle: string;
    templateName?: string;
    templateId?: string;
    eventId?: string;
    issueDate?: string;
    issuedAt?: any;
    backgroundUrl?: string;
    elements?: any[];
    revoked?: boolean;
    revokedAt?: any;
    revokedReason?: string;
}

interface TemplateData {
    backgroundUrl: string;
    elements: any[];
}

export default function VerifyPage({
    params
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = use(params);
    const dialog = useDialog();
    const [loading, setLoading] = useState(true);
    const [certificate, setCertificate] = useState<CertificateData | null>(null);
    const [template, setTemplate] = useState<TemplateData | null>(null);
    const [qrDataUrl, setQrDataUrl] = useState<string>("");
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadProgress, setDownloadProgress] = useState(0);
    const [downloadStatus, setDownloadStatus] = useState("");
    const [aspectRatio, setAspectRatio] = useState<string>("1600 / 1131");
    const [copied, setCopied] = useState(false);
    const certificateRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchCertificate = async () => {
            try {
                let certData: CertificateData | null = null;

                // 1. Fetch certificate from issuedCertificates collectionGroup
                try {
                    const q = query(
                        collectionGroup(db, "issuedCertificates"),
                        where("certificateId", "==", id)
                    );
                    const snap = await getDocs(q);
                    if (!snap.empty) {
                        certData = snap.docs[0].data() as CertificateData;
                    }
                } catch (e) {
                    console.log("CollectionGroup query error:", e);
                }

                // 2. Fallback to direct /certificates/{id} root collection
                if (!certData) {
                    try {
                        const directDoc = await getDoc(doc(db, "certificates", id));
                        if (directDoc.exists()) {
                            certData = directDoc.data() as CertificateData;
                        }
                    } catch (e) {
                        console.log("Direct doc query error:", e);
                    }
                }

                if (certData) {
                    setCertificate(certData);

                    // Fetch template from event if available
                    let fetchedTemplate: TemplateData | null = null;
                    if (certData.eventId) {
                        try {
                            const templateDoc = await getDoc(
                                doc(db, "events", certData.eventId, "certificates", certData.templateId || "default")
                            );
                            if (templateDoc.exists()) {
                                fetchedTemplate = templateDoc.data() as TemplateData;
                            }
                        } catch (err) {
                            console.warn("Could not load event templateDoc:", err);
                        }
                    }

                    if (fetchedTemplate && fetchedTemplate.elements && fetchedTemplate.elements.length > 0) {
                        setTemplate(fetchedTemplate);
                    } else if (certData.elements && certData.elements.length > 0) {
                        setTemplate({
                            backgroundUrl: certData.backgroundUrl || "",
                            elements: certData.elements,
                        });
                    } else {
                        // Fallback default elements
                        setTemplate({
                            backgroundUrl: certData.backgroundUrl || "",
                            elements: [
                                { id: "elem_title", type: "text", field: "custom", customText: "CERTIFICATE OF PARTICIPATION", x: 50, y: 28, fontSize: 26, color: "#0f172a", fontFamily: "Urbanist, sans-serif", fontWeight: "800", textAlign: "center", visible: true },
                                { id: "elem_name", type: "text", field: "name", x: 50, y: 45, fontSize: 48, color: "#2563EB", fontFamily: "Playfair Display, serif", fontWeight: "800", textAlign: "center", visible: true },
                                { id: "elem_desc", type: "text", field: "custom", customText: "for active participation and successful completion of the hands-on technical workshop.", x: 50, y: 54, fontSize: 14, color: "#475569", fontFamily: "Urbanist, sans-serif", fontWeight: "500", textAlign: "center", visible: true },
                                { id: "elem_event", type: "text", field: "eventTitle", x: 50, y: 61, fontSize: 22, color: "#0f172a", fontFamily: "Urbanist, sans-serif", fontWeight: "800", textAlign: "center", visible: true },
                                { id: "elem_date", type: "text", field: "date", x: 25, y: 82, fontSize: 13, color: "#334155", fontFamily: "Urbanist, sans-serif", fontWeight: "600", textAlign: "center", visible: true },
                                { id: "elem_sig1", type: "text", field: "custom", customText: "Prof. Fr. Rubin Thoppil\nFaculty Advisor, GDG AJCE", x: 50, y: 82, fontSize: 12, color: "#334155", fontFamily: "Urbanist, sans-serif", fontWeight: "600", textAlign: "center", visible: true },
                                { id: "elem_id", type: "text", field: "certificateId", x: 82, y: 87, fontSize: 11, color: "#2563EB", fontFamily: "Courier New, monospace", fontWeight: "700", textAlign: "center", visible: true },
                                { id: "elem_qr", type: "qrcode", field: "certificateId", x: 82, y: 76, fontSize: 80, color: "#0f172a", textAlign: "center", visible: true },
                            ],
                        });
                    }

                    // Generate clean QR code
                    const verifyUrl = `${window.location.origin}/verify/${id}`;
                    const qr = await QRCode.toDataURL(verifyUrl, {
                        width: 400,
                        margin: 1,
                        color: {
                            dark: "#000000",
                            light: "#ffffff",
                        },
                        errorCorrectionLevel: "H",
                    });
                    setQrDataUrl(qr);
                }
            } catch (error) {
                console.error("Error fetching certificate:", error);
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchCertificate();
    }, [id]);

    const getElementContent = (el: any): string => {
        if (!certificate) return "";
        const field = el.field || el.type;
        switch (field) {
            case "name":
                return certificate.recipientName || "Recipient Name";
            case "eventTitle":
                return certificate.eventTitle || "GDG Event";
            case "date":
                return certificate.issueDate || (certificate.issuedAt?.toDate ? certificate.issuedAt.toDate().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }));
            case "certificateId":
                return certificate.certificateId || id;
            case "custom":
                return el.customText || "";
            default:
                return el.customText || "";
        }
    };

    // Download certificate high-resolution canvas matching Studio 1:1
    const handleDownload = async () => {
        if (!certificate || !qrDataUrl) return;

        try {
            setIsDownloading(true);
            setDownloadProgress(0);
            setDownloadStatus("Initializing canvas...");

            await document.fonts.ready;
            setDownloadProgress(15);
            setDownloadStatus("Preparing artwork...");

            const RENDER_W = 1600;
            const RENDER_H = 1131;

            const canvas = document.createElement("canvas");
            canvas.width = RENDER_W;
            canvas.height = RENDER_H;
            const ctx = canvas.getContext("2d")!;

            const drawContent = async () => {
                const qrImg = new Image();
                await new Promise((resolve) => {
                    qrImg.onload = resolve;
                    qrImg.onerror = resolve;
                    qrImg.src = qrDataUrl;
                });

                const elementsToRender = template?.elements || [];
                for (const el of elementsToRender) {
                    if (el.visible === false) continue;

                    const posX = (el.x / 100) * RENDER_W;
                    const posY = (el.y / 100) * RENDER_H;

                    if (el.type === "qrcode") {
                        const size = (el.fontSize || 80) * 1.5;
                        let drawX = posX - size / 2;
                        if (el.textAlign === "left") drawX = posX;
                        if (el.textAlign === "right") drawX = posX - size;
                        ctx.drawImage(qrImg, drawX, posY - size / 2, size, size);
                    } else {
                        const content = getElementContent(el);
                        if (!content) continue;

                        const fontSize = (el.fontSize || 20) * 1.3;
                        const fontFamily = el.fontFamily || "Urbanist, sans-serif";
                        const fontWeight = el.fontWeight || "normal";

                        ctx.save();
                        ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
                        ctx.fillStyle = el.color || "#0f172a";
                        ctx.textAlign = el.textAlign || "center";
                        ctx.textBaseline = "middle";

                        const lines = content.split("\n");
                        const lineHeight = (el.fontSize || 20) * 1.6;
                        lines.forEach((line: string, i: number) => {
                            ctx.fillText(line, posX, posY + i * lineHeight);
                        });
                        ctx.restore();
                    }
                }
            };

            if (template?.backgroundUrl) {
                const bgImg = new Image();
                bgImg.crossOrigin = "anonymous";
                await new Promise((resolve) => {
                    bgImg.onload = () => {
                        ctx.drawImage(bgImg, 0, 0, RENDER_W, RENDER_H);
                        resolve(null);
                    };
                    bgImg.onerror = () => {
                        drawFallbackBg(ctx, RENDER_W, RENDER_H);
                        resolve(null);
                    };
                    bgImg.src = template.backgroundUrl;
                });
            } else {
                drawFallbackBg(ctx, RENDER_W, RENDER_H);
            }

            setDownloadProgress(60);
            setDownloadStatus("Rendering credential layers...");
            await drawContent();

            setDownloadProgress(90);
            setDownloadStatus("Finalizing PNG artifact...");

            const link = document.createElement("a");
            link.download = `gdg-certificate-${id}.png`;
            link.href = canvas.toDataURL("image/png", 1.0);
            link.click();

            setDownloadProgress(100);
            setDownloadStatus("Downloaded!");
            setTimeout(() => {
                setIsDownloading(false);
                setDownloadProgress(0);
            }, 800);

        } catch (error) {
            console.error("Error downloading certificate:", error);
            dialog.alert("Failed to export certificate image. Please try again.", "Export Failed");
            setIsDownloading(false);
        }
    };

    const drawFallbackBg = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);

        ctx.lineWidth = 14;
        ctx.strokeStyle = "#f1f5f9";
        ctx.strokeRect(36, 36, width - 72, height - 72);

        ctx.lineWidth = 2;
        ctx.strokeStyle = "#cbd5e1";
        ctx.strokeRect(48, 48, width - 96, height - 96);

        const cornerSize = 48;
        ctx.fillStyle = "#2563EB";
        ctx.fillRect(48, 48, cornerSize, 8);
        ctx.fillRect(48, 48, 8, cornerSize);

        ctx.fillStyle = "#EF4444";
        ctx.fillRect(width - 48 - cornerSize, 48, cornerSize, 8);
        ctx.fillRect(width - 48 - 8, 48, 8, cornerSize);

        ctx.fillStyle = "#F59E0B";
        ctx.fillRect(48, height - 48 - 8, cornerSize, 8);
        ctx.fillRect(48, height - 48 - cornerSize, 8, cornerSize);

        ctx.fillStyle = "#10B981";
        ctx.fillRect(width - 48 - cornerSize, height - 48 - 8, cornerSize, 8);
        ctx.fillRect(width - 48 - 8, height - 48 - cornerSize, 8, cornerSize);

        ctx.font = "bold 18px Urbanist, sans-serif";
        ctx.fillStyle = "#64748b";
        ctx.textAlign = "center";
        ctx.fillText("GOOGLE DEVELOPER GROUPS ON CAMPUS • AMAL JYOTHI COLLEGE OF ENGINEERING", width / 2, 130);
    };

    const handleShare = async () => {
        const shareUrl = window.location.href;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: `GDG Credential - ${certificate?.recipientName}`,
                    text: `Verify my official Google Developer Groups certificate for ${certificate?.eventTitle}`,
                    url: shareUrl
                });
            } catch (error) {
                console.log("Error sharing:", error);
            }
        } else {
            navigator.clipboard.writeText(shareUrl);
            dialog.alert("Verification link copied to clipboard!", "Link Copied");
        }
    };

    if (loading) {
        return (
            <main className="min-h-screen flex items-center justify-center">
                <LoadingSpinner size="lg" text="Checking the certificate..." />
            </main>
        );
    }

    if (!certificate) {
        return (
            <main className="min-h-[70vh] bg-white">
                <SkyHeader
                    title="We can't find that one."
                    tone="red"
                    description={<>There is no GDG AJCE certificate with the number <span className="font-medium text-site-ink">{id}</span>. Check it for typos and try again.</>}
                >
                    <Button asChild variant="blue" size="square">
                        <Link href="/verify/certificate">Try another number</Link>
                    </Button>
                </SkyHeader>
            </main>
        );
    }

    if (certificate.revoked) {
        return (
            <main className="min-h-[70vh] bg-white">
                <SkyHeader title="No longer valid." tone="red" description="The chapter has withdrawn this certificate." />
                <section className="mx-auto max-w-[680px] px-5 pb-24 pt-8" aria-label="Certificate details">
                    {certificate.revokedReason && (
                        <p className="mb-5 rounded-site-card bg-tag-red p-6 text-[16px] text-site-ink">{certificate.revokedReason}</p>
                    )}
                    <CertificateFacts facts={[["Issued to", certificate.recipientName], ["Event", certificate.eventTitle], ["Certificate number", id]]} />
                </section>
            </main>
        );
    }

    const issuedOn = certificate.issueDate || (certificate.issuedAt?.toDate ? certificate.issuedAt.toDate() : new Date()).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    const copyId = () => {
        navigator.clipboard.writeText(id);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <main className="bg-white">
            <SkyHeader
                title={certificate.recipientName}
                eyebrow={
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-tag-green px-3 py-1.5 text-site-ink">
                        <CheckCircle2 className="h-4 w-4 text-play-green" aria-hidden /> Verified GDG certificate
                    </span>
                }
                description={certificate.eventTitle}
            >
                <Button type="button" variant="blue" size="square" onClick={handleDownload}>
                    <Download className="h-4 w-4" /> Download
                </Button>
                <Button type="button" variant="yellow" size="square" onClick={handleShare}>
                    <Share2 className="h-4 w-4" /> Share the link
                </Button>
            </SkyHeader>

            <div className="mx-auto max-w-[1000px] px-5 pb-24 pt-8">
                {/* 1:1 Responsive Certificate Preview Card */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.15 }}
                    className="relative mx-auto mb-6"
                >
                    <div
                        ref={certificateRef}
                        data-cert-container="true"
                        className="relative mx-auto rounded-2xl sm:rounded-3xl overflow-hidden shadow-[var(--site-shadow-lift)] border border-site-line bg-white select-none [container-type:inline-size]"
                        style={{
                            width: "100%",
                            maxWidth: "960px",
                            aspectRatio: "1600 / 1131",
                        }}
                    >
                        {/* Background */}
                        {template?.backgroundUrl ? (
                            <img
                                src={template.backgroundUrl}
                                alt="Certificate artwork"
                                className="absolute inset-0 w-full h-full object-cover"
                                crossOrigin="anonymous"
                            />
                        ) : (
                            <div className="absolute inset-0 w-full h-full bg-white">
                                <div className="absolute inset-4 border-[7px] border-slate-100" />
                                <div className="absolute inset-6 border border-slate-300" />
                                {/* 4 Google Corner accents */}
                                <div className="absolute top-6 left-6 w-8 h-1.5 bg-[#2563EB]" />
                                <div className="absolute top-6 left-6 w-1.5 h-8 bg-[#2563EB]" />
                                <div className="absolute top-6 right-6 w-8 h-1.5 bg-[#EF4444]" />
                                <div className="absolute top-6 right-6 w-1.5 h-8 bg-[#EF4444]" />
                                <div className="absolute bottom-6 left-6 w-8 h-1.5 bg-[#F59E0B]" />
                                <div className="absolute bottom-6 left-6 w-1.5 h-8 bg-[#F59E0B]" />
                                <div className="absolute bottom-6 right-6 w-8 h-1.5 bg-[#10B981]" />
                                <div className="absolute bottom-6 right-6 w-1.5 h-8 bg-[#10B981]" />
                                <div className="absolute top-10 left-0 right-0 text-center font-bold text-[1.2cqw] tracking-wider text-slate-500 font-sans">
                                    GOOGLE DEVELOPER GROUPS ON CAMPUS • AMAL JYOTHI COLLEGE OF ENGINEERING
                                </div>
                            </div>
                        )}

                        {/* 1:1 Responsive Dynamic Elements matching Studio */}
                        {template?.elements?.map((el: any) => {
                            if (el.visible === false) return null;

                            // Scale font size proportionally using container query units (cqw)
                            // In Studio, width is 1600px. So fontSize * 1.3 relative to 1600 is:
                            const fontSizeCqw = ((el.fontSize * 1.3) / 1600) * 100;
                            let translateX = "-50%";
                            if (el.textAlign === "left") translateX = "0";
                            if (el.textAlign === "right") translateX = "-100%";

                            if (el.type === "qrcode" && qrDataUrl) {
                                const qrSizePercent = (el.fontSize * 1.5 / 1600) * 100;
                                const qrHeightPercent = (el.fontSize * 1.5 / 1131) * 100;
                                return (
                                    <div
                                        key={el.id}
                                        style={{
                                            position: "absolute",
                                            left: `${el.x}%`,
                                            top: `${el.y}%`,
                                            width: `${qrSizePercent}%`,
                                            height: `${qrHeightPercent}%`,
                                            transform: `translate(${translateX}, -50%)`,
                                        }}
                                    >
                                        <img
                                            src={qrDataUrl}
                                            alt="Verification QR"
                                            className="w-full h-full object-contain"
                                        />
                                    </div>
                                );
                            }

                            const content = getElementContent(el);
                            if (!content) return null;

                            return (
                                <div
                                    key={el.id}
                                    style={{
                                        position: "absolute",
                                        left: `${el.x}%`,
                                        top: `${el.y}%`,
                                        fontSize: `${fontSizeCqw}cqw`,
                                        color: el.color || "#0f172a",
                                        fontWeight: el.fontWeight || "normal",
                                        fontFamily: el.fontFamily || "Urbanist, sans-serif",
                                        textAlign: el.textAlign || "center",
                                        whiteSpace: "pre-line",
                                        lineHeight: 1.25,
                                        transform: `translate(${translateX}, -50%)`,
                                    }}
                                >
                                    {content}
                                </div>
                            );
                        })}
                    </div>
                </motion.div>

                <CertificateFacts
                    facts={[
                        ["Issued to", certificate.recipientName],
                        ["Event", certificate.eventTitle],
                        ["Email", certificate.recipientEmail || "Protected"],
                        ["Issued on", issuedOn],
                        [
                            "Certificate number",
                            <button key="id" type="button" onClick={copyId} title="Copy the number" className="inline-flex cursor-pointer items-center gap-2 rounded-site-control text-left focus-visible:outline-2 focus-visible:outline-g-blue">
                                {id}
                                {copied ? <Check className="h-4 w-4 text-play-green" aria-label="Copied" /> : <Copy className="h-4 w-4 text-site-muted" aria-hidden />}
                            </button>,
                        ],
                    ]}
                />
            </div>

            {isDownloading && (
                <div className="fixed inset-0 z-[100] grid place-items-center bg-sky-top/80 px-5 backdrop-blur-md" role="status">
                    <div className="w-full max-w-sm rounded-site-panel bg-white p-8 text-center shadow-[var(--site-shadow-lift)]">
                        <p className="site-title text-[24px]">Making your picture</p>
                        <p className="mt-1 text-[15px] text-site-body">{downloadStatus}</p>
                        <div className="mt-6 h-3 overflow-hidden rounded-full bg-site-fill">
                            <div className="h-full origin-left bg-play-blue transition-transform duration-300" style={{ transform: `scaleX(${downloadProgress / 100})` }} />
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
