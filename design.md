# GDG AJCE — Approved Design System & Architectural Standard

> **Authoritative Design System for Google Developer Groups on Campus — Amal Jyothi College of Engineering (AJCE).**
> **"Campus Sky"**: ink on white, soft grey surfaces, pill controls, tight General Sans titles, and one family of
> artwork (the four capsules of the GDG mark over hills in Google colours).

**Canvas:** White `#FFFFFF`  **Ink:** `#141414`  **Target:** Next.js 16 App Router, React 19, Tailwind CSS v4
**Source of truth for tokens:** `styles/site.css` (public layer) + `app/globals.css` (shadcn/admin tokens)

**Patterns adapted (no brand assets copied):** Mobbin (headline with swapping icon tiles, framed product browser),
Duna (landscape dissolving into white, large plain numbers), Aave (borderless soft cards, block artwork).

---

## 1. Design Tenets

1. **White space is the structure.** Sections sit on plain white, separated by air. Hairlines only inside grouped cells and rows.
2. **Soft geometry.** Pills for buttons and tags, then 12 / 16 / 24 / 32px radii for controls, media, cards and panels.
3. **One voice.** General Sans throughout. Titles are tight and medium weight; a muted second line may complete the thought.
4. **Colour lives in artwork, play, buttons and status.** Text stays ink and grey. Buttons are coloured keys (`keycap`): blue for the main action, yellow, green or red beside it, pale sky for quiet ones. Full Google colour also belongs to the sky headers and tiles, title full stops, footer letters, block tiles, the skate track, the journey cards, the numbers band and the next-stop strips. Status always has a text label.
5. **One artwork family.** The mascot (`Mascot`, `MascotHead`), block tiles (`components/site/blocks/`), `GdgCapsules` and `HillsBackdrop`. Do not add unrelated gradients, blobs or illustrations.

## 2. Colour Tokens (Tailwind names)

| Token | Value | Usage |
| :--- | :--- | :--- |
| `site-ink` | `#141414` | Titles, primary text |
| `site-body` | `#57575C` | Body copy |
| `site-muted` | `#6E6E75` | Kickers, captions, metadata, muted title line |
| `site-line` | `#DBE6F7` | Hairlines |
| `site-fill` | `#E6EFFD` | Stage panels, chips, skeletons |
| `site-wash` | `#F3F7FE` | Card surface |
| `play-blue` / `play-red` / `play-yellow` / `play-green`, each with `-edge` | see `styles/site.css` | Keycap buttons: face and lower edge |
| `sky-top` / `sky-middle` / `sky-glow` | see `styles/site.css` | The sky: home hero, `SkyHeader`, admin |
| `g-blue` / `g-red` / `g-yellow` / `g-green` | `#4285F4` / `#EA4335` / `#FBBC04` / `#34A853` | Artwork, status dots |
| `tag-yellow` / `tag-blue` / `tag-red` / `tag-green` / `tag-lilac` | `#FEEFC3` / `#D9E7FD` / `#FBDCD9` / `#D5EFDC` / `#E9DEFC` | Category and status tags, icon and portrait backgrounds |

## 3. Typography

| Role | Family | Spec |
| :--- | :--- | :--- |
| Display & titles | General Sans — `.site-title` | 500 weight (home hero 600), -0.035em; home hero 10vw → 92px |
| Body & UI | General Sans variable (Fontshare FFL, self-hosted in `public/fonts/general-sans`) — `font-sans` | 15–17px body, 13–15px UI |
| Kicker / metadata | General Sans 500, 14px, sentence case — `.site-kicker` | Section labels, dates, statuses |
| Technical | Roboto Mono — `font-mono` | Code, points, IDs only |

## 4. Shape, Surfaces & Components

- **Radii:** `rounded-site-control` 12, `rounded-site-media` 16, `rounded-site-card` 24, `rounded-site-panel` 32.
- **Surfaces:** `.site-card` (soft wash, lifts on hover when interactive), `.site-panel` (stage), `.site-cells` (grouped cells),
  `.site-rows` (hairline rows), `.site-rail` (horizontal snap rail).
