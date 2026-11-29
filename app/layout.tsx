import type { Metadata } from "next";
import { Urbanist, Roboto_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
import GoogleLabsPreloader from "@/components/GoogleLabsPreloader";
import { AuthProvider } from "@/context/AuthContext";
import { DialogProvider } from "@/context/DialogContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { SiteVisibilityProvider } from "@/context/SiteVisibilityContext";
import { Toaster } from "@/components/ui/sonner";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-urbanist",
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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try { localStorage.removeItem('gdg_theme'); document.documentElement.classList.remove('dark'); document.documentElement.classList.add('light'); document.documentElement.setAttribute('data-theme', 'light'); } catch(e) {}`,
          }}
        />
      </head>
      <body className={`${urbanist.className} ${urbanist.variable} ${robotoMono.variable} bg-[#f8fafc] text-[#0f172a] antialiased min-h-screen flex flex-col selection:bg-[#2563EB]/20 selection:text-[#0f172a]`}>
        <SmoothScrollProvider>
          <GoogleLabsPreloader />
          <ThemeProvider>
            <AuthProvider>
              <SiteVisibilityProvider>
                <DialogProvider>
                  <Navbar />
                  <main className="flex-1">
                    {children}
                  </main>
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
