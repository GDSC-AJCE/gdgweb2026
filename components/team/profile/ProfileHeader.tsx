import type { ElementType } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  FaGithub, FaLinkedin, FaInstagram, FaTwitter, FaBehance,
  FaDribbble, FaGlobe, FaYoutube,
} from "react-icons/fa";
import HillsBackdrop from "@/components/site/HillsBackdrop";
import Portrait from "@/components/site/Portrait";
import { Badge } from "@/components/ui/Badge";
import type { MemberProfile } from "./profileData";

const SOCIAL_ICONS: Record<string, { icon: ElementType; label: string }> = {
  github: { icon: FaGithub, label: "GitHub" },
  linkedin: { icon: FaLinkedin, label: "LinkedIn" },
  instagram: { icon: FaInstagram, label: "Instagram" },
  twitter: { icon: FaTwitter, label: "Twitter" },
  behance: { icon: FaBehance, label: "Behance" },
  dribbble: { icon: FaDribbble, label: "Dribbble" },
  youtube: { icon: FaYoutube, label: "YouTube" },
};

interface SocialItem {
  icon: ElementType;
  label: string;
  url: string;
}

function collectSocials(profile: MemberProfile): SocialItem[] {
  const fromPlatforms = profile.socialLinks
    .filter((l) => l.platform && l.url)
    .map((l) => {
      const key = (l.platform ?? "").toLowerCase();
      return {
        icon: SOCIAL_ICONS[key]?.icon ?? FaGlobe,
        label: SOCIAL_ICONS[key]?.label ?? l.platform ?? "Link",
        url: l.url as string,
      };
    });
  const custom = profile.customLinks
    .filter((l) => l.url?.trim() && l.label?.trim())
    .map((l) => ({ icon: FaGlobe, label: l.label as string, url: l.url as string }));
  return [...fromPlatforms, ...custom];
}

/** Two-column profile header on the hero wash: portrait, name, tags and socials. */
export default function ProfileHeader({ profile }: { profile: MemberProfile }) {
  const socials = collectSocials(profile);

  return (
    <section className="relative isolate -mt-[72px] overflow-hidden bg-white pt-[72px]">
      <HillsBackdrop className="h-[520px] sm:h-[640px]" />
      <div className="relative z-10 mx-auto max-w-[1120px] px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-14">
        <Link
          href="/team"
          className="inline-flex items-center gap-2 rounded-full bg-white/75 px-3.5 py-2 text-[14px] font-medium text-site-ink backdrop-blur-sm transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-g-blue"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> All members
        </Link>

        <div className="mt-8 grid items-end gap-8 md:grid-cols-12 md:gap-12">
          <div className="site-rise md:col-span-5">
            <div className="relative aspect-square overflow-hidden rounded-site-panel border-4 border-white bg-tag-yellow shadow-[var(--site-shadow-lift)]">
              <Portrait
                name={profile.displayName}
                src={profile.avatarUrl}
                alt={`Portrait of ${profile.displayName}`}
                initialsClassName="text-[120px]"
              />
            </div>
          </div>

          <div className="site-rise md:col-span-7" style={{ animationDelay: "120ms" }}>
            <p className="site-kicker text-site-ink/70">{profile.role ?? "GDG AJCE Core Team"}</p>
            <h1 className="site-title mt-3 break-words text-[45px] font-semibold leading-[0.95] sm:text-[69px]">
              {profile.displayName}
              <span className="text-g-green">.</span>
            </h1>
            <p className="mt-3 text-[15px] text-site-ink/70">@{profile.username}</p>

            <div className="mt-6 flex flex-wrap gap-2">
              {profile.team && <Badge variant="tag-yellow">{profile.team}</Badge>}
              {profile.track && <Badge variant="tag-outline">{profile.track}</Badge>}
              {profile.dept && <Badge variant="tag-outline">{profile.dept}</Badge>}
            </div>

            {profile.motto && (
              <p className="site-title mt-6 max-w-[520px] text-[18px] leading-snug text-site-ink/80">
                &ldquo;{profile.motto}&rdquo;
              </p>
            )}

            {socials.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2" aria-label="Social links">
                {socials.map(({ icon: Icon, label, url }) => (
                  <li key={url}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      title={label}
                      className="grid h-10 w-10 place-items-center rounded-full bg-white text-site-ink transition-colors hover:bg-play-blue hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-g-blue"
                    >
                      <Icon className="h-4 w-4" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
