const FALLBACK_COLORS = ["bg-g-blue", "bg-g-red", "bg-g-yellow", "bg-g-green", "bg-site-ink"];
const MAX_VISIBLE = 5;

interface AvatarStackProps {
  photos: string[];
  count: number;
  noun?: string;
}

/** Overlapping round avatars with a "N makers joined" caption. Falls back to Google-colour dots. */
export default function AvatarStack({ photos, count, noun = "members" }: AvatarStackProps) {
  const dots = Math.min(MAX_VISIBLE, Math.max(photos.length, Math.min(count, MAX_VISIBLE)));

  return (
    <div className="flex items-center gap-2.5">
      {dots > 0 && (
        <div className="flex -space-x-2" aria-hidden>
          {Array.from({ length: dots }).map((_, i) =>
            photos[i] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={photos[i]}
                alt=""
                width={26}
                height={26}
                loading="lazy"
                className="h-[26px] w-[26px] rounded-full border-2 border-white object-cover"
              />
            ) : (
              <span
                key={i}
                className={`h-[26px] w-[26px] rounded-full border-2 border-white ${FALLBACK_COLORS[i % FALLBACK_COLORS.length]}`}
              />
            )
          )}
        </div>
      )}
      <p className="text-[13px] text-site-body">
        {count > 0 ? `${count} ${noun} joined` : "Be the first to join"}
      </p>
    </div>
  );
}
