"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedinIn, FaWhatsapp } from "react-icons/fa6";
import { useSiteVisibility } from "@/context/SiteVisibilityContext";
import FooterLetters from "@/components/site/footer/FooterLetters";
import FooterPlayground from "@/components/site/footer/FooterPlayground";
import Reveal from "@/components/site/Reveal";
import { Button } from "@/components/ui/Button";

const OFFICIAL_GDG_URL =
  "https://gdg.community.dev/gdg-on-campus-amal-jyothi-college-of-engineering-kanjirappally-india/";

const COLUMNS = [
  {
    title: "Chapter",
    links: [
      { href: "/about", label: "About" },
      { href: "/team", label: "Team" },
      { href: "/gallery", label: "Gallery" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Programs",
    links: [
      { href: "/programs", label: "All events" },
      { href: "/programs/ongoing", label: "Live & upcoming" },
      { href: "/programs/past", label: "Past events" },
      { href: "/leaderboard", label: "Leaderboard" },
    ],
  },
  {
    title: "Members",
    links: [
      { href: "/profile", label: "Your profile" },
      { href: "/profile/certificates", label: "Certificates" },
      { href: "/verify/certificate", label: "Verify a certificate" },
    ],
  },
  {
    title: "Explore Google",
    links: [
      { href: "https://ai.google", label: "Google AI" },
      { href: "https://cloud.google.com", label: "Google Cloud" },
      { href: "https://deepmind.google", label: "Google DeepMind" },
      { href: "https://labs.google", label: "Google Labs" },
    ],
  },
];

const SOCIALS = [
  { href: "https://chat.whatsapp.com/gdgajce", label: "WhatsApp", Icon: FaWhatsapp },
  { href: "https://instagram.com/gdgajce", label: "Instagram", Icon: FaInstagram },
  { href: "https://linkedin.com/company/gdgajce", label: "LinkedIn", Icon: FaLinkedinIn },
  { href: "https://github.com/gdgajce", label: "GitHub", Icon: FaGithub },
];

const externalProps = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {});

/** Public footer: a pile of blocks to play with, the links, and the name in letters that are all mascots. */
export default function Footer() {
  const pathname = usePathname() ?? "/";
  const { isLinkEnabled } = useSiteVisibility();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="overflow-hidden bg-white">
      <FooterPlayground />

      <div className="border-t border-site-line">
        <div className="mx-auto max-w-[1120px] px-4 pt-10 sm:px-6 sm:pt-12">
          <Reveal className="grid gap-12 lg:grid-cols-[1.25fr_2fr] lg:gap-16">
            <div className="flex flex-col items-start gap-6">
              <p className="site-title max-w-[340px] text-[30px] leading-[1.08] sm:text-[36px]">Stay close. Something is always being built.</p>
              <div className="flex gap-2">
                {SOCIALS.map(({ href, label, Icon }) => (
                  <a
                    key={href}
                    href={href}
                    {...externalProps(href)}
                    aria-label={label}
                    className="site-hop grid h-11 w-11 place-items-center rounded-full bg-site-fill text-site-ink transition-colors hover:bg-site-ink hover:text-white"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
              <Button asChild variant="frame" size="square">
                <a href={OFFICIAL_GDG_URL} {...externalProps(OFFICIAL_GDG_URL)}>
                  Official GDG page <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
              {COLUMNS.map((col) => (
                <nav key={col.title} aria-label={col.title}>
                  <p className="site-kicker mb-4 text-site-muted">{col.title}</p>
                  <ul className="flex flex-col gap-2.5">
                    {col.links.filter(({ href }) => isLinkEnabled(href)).map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          {...externalProps(link.href)}
                          className="text-[15px] text-site-ink/80 transition-colors hover:text-site-ink hover:underline hover:underline-offset-4"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          </Reveal>
        </div>

        <FooterLetters />

        <div className="mx-auto flex max-w-[1120px] flex-col gap-1 border-t border-site-line px-4 py-5 text-[13px] text-site-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} GDG on Campus AJCE, Amal Jyothi College of Engineering.</p>
          <p>Not an official Google product.</p>
        </div>
      </div>
    </footer>
  );
}
