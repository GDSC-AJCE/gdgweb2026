# GDG AJCE — Approved Design System & Architectural Standard

> **Authoritative Design System for Google Developer Groups on Campus — Amal Jyothi College of Engineering (AJCE).**  
> A crisp, high-contrast Pure White canvas (`#FFFFFF`) punctuated by Deep Ink contrast islands (`#010203`), bold 4-color Google developer accents, architectural 12-column bento grids, Urbanist display typography, and GSAP + Lenis scroll choreography.

**Theme:** Light Canvas with Deep Ink Contrast Islands  
**Canvas:** Pure White (`#FFFFFF`)  
**Contrast Islands:** Deep Ink (`#010203`)  
**Target Platform:** Web (Next.js 16 App Router, React 19, Tailwind CSS v4, GSAP + ScrollTrigger, Lenis)

---

## 1. Design Philosophy & Visual Tenets

1. **Pure White Canvas & Deep Ink Contrast Islands:**  
   All public routes rest on a crisp `#FFFFFF` canvas with subtle structural grid lines (`rgba(1, 2, 3, 0.05)`). Major narrative sections, featured showcases, and high-impact callouts break rhythm with Deep Ink (`#010203`) contrast islands (`40px`–`56px` radii), creating unmistakable hierarchy without muddy mid-tones.

2. **Bold 4-Color Google Developer Accents:**  
   Four saturated, high-energy accents—GDG Blue (`#0078FE`), GDG Green (`#1BC96F`), GDG Yellow (`#FEE048`), and GDG Red (`#EF2E2D`)—carry semantic meaning across actions, live status, awards, and urgent hackathon CTAs.

3. **Architectural Bento Geometry:**  
   Content lives inside bold rounded Bento cards (`28px`–`40px` radii) bounded by crisp `1px` hairline borders (`rgba(1, 2, 3, 0.12)`). Interactive pills, navigation bars, and primary buttons use full pill rounding (`50px` / `rounded-full`).

4. **GDG-Native Visual Objects:**  
   Instead of generic stock imagery, cards and hero compositions feature GDG-native artifacts: connection nodes, live code fragments, event ticket cards, workshop artifacts, community avatar clusters, and scroll-drawn connection paths.

5. **Compact, Oversized Display Typography:**  
   `Urbanist` drives all display headings and body copy with tight negative tracking (`-0.04em` to `-0.06em`), paired with `Roboto Mono` for technical metadata, dates, tags, counters, and event telemetry.

---

## 2. Color System & Tokens

### Core Surface & Ink Palette

| Token Name | Value | CSS Variable | Role & Usage |
| :--- | :--- | :--- | :--- |
| **Pure White Canvas** | `#FFFFFF` | `--color-cream-paper` / `--background` | Default global page canvas and elevated Bento card surface |
| **Deep Ink** | `#010203` | `--color-ink-black` / `--foreground` | Primary typography, headings, and Dark Contrast Islands (`40px`–`56px` radii) |
| **Subtle Inset** | `#F7F8FA` | `--color-sandstone` / `--secondary` | Recessed filter bars, nested rows, subtle hover surfaces |
| **Technical Slate** | `#52525B` | `--color-stone-gray` / `--muted-foreground` | Secondary copy, metadata, captions, inactive tab labels |
| **Structural Grid Lines** | `rgba(1, 2, 3, 0.05)` | `.gdg-grid-bg` | 5% `#010203` architectural 64px × 64px background grid on `#FFFFFF` |
| **Hairline Border** | `rgba(1, 2, 3, 0.12)` | `--color-hairline-mist` / `--border` | Crisp `1px` borders on Bento cards, inputs, and section dividers |

### GDG 4-Color Semantic Accents

