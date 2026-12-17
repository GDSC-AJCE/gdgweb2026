import type { Metadata } from "next";
import { Roboto_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
import GuideMascot from "@/components/site/guide/GuideMascot";
import NextStop from "@/components/site/guide/NextStop";
import SitePreloader from "@/components/site/SitePreloader";
import SiteTransitions from "@/components/site/SiteTransitions";
import { AuthProvider } from "@/context/AuthContext";
import { DialogProvider } from "@/context/DialogContext";
import { SiteVisibilityProvider } from "@/context/SiteVisibilityContext";
import { ThemeProvider, ThemeInitScript } from "@/context/ThemeContext";
import { Toaster } from "@/components/ui/sonner";

// Display and body face: General Sans (Fontshare, free commercial licence — see public/fonts/general-sans/FFL.txt).
// Exposed as --font-urbanist too so legacy `font-urbanist` utilities keep resolving.
const generalSans = localFont({
  src: [
    { path: "../public/fonts/general-sans/GeneralSans-Variable.woff2", weight: "200 700", style: "normal" },
    { path: "../public/fonts/general-sans/GeneralSans-VariableItalic.woff2", weight: "200 700", style: "italic" },
  ],
  variable: "--font-general-sans",
  display: "swap",
});

const robotoMono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://gdgajce.vercel.app"),
  title: {
    template: "%s | GDG AJCE",
    default: "GDG AJCE | Google Developer Groups on Campus",
  },
  description: "Official GDG on Campus platform for Amal Jyothi College of Engineering. Student developer community building with Google AI, Cloud, Android, Web, and Open Source.",
  keywords: ["GDG AJCE", "GDG on Campus AJCE", "Google Developer Groups", "Amal Jyothi College of Engineering", "Flutter", "Android", "Gemini", "Firebase", "Google Cloud", "Tech Community", "Hackathons"],
  authors: [{ name: "GDG AJCE Core Team" }],
  creator: "GDG AJCE",
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "256x256", type: "image/png" },
      { url: "/icon.png", sizes: "256x256", type: "image/png" },
    ],
    shortcut: "/favicon.png",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "256x256", type: "image/png" },
      { url: "/apple-icon.png", sizes: "256x256", type: "image/png" },
    ],
  },
  openGraph: {
    title: "GDG AJCE - Google Developer Groups on Campus",
    description: "Student developer community building with Google AI, Cloud, Android, Web, and Open Source at Amal Jyothi College of Engineering.",
    url: "https://gdgajce.vercel.app",
    siteName: "GDG AJCE",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GDG AJCE - Google Developer Groups on Campus",
    description: "Student developer community building with Google AI, Cloud, Android, Web, and Open Source at Amal Jyothi College of Engineering.",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="light" data-theme="light" suppressHydrationWarning>
      <body className={`${generalSans.className} ${generalSans.variable} ${robotoMono.variable} bg-background text-foreground antialiased min-h-screen flex flex-col selection:bg-tag-blue selection:text-foreground`}>
        <ThemeInitScript />
        <SmoothScrollProvider>
          <ThemeProvider>
            <AuthProvider>
              <SiteVisibilityProvider>
                <DialogProvider>
                  <SitePreloader />
                  <SiteTransitions />
                  <Navbar />
                  <main className="flex-1">
                    {children}
                    <NextStop />
                  </main>
                  <GuideMascot />
                  <Footer />
                  <Toaster position="bottom-right" />
                </DialogProvider>
              </SiteVisibilityProvider>
            </AuthProvider>
          </ThemeProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
