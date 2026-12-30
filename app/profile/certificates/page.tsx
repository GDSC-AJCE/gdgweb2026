"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import { collectionGroup, collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import CertificateCard from "@/components/certificates/CertificateCard";
import MascotHead from "@/components/site/mascot/MascotHead";
import SkyHeader from "@/components/site/SkyHeader";
import { SiteEmpty } from "@/components/site/States";
import { Button } from "@/components/ui/Button";

interface Certificate {
    id: string;
    certificateId: string;
    eventTitle: string;
    templateName?: string;
    backgroundUrl?: string;
    issueDate?: string;
    issuedAt?: any;
    eventId?: string;
    templateId?: string;
}

export default function MyCertificatesPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [fetching, setFetching] = useState(true);
    const [certificates, setCertificates] = useState<Certificate[]>([]);

    useEffect(() => {
        // Wait until Firebase Auth has initialized
        if (authLoading) return;

        // If auth resolved and there's no user, redirect to home
        if (!user) {
            router.push("/");
            return;
        }

        const fetchCertificates = async () => {
            try {
                setFetching(true);
                const certsMap = new Map<string, any>();
                const userEmail = user.email?.toLowerCase().trim();

                // 1. Fetch user's certificates from issuedCertificates collectionGroup by userId
                try {
                    const qUser = query(
                        collectionGroup(db, "issuedCertificates"),
                        where("userId", "==", user.uid)
                    );
                    const snapUser = await getDocs(qUser);
                    snapUser.docs.forEach((d) => {
                        const data = d.data();
                        certsMap.set(data.certificateId || d.id, { id: d.id, ...data });
                    });
                } catch (err) {
                    console.log("Query by userId:", err);
                }

                // 2. Also fetch by recipientEmail (handles case-insensitive match & unlinked UID)
                if (userEmail) {
                    // Try lowercase
                    try {
                        const qEmail = query(
                            collectionGroup(db, "issuedCertificates"),
                            where("recipientEmail", "==", userEmail)
                        );
                        const snapEmail = await getDocs(qEmail);
                        snapEmail.docs.forEach((d) => {
                            const data = d.data();
                            certsMap.set(data.certificateId || d.id, { id: d.id, ...data });
                        });
                    } catch (err) {
                        console.log("Query by lowercase email:", err);
                    }

                    // Also try exact user.email if casing was preserved
                    if (user.email && user.email !== userEmail) {
                        try {
                            const qExact = query(
                                collectionGroup(db, "issuedCertificates"),
                                where("recipientEmail", "==", user.email)
                            );
                            const snapExact = await getDocs(qExact);
                            snapExact.docs.forEach((d) => {
                                const data = d.data();
                                certsMap.set(data.certificateId || d.id, { id: d.id, ...data });
                            });
                        } catch (err) {
                            console.log("Query by exact email:", err);
                        }
                    }
                }

                // 3. Also fetch from root certificates collection by recipientEmail
                if (userEmail) {
                    try {
                        const qRoot = query(
                            collection(db, "certificates"),
                            where("recipientEmail", "==", userEmail)
                        );
                        const snapRoot = await getDocs(qRoot);
                        snapRoot.docs.forEach((d) => {
                            const data = d.data();
                            certsMap.set(data.certificateId || d.id, { id: d.id, ...data });
                        });
                    } catch (err) {
                        console.log("Query root certificates by email:", err);
                    }
                }

                // 4. Also fetch from user document's direct subcollection
                try {
                    const snapDirect = await getDocs(collection(db, "users", user.uid, "certificates"));
                    snapDirect.docs.forEach((d) => {
                        const data = d.data();
                        certsMap.set(data.certificateId || d.id, { id: d.id, ...data });
                    });
                } catch (err) {
                    console.log("Query direct user certs:", err);
                }

                const basicCerts = Array.from(certsMap.values()).sort((a, b) => {
                    const aTime = a.issuedAt?.seconds || (a.issuedAt?.toDate ? a.issuedAt.toDate().getTime() : 0);
                    const bTime = b.issuedAt?.seconds || (b.issuedAt?.toDate ? b.issuedAt.toDate().getTime() : 0);
                    return bTime - aTime;
                });

                // Fetch template background URL for each certificate if needed
                const fullCerts = await Promise.all(basicCerts.map(async (cert: any) => {
                    let formattedDate = cert.issueDate;
                    if (!formattedDate && cert.issuedAt) {
                        try {
                            formattedDate = cert.issuedAt.toDate
                                ? cert.issuedAt.toDate().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
                                : new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
                        } catch {
                            formattedDate = "Verified";
                        }
                    }

                    if (cert.backgroundUrl) {
                        return {
                            ...cert,
                            issueDate: formattedDate,
                            templateName: cert.templateName || "Official Participation Credential",
                        } as Certificate;
                    }

                    if (cert.eventId && cert.templateId) {
                        try {
                            const templateRef = doc(db, "events", cert.eventId, "certificates", cert.templateId);
                            const templateDoc = await getDoc(templateRef);

                            if (templateDoc.exists()) {
                                const templateData = templateDoc.data();
                                return {
                                    ...cert,
                                    issueDate: formattedDate,
                                    templateName: cert.templateName || "Official Participation Credential",
                                    backgroundUrl: templateData.backgroundUrl || ""
                                } as Certificate;
                            }
                        } catch (e) {
                            console.error("Error fetching template for cert", cert.id, e);
                        }
                    }

                    return {
                        ...cert,
                        issueDate: formattedDate,
                        templateName: cert.templateName || "Official Participation Credential",
                        backgroundUrl: ""
                    } as Certificate;
                }));

                setCertificates(fullCerts);
            } catch (error) {
                console.error("Error fetching certificates:", error);
            } finally {
                setFetching(false);
            }
        };

        fetchCertificates();
    }, [user, authLoading, router]);

    if (authLoading || fetching) {
        return (
            <main className="grid min-h-screen place-items-center bg-white" role="status" aria-label="Loading certificates">
                <MascotHead className="w-[104px]" />
                <span className="sr-only">Getting your certificates...</span>
            </main>
        );
    }

    return (
        <main className="bg-white">
            <SkyHeader
                title="My certificates."
                tone="yellow"
                description="Everything you've earned at GDG AJCE. Open one to download it or share the link."
                eyebrow={
                    <Link href="/profile" className="inline-flex items-center gap-1.5 rounded-full focus-visible:outline-2 focus-visible:outline-g-blue">
                        <ArrowLeft className="h-4 w-4" aria-hidden /> Profile
                    </Link>
                }
            />
            <section className="mx-auto max-w-[1112px] px-5 pb-24 pt-8" aria-label="Certificates">
                {certificates.length === 0 ? (
                    <SiteEmpty
                        hasMascot={false}
                        title="No certificates yet"
                        description="Finish a workshop, hackathon or study jam and your certificate shows up here."
                        action={
                            <Button asChild variant="blue" size="square">
                                <Link href="/programs">Find an event</Link>
                            </Button>
                        }
                    />
                ) : (
                    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {certificates.map((cert, i) => (
                            <li key={cert.id}>
                                <CertificateCard certificate={cert} index={i} />
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </main>
    );
}
