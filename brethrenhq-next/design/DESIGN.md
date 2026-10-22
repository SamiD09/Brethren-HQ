# BrethrenHQ Design System & Visual Guidelines (DESIGN.md)

## 1. Design Philosophy: The Workshop & Members' Club

BrethrenHQ is a private workshop, archive, and ledger for a trusted circle of software craftsmen and product designers. It is **not** a startup SaaS, a crypto platform, or an AI wrapper. 

The visual voice is **editorial, tactile, understated, and durable** — recalling high-grade printed monographs, architectural specimen books, and well-kept laboratory notebooks.

### Core Principles
1. **Physicality over Ephemera:** Flat paper surfaces, 1px crisp hairline dividers, and natural pigment tones replace blurred glassmorphism, floating gradients, and neon halos.
2. **Typography as Structure:** Characterful serif titles (`Newsreader`), clear humanist body prose (`Instrument Sans`), and precise metadata labels (`JetBrains Mono`) establish hierarchy without visual gimmickry.
3. **Content as Hero:** Real code repos, UI design prototypes, and honest member ledgers carry the visual weight. We use no decorative illustrations, rocket emojis, or stock icons.
4. **Restraint with Ember:** Our accent color is an earthy terracotta Ember, applied strictly where intention matters: primary actions, active tabs, and focus outlines. The majority of the canvas remains quiet paper, ink, and hairline rules.
5. **Functional Motion:** Micro-transitions are capped at 150-200ms easing for state feedback. Zero scroll parallax, floating orbs, or looping decorative animations. Full respect for `prefers-reduced-motion`.

---

## 2. Color Palette & Semantic Tokens

All colors are declared as CSS custom properties with semantic mappings for both Light and Dark modes. Every text/background pairing strictly meets or exceeds **WCAG AA contrast (4.5:1 for body text, 3:1 for large headings/UI boundaries)**.

### Light Theme
- `--color-paper`: `#F5F1E8` (Warm newsprint canvas)
- `--color-surface`: `#FBF9F3` (Elevated card & input surface)
- `--color-surface-hover`: `#EDE7D9` (Interactive item highlight)
- `--color-ink`: `#1C1A16` (Deep carbon typography)
- `--color-muted`: `#6B655A` (Secondary guidance & body descriptions)
- `--color-line`: `#DDD6C6` (Crisp 1px hairline structural borders)
- `--color-ember`: `#B8431F` (Terracotta primary accent)
- `--color-ember-hover`: `#9C3717` (Active/hover state for buttons & links)
- `--color-ember-subtle`: `#F5EBE6` (Soft accent tint for active badges)
- `--color-moss`: `#2F4A3A` (Deep forest workshop accent)
- `--color-moss-subtle`: `#EBF1ED` (Subtle tint for verified status)
- `--color-danger`: `#A62B2B` (Brick red distinct from ember)
- `--color-focus-ring`: `#B8431F` (Accessible 2px focus ring with offset)

### Dark Theme
- `--color-paper`: `#141310` (Dark room charcoal canvas)
- `--color-surface`: `#1C1A16` (Dark surface cards & inputs)
- `--color-surface-hover`: `#26231E` (Interactive item highlight)
- `--color-ink`: `#EDE8DC` (Warm bone typography)
- `--color-muted`: `#9A9384` (Secondary guidance & descriptions)
- `--color-line`: `#2E2B25` (Subtle dark hairline divider)
- `--color-ember`: `#E0663C` (Luminous warm terracotta accent)
- `--color-ember-hover`: `#EC7A53` (Active/hover state)
- `--color-ember-subtle`: `#2A1B16` (Subtle accent tint)
- `--color-moss`: `#7FA68C` (Lighter sage/moss for dark mode contrast)
- `--color-moss-subtle`: `#1A251F` (Subtle tint for dark status)
- `--color-danger`: `#E55656` (Crisp warning red)
- `--color-focus-ring`: `#E0663C`

---

## 3. Typography Stack

### 3.1 Font Families
- **Display & Headings:** `Newsreader` (Google Font serif, 400, 500, 600, 700 italic/normal)
  - Purpose: Page headings, section titles, editorial quotes. Sentence-case only.
- **Body & UI:** `Instrument Sans` (Humanist sans-serif, 400, 500, 600)
  - Purpose: Nav links, prose, form labels, input values, button text.
- **Metadata & Technical Data:** `JetBrains Mono` (Monospace, 400, 500)
  - Purpose: Tech tags, commit hashes, dates, file sizes, counts, mono eyebrows.

