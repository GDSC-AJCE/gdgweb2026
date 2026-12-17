import Link from "next/link";
import { Award, BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface CertificateCardProps {
  certificate: { certificateId: string; eventTitle: string; templateName?: string; issueDate?: string };
  /** Place in the list. Colours go round the four of the chapter. */
  index: number;
}

const ACCENTS = [
  { name: "blue", ribbon: "bg-g-blue", tint: "bg-tag-blue" },
  { name: "red", ribbon: "bg-g-red", tint: "bg-tag-red" },
  { name: "yellow", ribbon: "bg-g-yellow", tint: "bg-tag-yellow" },
  { name: "green", ribbon: "bg-g-green", tint: "bg-tag-green" },
];

/** One earned certificate, linking to the page that proves it. */
export default function CertificateCard({ certificate, index }: CertificateCardProps) {
  const accent = ACCENTS[index % ACCENTS.length];
  return (
    <Link href={`/verify/${certificate.certificateId}`} target="_blank" data-accent={accent.name} className="site-card group flex h-full flex-col overflow-hidden">
      <span className={cn("relative grid h-[132px] place-items-center", accent.tint)}>
        <span className={cn("grid h-[68px] w-[68px] place-items-center rounded-[50%] transition-transform duration-500 ease-site-out group-hover:rotate-[14deg] group-hover:scale-110", accent.ribbon)}>
          <Award className="h-8 w-8 text-site-ink" aria-hidden />
        </span>
      </span>
      <span className="flex flex-1 flex-col p-6">
        <span className="site-title line-clamp-2 text-[22px] leading-tight">{certificate.eventTitle}</span>
        <span className="mt-1.5 flex-1 text-[15px] text-site-body">{certificate.templateName}</span>
        <span className="mt-6 flex items-center justify-between gap-3 text-[14px] text-site-body">
          <span>{certificate.issueDate || "Issued"}</span>
          <span className="inline-flex items-center gap-1.5 font-medium text-play-green">
            <BadgeCheck className="h-4 w-4" aria-hidden /> Verified
          </span>
        </span>
      </span>
    </Link>
  );
}