- **Container:** `max-w-[1120px] px-4 sm:px-6` via `components/site/SiteSection.tsx`.
- **Layout (`components/site/`):** `PageHero` (tour pages: hills, clouds, mascot, centred title), `SkyHeader` (pages people work in, such as profile, certificates and verify: compact sky, copy left, mascot in the clouds right), `PageTitle` (title with a coloured full stop, set by `tone`), `SiteSection`, `CtaPanel`, `Reveal`, `ScrollStatement`.
- **Content:** `EventCard`, `EventArt`, `MemberCard`, `Portrait` (initials fallback for missing or dead photos), `AvatarStack`,
  `CountUp`, `TechMarquee`, `States` (`SiteEmpty`, `CardGridSkeleton`, `SiteError`).
- **Mascot (`components/site/mascot/`):** `Mascot` with `mood` (every mood is listed and playable at `/mascot`), `entrance`, `greeting`, `say`, `lines`. Reactions mean something: `oops` for errors, `sleep` for empty states, `search` for a lost page, `cheer` and `graduate` for success, `code`/`juggle`/`float` to act out a topic. `MascotHead` is the CSS-only face used by the opening and loading screens.
  - Build everything with `python rive/mascot/tools/build.py` (Rive CLI on PATH). It rigs `mascot-art.svg`, writes `scene.rml`, and generates `mascotArt.ts`, `mascotHeadArt.ts` and `mascotMotion.ts`; never edit those by hand. Motion is in `tools/poses_*.py`, props in `tools/props.py`. Preview: `rive rive/mascot`.
  - `rive/mascot/mascot-art.svg` is the named, layered drawing. Left and right are as seen on screen. Keep layer names: the rig finds parts by them. Every part must run under its neighbour (`FacePlate` under the bars, limbs under body, gloves and shoes) so movement never opens a gap.
- **One travelling mascot (`components/site/guide/`):** there is a single `GuideMascot` in the root layout. `guideContent.ts` lists the tour stops (mood, replies, invitation, strip colour, per-section remarks); a new page joins the tour there.
  - Sections place a `Perch` (mood, greeting, say, lines, `arriveBy`) instead of a mascot. `journeys.ts` picks how the guide gets there: it crouches, jumps along an arc and squashes as it lands (leap, or a somersault for long jumps), or comes in from off screen by balloon or rocket pencil. Between pages it waits alone on the stage and leaps onto the new page. It rests in a bottom corner where there is no perch (click it for the page list, or dismiss it) and steps off screen where the mascot already appears. The skate track has its own rider. The other exception is Your journey on the home page: each of its four cards keeps its own animated mascot.
- **Page changes:** `SiteTransitions` lets the old page duck away on an internal link; `PageStage` (home hero and every `PageHero`) then pops the new one up: hills `[data-hill]`, rules `[data-line]`, copy `[data-rise]`. Skipped for reduced motion and `#` links, which also move the guide without flights.
  - `NextStop` closes every tour page: the mascot stands in the clouds under a coloured sky. When clicked it leaves for the next page by rocket, balloon, somersault or in leaps; the way follows the order of the tour. No road.
  - The companion in the corner is 224px wide, 170px on tablets and 116px on phones.
- **Home hero (`HomeHero`, `SkyClouds`, `CloudBank`, `CloudGrip`):** a sky with clouds that drift, move away from the pointer and rain coloured blocks when tapped. The centred headline has one `IconTile` per line. A giant mascot peeks over the clouds below it, only down to its eyes, holding on to the edge; its eyes follow the pointer. On scroll it ducks, shoots up out of the clouds at normal size and somersaults to the next section; scrolling back, it dives in again (`cloudJump.ts`). No grid, and no icons floating outside the headline.
- **Statement (`HomeManifesto`, `StatementSticker`):** small ink-outlined drawings between the words of the scroll statement.
- **Sound (`lib/sound.ts`, `SoundToggle`):** small Web Audio sounds, no files. Silent until the first click or key press; the navbar button mutes them and the choice is remembered. To use recorded sounds instead, change the recipes in `SOUNDS`.
- **Opening screen (`SitePreloader`, `styles/play.css`):** four bars assemble into the mascot's face on a tile board, then the tiles flip away. CSS only, once per visit, skipped for reduced motion, the admin console and `?nopreload`. Route loading uses `MascotHead` with turning bars.
- **Block tiles (`components/site/blocks/`):** `BlockTile` plus `tiles.ts` (shapes, colour pairs, pictures). Used by the home playground and the numbers band. Boards are decorative (`aria-hidden`); anything they can do for keyboard users has a button.
- **Footer (`components/site/footer/`):** `FooterPlayground`, matter-js blocks made of real DOM. Stir, drag or tap. Link pills repeat links from the columns. `FooterLetters` spells GDG AJCE in letters drawn like the mascot's bars, each with a face: eyes follow the pointer, hover hops, tap flips. Shapes live in `letterShapes.ts`.
- **Micro-interactions:** `.site-nudge` (button arrows, built into the keycap variants), `.site-hop`, `.site-hop-group`. Short, hover only, off under reduced motion.
- **Artwork:** `GdgCapsules` (`lit` 0–4), `HillsBackdrop`, `IconTile`.
- **Home only (`components/home/site/`):** `HomeHero` (always first on the page) and the section components.
- **Data helpers (`lib/site/`):** `events.ts`, `team.ts`.
- **Primitives:** `Button` keycap variants `blue` / `yellow` / `green` / `red` / `frame` (pale sky) with sizes `square` / `square-lg` (pill-shaped; the size names are legacy);
  `Badge` variants `tag-yellow|blue|red|green|lilac|outline`.

