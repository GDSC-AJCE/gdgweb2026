import { cn } from "@/lib/utils";
import { countFilled, type ProfileDetails } from "./profileDetails";

const BAR_COLORS = ["bg-g-blue", "bg-g-red", "bg-g-yellow", "bg-g-green"];

/** One bar of the GDG mark for each detail. They light up as the form fills in. */
export default function ProfileMeter({ details }: { details: ProfileDetails }) {
  const { filled, total } = countFilled(details);
  return (
    <div className="site-card p-6">
      <p className="text-[15px] font-medium text-site-ink">
        {filled === total ? "All done. Thank you!" : `${filled} of ${total} details filled in`}
      </p>
      <div className="mt-4 flex gap-1.5" aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-7 flex-1 rounded-site-control transition-[background-color,scale] duration-500 ease-site-out",
              i < filled ? BAR_COLORS[i % BAR_COLORS.length] : "scale-y-75 bg-site-fill"
            )}
          />
        ))}
      </div>
    </div>
  );
}