| Accent Name | Hex Value | CSS Variable | Semantic Role |
| :--- | :--- | :--- | :--- |
| **GDG Blue** | `#0078FE` | `--color-google-blue` / `--color-sky-pop` | Primary Action buttons, interactive highlights, links, focus rings |
| **GDG Green** | `#1BC96F` | `--color-google-green` / `--color-fresh-grass` | Growth metrics, live status indicators, community badges |
| **GDG Yellow** | `#FEE048` | `--color-google-yellow` / `--color-sunshine-pop` | Highlights, awards, leaderboard trophies, high-energy accents |
| **GDG Red** | `#EF2E2D` | `--color-google-red` / `--color-coral-pop` | Urgent deadlines, hackathons, high-visibility CTAs, destructive states |

---

## 3. Layout, Grid & Spacing

### Responsive Structural Grid (`.gdg-grid`)
Defined in `app/globals.css`:
- **Mobile (`< 768px`):** 4-column grid (`grid-template-columns: repeat(4, minmax(0, 1fr))`), `1.25rem`–`1.5rem` gap
- **Tablet (`>= 768px`):** 8-column grid (`grid-template-columns: repeat(8, minmax(0, 1fr))`), `1.5rem` gap
- **Desktop (`>= 1024px`):** 12-column grid (`grid-template-columns: repeat(12, minmax(0, 1fr))`), `1.5rem` gap

### Containers & Vertical Rhythm
- **Wide Containers:** `max-w-[1360px]` or `max-w-[1440px]` centered with responsive horizontal padding (`px-4 sm:px-6 lg:px-8`).
- **Generous Vertical Breathing Room:** Standard section padding uses `py-[clamp(4.5rem,9vw,8rem)]`.
- **Background Grid Utility:** `.gdg-grid-bg` applies `64px × 64px` subtle `rgba(1, 2, 3, 0.05)` grid lines over `#FFFFFF`.

### Corner Radii Hierarchy

| Surface Type | Radius | Usage |
| :--- | :--- | :--- |
| **Pills & Primary CTAs** | `50px` / `rounded-full` | Floating navigation pill, primary buttons, status chips, filter pills |
| **Bento Cards (`.gdg-box`)** | `28px`–`40px` (`1.75rem`–`2.5rem`) | Standard feature cards, event cards, stat panels (`border: 1px solid rgba(1, 2, 3, 0.12)`) |
| **Dark Contrast Islands** | `40px`–`56px` (`2.5rem`–`3.5rem`) | Full-width `#010203` showcase sections, footer islands, featured hackathon banners |
| **Nested Items** | `16px`–`20px` | Inner list rows, code blocks, avatar chips, ticket stubs |

---

## 4. Typography

- **Primary Display & Body Font:** `Urbanist` (`--font-urbanist`, loaded via `next/font/google` in `app/layout.tsx` with weights `300`–`900`).
- **Secondary Technical Font:** `Roboto Mono` (`--font-mono`, loaded via `next/font/google` in `app/layout.tsx`). Used strictly for dates, tags, statistics, rank numbers, code fragments, and event metadata.

### Type Scale & Tracking

| Level | Desktop Size | Weight | Tracking | Leading | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display** | `clamp(3.75rem, 9vw, 9rem)` | `800`–`900` | `-0.05em` to `-0.06em` | `0.88`–`0.95` | Hero headlines & chapter statements |
| **Section Display** | `clamp(2.5rem, 5vw, 4.5rem)` | `700`–`800` | `-0.04em` to `-0.05em` | `1.0`–`1.08` | Major section headings |
| **Bento Card Title** | `1.5rem`–`2rem` | `700` | `-0.03em` | `1.15`–`1.25` | Bento card titles, modal headers |
| **Body Copy** | `1rem`–`1.125rem` | `400`–`500` | `-0.01em` | `1.5`–`1.6` | Editorial copy, descriptions |
| **Technical Meta** | `0.75rem`–`0.875rem` | `500` | `0.04em`–`0.08em` | `1.2` | `Roboto Mono` dates, tags, stats, event metadata |

---

## 5. Motion & GSAP Choreography