## 5. Motion

- **Eases:** `ease-site-out` for entrances, `ease-site-swap` for tile swaps. **Durations:** `--site-duration-fast|base|slow` (160 / 320 / 800ms).
- **Entry:** `.site-rise` above the fold, `Reveal` below it. Animate `transform`, `opacity` and small `filter` blurs only.
- **Signature:** headline icon tiles swap through a blur; hover pauses them and a click advances one.
- **Self-running motion pauses** on pointer or focus. Everything is disabled under `prefers-reduced-motion`, with content fully visible.

---

## 6. Public Pages, Component Library & Architecture Separation

### Public Route Map (7 Core Public Surfaces)
1. `/` — Home (cloudy sky with an icon-tile headline and the peeking mascot, block playground, statement, skate track, featured event + event grid, Learn/Build/Share/Lead cards, stats, Execom preview, gallery contact sheet, join CTA, next stop)
2. `/about` — Chapter Mission, History & Campus Impact
3. `/programs` & `/programs/[slug]` — Master Event Directory, Active/Past Programs & Interactive Registration Workflow
4. `/team` & `/team/[username]` — Core Team, Execom & Individual Builder Profiles
5. `/gallery` — Event Photography & Campus Moments
6. `/leaderboard` — Seasonal & Monthly Competition Standings
7. `/contact` — Community Inquiries, Partnerships & Campus Location

### `@/components/ui` Component Library Rules
- **Admin look:** the sky behind white rounded panels (`.admin-canvas`, `.admin-panel`, `.admin-surface`), a greeting card with clouds and the mascot (`.admin-sky`), keycap primary buttons, blue selected rows. Dark mode is the same sky at night.
- **Admin & Core Dashboards (`/admin`, `/core`, `/execom`, `components/admin/`):** MUST use `@/components/ui` primitives (`Button`, `Input`, `Textarea`, `Table`, `Dialog`, `AlertDialog`, `DropdownMenu`, `Select`, `Switch`, `Checkbox`, `Badge`, `Tabs`, `Sheet`, `date-time-picker`) for **all** UI elements. Admin dark/light theme styles (`.admin-*`, `[data-admin-theme="dark"]`, `.bui-*`) remain strictly isolated from public pages.
- **Public Pages:** Editorial grid layouts built from `components/site/*` are encouraged, while standard interactive primitives (**buttons, dialogs/pop-ups, tables, and text inputs**) MUST still come from `@/components/ui`.
- **Missing Components:** Never create a new component in `@/components/ui` unilaterally—always ask the user first before adding a new primitive.

### 100% Google Stack Invariant
All persistent data, authentication, storage, and AI capabilities are strictly Google-native:
- **Authentication:** Google Identity / Firebase Authentication (`lib/firebase.ts`) with `@amaljyothi.ac.in` domain verification.
- **Database:** Google Cloud Firestore (Web SDK v12 on client, Firebase Admin SDK on server).
- **Storage:** Firebase Cloud Storage for event banners, avatars, certificates, and gallery media.
- **AI / LLMs:** Google Gemini API exclusively via `@google/genai` (`lib/gemini.ts`), protected by `lib/guardrails.ts`.
