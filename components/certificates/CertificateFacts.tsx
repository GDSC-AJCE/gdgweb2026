import type { ReactNode } from "react";

/** What is on record about a certificate, as label and value pairs. */
export default function CertificateFacts({ facts }: { facts: [label: string, value: ReactNode][] }) {
  return (
    <dl className="site-card grid gap-x-8 gap-y-6 p-6 sm:grid-cols-2 sm:p-8">
      {facts.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-[14px] text-site-body">{label}</dt>
          <dd className="mt-1 break-words text-[17px] font-medium text-site-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