### 3.2 Type Scale & Line Length
| Role | Font Family | Size / Line Height | Tracking | Weight |
| :--- | :--- | :--- | :--- | :--- |
| **Display Hero** | Newsreader | 40px - 56px / 1.1 | -0.02em | 500 |
| **Section H1** | Newsreader | 30px - 36px / 1.2 | -0.015em | 600 |
| **Card H2** | Newsreader | 22px - 26px / 1.25 | normal | 600 |
| **Subhead H3** | Instrument Sans | 17px - 19px / 1.4 | normal | 600 |
| **Body Large** | Instrument Sans | 17px / 1.6 | normal | 400 |
| **Body Default** | Instrument Sans | 15px / 1.55 | normal | 400 |
| **UI & Labels** | Instrument Sans | 14px / 1.4 | normal | 500 |
| **Metadata Mono**| JetBrains Mono | 12px / 1.4 | +0.02em | 400-500 |
| **Mono Eyebrow** | JetBrains Mono | 11px / 1.2 | +0.08em | 500 (uppercase) |

*Rule:* Body prose is capped at `60ch - 72ch` to preserve optical reading cadence.

---

## 4. Spacing, Borders & Surfaces

- **Border Radius:**
  - Buttons & Inputs: `4px` (`rounded-sm`)
  - Cards, Modals & Panels: `6px` (`rounded`)
  - Status Badges & Pills: `4px` (`rounded-sm`)
  - *Never use fully-rounded pills or `rounded-3xl` for buttons.*
- **Borders:**
  - Strict `1px solid var(--color-line)`.
  - Zero thick decorative strokes or dashed borders except for empty-state dropzones.
- **Shadows:**
  - Virtually shadowless.
  - Dropdown menus and modals use a very subtle, high-spread shadow: `0 8px 24px -4px rgba(28, 26, 22, 0.08)` in light mode, `0 8px 24px -4px rgba(0, 0, 0, 0.5)` in dark mode.
  - Cards have **no shadow** — edge definition comes purely from the 1px hairline border.

---

## 5. Component Construction Rules

### 5.1 Buttons
- **Primary:** Ember background (`#B8431F`), paper text (`#FBF9F3`), 4px radius, 14px sans medium, subtle hover darkening (`#9C3717`).
- **Secondary / Outline:** Surface background, 1px line border, ink text, subtle surface-hover on hover.
- **Ghost:** Transparent background, muted text, ink text on hover.
- **Destructive:** Danger color border/text or solid danger background in danger zone.

### 5.2 Inputs & Form Controls
- Height: 38px.
- Background: `var(--color-surface)`.
- Border: `1px solid var(--color-line)`.
- Focus state: `outline: 2px solid var(--color-focus-ring); outline-offset: 1px; border-color: transparent;`.
- Label: 13px sans medium in ink, placed directly above the input without redundant helper text.

### 5.3 Badges & Tags
- Mono font `12px`.
- Padding: `2px 8px`.
- Style: Hairline border with subtle surface tint.
- Tech tags in project cards are rendered in mono to signal technical precision.

### 5.4 Avatars
- Real image via `next/image` if URL is available.
- Fallback: deterministic initials on solid pigment color from our approved set:
  - Ember (`#B8431F`)
  - Moss (`#2F4A3A`)
  - Ink (`#1C1A16`)
  - Stone (`#6B655A`)
- No gradient or randomized rainbow avatars.

---

## 6. Layout Archetypes

1. **Landing Page (`/`):**
   - Asymmetric two-column or left-aligned workshop manifesto.
   - Live query of 4-6 recent public projects.
   - Clean, purposeful sign-in callout.
2. **Directory of Brothers (`/brothers`):**
   - Ledger/table structure with columns: Name & Monogram, Role, Core Skills (mono tags), Location, and Direct Portfolio / GitHub link.
   - Not a repeating grid of identical cards.
3. **Projects Showcase (`/projects`):**
   - Asymmetric grid with 16:10 thumbnail headers, title in serif, caption in body sans, and source / type / tech stack in mono metadata.

---

## 7. The Do's and Don'ts

| Do | Don't |
| :--- | :--- |
| Use 1px hairline borders (`var(--color-line)`) to define structure | Don't use heavy shadows, drop shadows, or glow effects |
| Use Newsreader serif for titles in sentence case | Don't use ALL-CAPS or Title Case on every headline |
| Use JetBrains Mono for dates, tags, and technical metrics | Don't use monospace for long prose or UI buttons |
| Use Ember sparingly for primary actions and focus | Don't use purple, violet, indigo, or neon gradients |
| Provide honest empty states ("No projects yet. Add your first one.") | Don't use fake counters, animated stat counters, or testimonials |
| Use icons strictly for actions (external link, copy, edit, delete) | Don't use decorative icons in colored circles or emoji in UI |
| Ensure visible focus rings for full keyboard navigation | Don't hide `:focus-visible` or rely only on mouse hover |