Motion is powered by **GSAP + `ScrollTrigger`** synchronized with **Lenis** smooth scrolling (`lib/gsap.ts`, `components/providers/SmoothScrollProvider.tsx`):

- **Lenis + ScrollTrigger Sync:** `SmoothScrollProvider` drives Lenis via `gsap.ticker` so scroll-linked animations remain frame-accurate.
- **Pinned & Scrubbed Sections:** Key showcase blocks pin smoothly and scrub parallax, card transforms, and stage transitions.
- **Count-Up Metrics:** Numeric community stats animate from `0` to target values on scroll entry using `Roboto Mono` tabular figures.
- **Word-by-Word Reveals:** Display headlines reveal word-by-word with tight staggered easing (`--ease-mindmarket`: `cubic-bezier(.38, .005, .215, 1)`).
- **Scroll-Drawn Connection Line (`ScrollDrawnPath`):** A continuous thin GDG connection path (`components/home/ScrollDrawnPath.tsx`) draws down the page as the user scrolls, linking sections together.
- **Grid-Node Scroll Activation:** Intersection nodes along the structural grid illuminate with GDG 4-color accents as sections enter the viewport.
- **Skippable Intro Preloader (`MindMarketPreloader`):** Branded intro sequence (`components/ui/MindMarketPreloader.tsx`) with an immediate skip affordance.
- **Reduced Motion Accessibility:** All GSAP timelines, CSS transitions, and `.card-interactive` hover effects must respect `@media (prefers-reduced-motion: reduce)` and `gsap.matchMedia()`, disabling motion or snapping cleanly to final states when reduced motion is preferred.

---

## 6. Public Pages, Component Library & Architecture Separation

### Public Route Map (7 Core Public Surfaces)
1. `/` — Home (Hero, Live/Ongoing Programs, Innovation Tracks, Leaderboard Preview, Scroll-Drawn Connection Path, Dark Contrast Island Showcase, Footer)
2. `/about` — Chapter Mission, History & Campus Impact
3. `/programs` & `/programs/[slug]` — Master Event Directory, Active/Past Programs & Interactive Registration Workflow
4. `/team` & `/team/[username]` — Core Team, Execom & Individual Builder Profiles
5. `/gallery` — Event Photography & Campus Moments
6. `/leaderboard` — Seasonal & Monthly Competition Standings
7. `/contact` — Community Inquiries, Partnerships & Campus Location

### `@/components/ui` Component Library Rules
- **Admin & Core Dashboards (`/admin`, `/core`, `/execom`, `components/admin/`):** MUST use `@/components/ui` primitives (`Button`, `Input`, `Textarea`, `Table`, `Dialog`, `AlertDialog`, `DropdownMenu`, `Select`, `Switch`, `Checkbox`, `Badge`, `Tabs`, `Sheet`, `date-time-picker`) for **all** UI elements. Admin dark/light theme styles (`.admin-*`, `[data-admin-theme="dark"]`, `.bui-*`) remain strictly isolated from public pages.
- **Public Pages:** Creative bento layouts, custom SVG/GSAP artifacts, and dark contrast islands are encouraged, while standard interactive primitives (**buttons, dialogs/pop-ups, tables, and text inputs**) MUST still come from `@/components/ui`.
- **Missing Components:** Never create a new component in `@/components/ui` unilaterally—always ask the user first before adding a new primitive.

### 100% Google Stack Invariant
All persistent data, authentication, storage, and AI capabilities are strictly Google-native:
- **Authentication:** Google Identity / Firebase Authentication (`lib/firebase.ts`) with `@amaljyothi.ac.in` domain verification.
- **Database:** Google Cloud Firestore (Web SDK v12 on client, Firebase Admin SDK on server).
- **Storage:** Firebase Cloud Storage for event banners, avatars, certificates, and gallery media.
- **AI / LLMs:** Google Gemini API exclusively via `@google/genai` (`lib/gemini.ts`), protected by `lib/guardrails.ts`.
