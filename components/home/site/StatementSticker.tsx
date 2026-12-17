import type { ReactNode } from "react";

export type StickerName = "book" | "laptop" | "friends" | "rocket" | "free" | "heart";

const DRAWINGS: Record<StickerName, ReactNode> = {
  book: (
    <>
      <path d="M24 13C19 8 11 8 5 10V38c6-2 14-2 19 3 5-5 13-5 19-3V10c-6-2-14-2-19 3Z" fill="#0f88ff" />
      <path d="M24 13V41M11 18c3-.6 5-.3 7.500.8M11 25c3-.6 5-.3 7.500.8M37 18c-3-.6-5-.3-7.500.8M37 25c-3-.6-5-.3-7.500.8" stroke="#fff" />
      <path d="M24 13C19 8 11 8 5 10V38c6-2 14-2 19 3 5-5 13-5 19-3V10c-6-2-14-2-19 3Z" />
    </>
  ),
  laptop: (
    <>
      <rect x="9" y="9" width="30" height="22" rx="4" fill="#ffcc00" />
      <path d="M4 35h40l-2 4a3 3 0 0 1-2.500 1.500h-31A3 3 0 0 1 6 39Z" fill="#fff" />
      <path d="m20 16-4 4 4 4M28 16l4 4-4 4" />
    </>
  ),
  friends: (
    <>
      <circle cx="31" cy="25" r="13" fill="#19cc66" />
      <circle cx="17" cy="23" r="13" fill="#ff3319" />
      <path d="M13 20v2M20 20v2M13 27c2 2.500 5 2.500 7 0M35 22v2M39 22v2" />
    </>
  ),
  rocket: (
    <>
      <path d="M14 26c-5 1-8 5-8 11 4 0 6-1 8-3M22 34c-1 5-5 8-11 8 0-4 1-6 3-8" fill="#ffcc00" />
      <path d="M42 6C29 5 18 13 13 27l8 8C35 30 43 19 42 6Z" fill="#fff" />
      <path d="M42 6c-5-.4-9.500.5-13.500 2.500l11 11C41.500 15.500 42.400 11 42 6Z" fill="#ff3319" />
      <circle cx="26" cy="22" r="4" fill="#0f88ff" />
    </>
  ),
  free: (
    <>
      <circle cx="24" cy="24" r="18" fill="#ffcc00" />
      <path d="M24 15c-4.500 0-6 4-6 9s1.500 9 6 9 6-4 6-9-1.500-9-6-9Z" fill="#fff" />
    </>
  ),
  heart: (
    <>
      <path d="M24 41C10 32 5 25 5 17.500 5 11.500 9.500 8 14.500 8c4 0 7.500 2 9.500 6 2-4 5.500-6 9.500-6C38.500 8 43 11.500 43 17.500 43 25 38 32 24 41Z" fill="#19cc66" />
      <path d="M19 19v2.500M29 19v2.500M19.500 27c2.500 2.700 6.500 2.700 9 0" />
    </>
  ),
};

/** Small drawing that stands between the words of the statement. Wiggles when pointed at. */
export default function StatementSticker({ name }: { name: StickerName }) {
  return (
    <svg viewBox="0 0 48 48" className="statement-sticker" fill="none" stroke="#141414" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {DRAWINGS[name]}
    </svg>
  );
}
