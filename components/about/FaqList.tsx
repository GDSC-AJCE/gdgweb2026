"use client";

import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui";

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

interface FaqListProps {
  items: FaqEntry[];
  defaultOpen?: string;
}

/** Hairline FAQ accordion used on About and Contact. */
export default function FaqList({ items, defaultOpen }: FaqListProps) {
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={defaultOpen}
      className="site-cells"
    >
      {items.map((item, i) => (
        <AccordionItem
          key={item.id}
          value={item.id}
          className="border-b border-site-line px-5 last:border-b-0 sm:px-7"
        >
          <AccordionTrigger className="gap-4 py-6 text-left text-[17px] font-medium text-site-ink hover:text-g-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-g-blue sm:text-[19px]">
            <span className="flex items-baseline gap-4">
              <span className="text-[13px] font-semibold tabular-nums text-site-muted" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span>{item.question}</span>
            </span>
          </AccordionTrigger>
          <AccordionContent className="max-w-[720px] pb-6 pl-9 text-[15px] leading-7 text-site-body">
            {item.answer}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
