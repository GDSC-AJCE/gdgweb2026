import { EXECOM_CATEGORIES, getMemberCategory, type ExecomMember } from "@/lib/data/TeamData";
import SiteSection from "@/components/site/SiteSection";
import { Badge } from "@/components/ui/Badge";

type TagVariant = "tag-yellow" | "tag-blue" | "tag-red" | "tag-green" | "tag-lilac";

const TAG_BY_CATEGORY: Record<string, TagVariant> = {
  organiser: "tag-yellow",
  ai_ml: "tag-blue",
  web: "tag-green",
  cloud: "tag-red",
  android: "tag-yellow",
  design: "tag-lilac",
  events: "tag-blue",
  media: "tag-red",
  marketing: "tag-green",
};

/** Hairline grid explaining each Execom team, with a live member count. */
export default function TeamRolesGrid({ members }: { members: ExecomMember[] }) {
  const categories = EXECOM_CATEGORIES.filter((c) => c.id !== "all");
  const counts = members.reduce<Record<string, number>>((acc, m) => {
    const id = getMemberCategory(m);
    return { ...acc, [id]: (acc[id] ?? 0) + 1 };
  }, {});

  return (
    <SiteSection
      id="roles"
      kicker="Chapter structure"
      title="How the Execom is organised."
      description="Each team owns a slice of the chapter, from Gemini study jams to event logistics."
    >
      <ul className="grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, i) => {
          const count = counts[category.id] ?? 0;
          return (
            <li key={category.id} className="site-card flex flex-col gap-3 p-6">
              <div className="flex items-center justify-between gap-3">
                <Badge variant={TAG_BY_CATEGORY[category.id] ?? "tag-outline"}>{category.badge}</Badge>
                <span className="site-kicker text-site-muted">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="site-title text-[24px] leading-[1.1]">{category.shortName}</h3>
              <p className="text-[14px] leading-6 text-site-body">{category.description}</p>
              <p className="mt-auto pt-2 text-[13px] text-site-muted">
                {count === 0 ? "No members listed yet" : `${count} ${count === 1 ? "member" : "members"} this year`}
              </p>
            </li>
          );
        })}
      </ul>
    </SiteSection>
  );
}
