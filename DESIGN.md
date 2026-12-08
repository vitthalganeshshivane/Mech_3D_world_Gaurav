---
version: alpha
name: iZoro-design-analysis
description: A warm-ivory heritage editorial interface for the iZoro shadow-lamp storefront (izoro.in). The system anchors on a cream canvas carrying a faint repeating lotus-sprig pattern, framed by art-nouveau golden corner flourishes, with high-contrast serif display headlines in deep maroon-brown and rust-terracotta pill CTAs. Brand voltage comes from the ivory + maroon + rust pairing — deliberately Indian-heritage and craft-warm where D2C decor stores use pure white and black. Type voice runs a high-contrast editorial serif (Playfair-style) for h1/h2 in sentence case, and a clean neutral sans for body and commerce UI. The signature motif is the jharokha arch — product photography cropped into mughal-arch frames with golden corner brackets.

colors:
  primary: "#b03a24"
  primary-active: "#8f2c1a"
  primary-hover: "#c44a30"
  primary-disabled: "#e0c5bd"
  on-primary: "#fffaf2"
  ink: "#4a2119"
  body: "#6b5a4a"
  body-strong: "#3d241c"
  muted: "#8a7a68"
  muted-soft: "#a89880"
  hairline: "#e4d9c3"
  hairline-soft: "#ece3d0"
  canvas: "#faf5ea"
  surface-soft: "#f3ecdb"
  surface-card: "#fffdf7"
  surface-cream-strong: "#eee4cd"
  surface-dark: "#2b1a14"
  surface-dark-elevated: "#3d271e"
  surface-dark-soft: "#332018"
  on-dark: "#f7efdd"
  on-dark-soft: "#b8a68e"
  accent-gold: "#b08d3e"
  accent-gold-soft: "#d9c08a"
  accent-amber: "#e8a55a"
  success: "#3f7d4e"
  sale: "#b03a24"
  warning: "#c98a12"
  error: "#b3261e"

typography:
  display-xl:
    fontFamily: "Playfair Display, Cormorant Garamond, serif"
    fontSize: 68px
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: -0.5px
  display-lg:
    fontFamily: "Playfair Display, Cormorant Garamond, serif"
    fontSize: 44px
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: -0.3px
  display-md:
    fontFamily: "Playfair Display, Cormorant Garamond, serif"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: -0.2px
  display-sm:
    fontFamily: "Playfair Display, Cormorant Garamond, serif"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: 0
  wordmark:
    fontFamily: "Playfair Display, serif"
    fontSize: 22px
    fontWeight: 600
    fontStyle: italic
    lineHeight: 1
    letterSpacing: 0
  title-lg:
    fontFamily: "Inter, Helvetica Neue, sans-serif"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0
  title-md:
    fontFamily: "Inter, Helvetica Neue, sans-serif"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0
  title-sm:
    fontFamily: "Inter, Helvetica Neue, sans-serif"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 0
  body-md:
    fontFamily: "Inter, Helvetica Neue, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: 0
  body-sm:
    fontFamily: "Inter, Helvetica Neue, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0
  caption:
    fontFamily: "Inter, Helvetica Neue, sans-serif"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0
  caption-uppercase:
    fontFamily: "Inter, Helvetica Neue, sans-serif"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: 2px
  price:
    fontFamily: "Inter, Helvetica Neue, sans-serif"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0
  price-compare:
    fontFamily: "Inter, Helvetica Neue, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: 0
  button:
    fontFamily: "Inter, Helvetica Neue, sans-serif"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: 0.2px
  nav-link:
    fontFamily: "Inter, Helvetica Neue, sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: 0.3px

rounded:
  xs: 4px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  xxl: 24px
  pill: 9999px
  arch: "9999px 9999px 12px 12px"
  full: 9999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  section: 80px

components:
  top-nav:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    typography: "{typography.nav-link}"
    height: 72px
    borderBottom: "1px {colors.hairline} solid"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: 16px 32px
    height: 52px
  button-primary-active:
    backgroundColor: "{colors.primary-active}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.pill}"
  button-secondary:
    backgroundColor: transparent
    textColor: "{colors.body-strong}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: 16px 32px
    border: "1.5px {colors.primary} solid"
  hero-section:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.ink}"
    pattern: "repeating lotus-sprig + dot motif, ~8% opacity, {colors.accent-gold-soft}"
    cornerOrnament: "art-nouveau botanical flourish, {colors.accent-gold}, 4 corners"
    padding: 96px 24px 80px
  hero-heading:
    textColor: "{colors.ink}"
    typography: "{typography.display-xl}"
    align: center
  hero-sub:
    textColor: "{colors.body}"
    typography: "{typography.body-md}"
    maxWidth: 520px
    align: center
  hero-arch-image:
    shape: "{rounded.arch}"
    frame: "1.5px {colors.accent-gold-soft} border + inner golden corner brackets"
    size: 300px
  section-heading:
    textColor: "{colors.ink}"
    typography: "{typography.display-lg}"
    align: center
  section-band-soft:
    backgroundColor: "{colors.surface-soft}"
  product-card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.body-strong}"
    rounded: "{rounded.lg}"
    padding: 16px
  product-card-image:
    rounded: "{rounded.md}"
    aspectRatio: "1:1"
  product-card-title:
    typography: "{typography.title-sm}"
    textColor: "{colors.body-strong}"
    lines: 2
  price-sale:
    typography: "{typography.price}"
    textColor: "{colors.body-strong}"
  price-compare:
    typography: "{typography.price-compare}"
    textColor: "{colors.muted}"
    decoration: line-through
  sale-badge:
    backgroundColor: "{colors.sale}"
    textColor: "{colors.on-primary}"
    typography: "{typography.caption}"
    rounded: "{rounded.pill}"
    padding: 4px 10px
  feature-band:
    backgroundColor: "{colors.canvas}"
    pattern: "{colors.accent-gold-soft} @ 8%"
  feature-item:
    icon: "line-icon, {colors.primary}, 28px"
    title: "{typography.title-md}"
    body: "{typography.body-sm} in {colors.body}"
  collection-tile:
    backgroundColor: "{colors.surface-card}"
    rounded: "{rounded.xl}"
    overlay: "bottom gradient {colors.surface-dark}cc → transparent"
    title: "{typography.title-lg} in {colors.on-dark}"
  craft-band:
    backgroundColor: "{colors.surface-cream-strong}"
    textColor: "{colors.ink}"
  cta-band:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.on-dark}"
    rounded: "{rounded.xxl}"
    padding: 64px
  button-on-dark:
    backgroundColor: "{colors.on-dark}"
    textColor: "{colors.surface-dark}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: 16px 32px
  footer:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.on-dark-soft}"
    typography: "{typography.body-sm}"
    padding: 64px 24px 32px
---

## Overview

izoro.in is the warmest, most heritage-coded storefront in the Indian home-decor D2C category. The base atmosphere is an **ivory cream canvas** (`{colors.canvas}` — #faf5ea) carrying a faint **repeating lotus-sprig pattern** — staggered rows of outlined botanical sprigs and dots at ~8% opacity in soft gold (`{colors.accent-gold-soft}`). Framing the stage are **art-nouveau corner flourishes**: botanical leaf-and-vine ornaments in muted gold sitting at the four corners of the hero section, like an illustrated manuscript border.

Brand voltage comes from the **ivory + maroon + rust trinity** — headline ink is a deep maroon-brown (`{colors.ink}` — #4a2119, the color of dried mehndi and old temple wood), and the primary CTA is a rust-terracotta (`{colors.primary}` — #b03a24) pill. The palette deliberately refuses the black/white minimalism of generic D2C; every surface feels sun-warmed.

The system has three surface modes:

1. **Ivory canvas** (`{colors.canvas}`) — default floor, patterned
2. **Soft cream band** (`{colors.surface-soft}` / `{colors.surface-cream-strong}`) — section alternation ("Lamps for every bhakt", craft band)
3. **Deep umber dark** (`{colors.surface-dark}` — #2b1a14) — CTA bands and footer, a warm near-black that keeps the palette in the same family as the maroon ink

The signature composition is the **jharokha arch**: hero and product photography cropped into mughal-arch shapes (`{rounded.arch}` — full-round top, squared bottom) and held inside golden corner brackets. The arch is the brand's shape-vocabulary — it appears on the hero's flanking lamp photos and echoes through collection tiles.

**Key Characteristics:**

- Ivory cream canvas (`{colors.canvas}` — #faf5ea) with a subtle repeating lotus-sprig pattern — the antithesis of flat white.
- Maroon-brown serif headlines (`{colors.ink}` — #4a2119) in sentence case — Playfair-style high contrast, warm not black.
- Rust-terracotta pill CTAs (`{colors.primary}` — #b03a24), solid and outline variants.
- Golden art-nouveau corner flourishes framing the hero — decorative, symmetrical, manuscript-like.
- Arch-cropped (`{rounded.arch}`) product photography with golden corner brackets.
- Generous centered single-column hero; content max-width ~1200px.
- Sale-commerce scaffolding: strikethrough compare-at pricing, "Save X%" pill badges in rust.
- The wordmark "iZoro" — italic high-contrast serif in maroon, lowercase i, playful Zorro nod.

## Colors

### Brand & Accent

- **Rust / Primary** (`{colors.primary}` — #b03a24): The signature CTA red — terracotta-rust like aged temple paint. Used on every primary button, sale badge, and inline accent. The warmest possible "buy" color: devotional without being festival-loud.
- **Rust Active** (`{colors.primary-active}` — #8f2c1a): Pressed state — a deeper oxide.
- **Rust Hover** (`{colors.primary-hover}` — #c44a30): Slight lift on pointer-over.
- **Rust Disabled** (`{colors.primary-disabled}` — #e0c5bd): Desaturated blush for unavailable states.
- **Accent Gold** (`{colors.accent-gold}` — #b08d3e): The ornamental metal — corner flourishes, arch brackets, sprig pattern strokes.
- **Accent Gold Soft** (`{colors.accent-gold-soft}` — #d9c08a): The pattern and frame tone at low stakes.
- **Accent Amber** (`{colors.accent-amber}` — #e8a55a): Lamp-glow warm highlights in imagery and badges.

### Surface

- **Canvas** (`{colors.canvas}` — #faf5ea): The page floor — warm ivory with the lotus-sprig pattern.
- **Surface Soft** (`{colors.surface-soft}` — #f3ecdb): One-step-deeper cream for alternating bands (product grid section).
- **Surface Card** (`{colors.surface-card}` — #fffdf7): Product cards — barely lighter than canvas, keeping the paper feel.
- **Surface Cream Strong** (`{colors.surface-cream-strong}` — #eee4cd): The craft/"Printed in-house" band.
- **Surface Dark** (`{colors.surface-dark}` — #2b1a14): CTA band and footer — deep roasted umber, not black.
- **Surface Dark Elevated** (`{colors.surface-dark-elevated}` — #3d271e): Cards inside dark bands.
- **Hairline** (`{colors.hairline}` — #e4d9c3): 1px borders on nav, cards, inputs.
- **Hairline Soft** (`{colors.hairline-soft}` — #ece3d0): Dividers inside sections.

### Text

- **Ink** (`{colors.ink}` — #4a2119): All serif headlines and emphasized text. Maroon-brown — the single most distinctive tonal choice.
- **Body Strong** (`{colors.body-strong}` — #3d241c): Product titles, prices.
- **Body** (`{colors.body}` — #6b5a4a): Running text — warm taupe-brown.
- **Muted** (`{colors.muted}` — #8a7a68): Compare-at prices, secondary lines.
- **Muted Soft** (`{colors.muted-soft}` — #a89880): Captions, fine print.
- **On Primary** (`{colors.on-primary}` — #fffaf2): Cream-white on rust buttons — never pure white.
- **On Dark** (`{colors.on-dark}` — #f7efdd): Text on umber bands.
- **On Dark Soft** (`{colors.on-dark-soft}` — #b8a68e): Footer links, secondary text on dark.

### Semantic & Commerce

- **Sale** (`{colors.sale}` — #b03a24): The "Save 50%" badge — deliberately the same as primary so urgency and action share a color.
- **Success** (`{colors.success}` — #3f7d4e): Checkout/in-stock greens, used minimally.
- **Warning / Error**: Standard warm-warning tones, rare on this storefront.

## Typography

### Font Family

The system runs **Playfair Display** (or Cormorant Garamond substitute) as the high-contrast editorial serif for headlines and the wordmark, and **Inter / Helvetica Neue** for body, navigation, prices, and all commerce chrome. Fallbacks: `Playfair Display, "Times New Roman", serif` and `Inter, -apple-system, "Segoe UI", sans-serif`.

The split is editorial-commerce:

- Playfair serif (weight 500, sentence case) → h1, h2, wordmark, section heads
- Inter sans (400–600) → everything functional: nav, body, prices, buttons, badges

### Hierarchy

| Token                            | Size | Weight | Line Height | Letter Spacing | Use                                                                  |
| -------------------------------- | ---- | ------ | ----------- | -------------- | -------------------------------------------------------------------- |
| `{typography.display-xl}`        | 68px | 500    | 1.08        | -0.5px         | Homepage h1 "Light that casts a story." — Playfair, maroon, centered |
| `{typography.display-lg}`        | 44px | 500    | 1.15        | -0.3px         | Section heads ("Lamps for every bhakt")                              |
| `{typography.display-md}`        | 32px | 500    | 1.2         | -0.2px         | Band headlines ("Switch it on. Watch the wall come alive.")          |
| `{typography.display-sm}`        | 24px | 500    | 1.25        | 0              | Sub-heads, collection names on tiles                                 |
| `{typography.wordmark}`          | 22px | 600    | 1.0         | 0              | "iZoro" — italic Playfair in nav                                     |
| `{typography.title-lg}`          | 22px | 600    | 1.3         | 0              | Craft band title                                                     |
| `{typography.title-md}`          | 18px | 600    | 1.4         | 0              | Feature item titles                                                  |
| `{typography.title-sm}`          | 16px | 600    | 1.4         | 0              | Product card titles                                                  |
| `{typography.body-md}`           | 16px | 400    | 1.65        | 0              | Hero sub, running text                                               |
| `{typography.body-sm}`           | 14px | 400    | 1.6         | 0              | Feature bodies, card meta                                            |
| `{typography.caption}`           | 13px | 500    | 1.4         | 0              | Badges, captions                                                     |
| `{typography.caption-uppercase}` | 12px | 600    | 1.4         | 2px            | Eyebrow labels, "SALE" tags                                          |
| `{typography.price}`             | 16px | 600    | 1.3         | 0              | Sale price                                                           |
| `{typography.price-compare}`     | 14px | 400    | 1.3         | 0              | Struck-through regular price                                         |
| `{typography.button}`            | 15px | 600    | 1.0         | 0.2px          | CTA labels                                                           |
| `{typography.nav-link}`          | 14px | 500    | 1.4         | 0.3px          | Menu items                                                           |

### Principles

Headlines are **sentence case with slightly negative tracking** — the opposite of Monkhood's inscribed uppercase. Playfair's high contrast (thick-thin stroke swing) does the ceremonial work; casing stays conversational ("Light that casts a story."). Body at 1.65 line-height reads like a product storybook, not a spec sheet.

### Note on Font Substitutes

Playfair Display and Inter are both open-source (Google Fonts) — no licensing gap. Cormorant Garamond is a lighter, more delicate substitute if Playfair reads too heavy.

## Layout

### Spacing System

- **Base unit:** 4px. Tokens: xxs 4 · xs 8 · sm 12 · md 16 · lg 24 · xl 32 · xxl 48 · section 80.
- **Section rhythm:** 80px vertical — slightly tighter than SaaS-standard 96, keeping the storefront brisk.
- **Nav height:** 72px with a 1px hairline bottom border.
- **Hero:** 96px top padding; centered text column ~520px with arch images absolutely flanked left/right.
- **Product grid:** 4-up at desktop, 2-up tablet, 1–2-up mobile.

### Grid & Container

- **Max content width:** ~1200px centered.
- **Hero:** asymmetric 3-part composition — left arch image, center text column, right arch image. On mobile: text first, arches stack below (or hide one).
- **Product cards:** uniform 1:1 image aspect, title (2-line clamp), price row.
- **Collections ("Pick your world"):** large tiles, 2-up desktop, 1-up mobile, image with bottom-anchored title.

### Whitespace Philosophy

The ivory canvas + pattern + generous padding create a **bazaar-museum** feeling: craft objects presented with museum spacing on market-platform economics. The pattern fills emptiness without noise; the corner flourishes replace the need for hero photography scale.

## Elevation & Depth

| Level         | Treatment                        | Use                        |
| ------------- | -------------------------------- | -------------------------- |
| Flat ivory    | No shadow, pattern only          | Hero, bands                |
| Hairline card | 1px `{colors.hairline}` border   | Product cards, inputs, nav |
| Soft shadow   | `0 4px 16px rgba(43,26,20,0.08)` | Product card hover only    |
| Dark band     | `{colors.surface-dark}` fill     | CTA band, footer           |

Elevation philosophy: **border-first, shadow-rare**. Depth comes from cream-band alternation and the dark umber bands. Shadows appear only as hover lift on product cards.

### Decorative Depth

- Corner flourishes: four art-nouveau botanical ornaments (top-left, top-right, bottom-left, bottom-right) in `{colors.accent-gold}`, ~90px arms, framing the hero like a manuscript.
- Arch brackets: small golden L-shaped corner pieces inset at each corner of the arch images — a picture-frame-within-a-picture device.
- The lotus-sprig pattern: outlined sprigs ~28px, staggered every ~110px, with 2px dot accents.

## Shapes

### Border Radius Scale

| Token            | Value                   | Use                                     |
| ---------------- | ----------------------- | --------------------------------------- |
| `{rounded.xs}`   | 4px                     | Micro chips                             |
| `{rounded.sm}`   | 6px                     | Badges inset                            |
| `{rounded.md}`   | 8px                     | Product images, inputs                  |
| `{rounded.lg}`   | 12px                    | Product cards                           |
| `{rounded.xl}`   | 16px                    | Collection tiles                        |
| `{rounded.xxl}`  | 24px                    | CTA band                                |
| `{rounded.pill}` | 9999px                  | All buttons, sale badges                |
| `{rounded.arch}` | 9999px 9999px 12px 12px | THE signature: jharokha arch image mask |

### Photography & Imagery

- Product photos: warm-lit lamp silhouettes against amber/blue walls — the glow is the hero, shot in dark rooms so the golden projection reads.
- Arch crop applied to editorial/hero imagery; product grid uses standard rounded squares (commerce legibility beats motif repetition at small size).
- No lifestyle stock; every image is the product doing its one trick — casting the shadow.

## Components

### Top Navigation

**`top-nav`** — 72px, `{colors.canvas}`, 1px `{colors.hairline}` bottom border. Left: "iZoro" wordmark (italic Playfair 600, `{colors.ink}`, 22px). Center-left menu: Home · Catalog · About Us · Contact Us · Collection in `{typography.nav-link}`. Right cluster: search, account, cart icons (~20px, ink, 40px hit areas).

### Buttons

**`button-primary`** — Rust pill. `{colors.primary}` fill, `{colors.on-primary}` text, Inter 600 15px, padding 16×32, height 52px, full pill radius. Labels: "Shop shadow lamps", "Explore the collection", "Shop gifts".

**`button-secondary`** — Outline pill. Transparent, 1.5px `{colors.primary}` border, `{colors.body-strong}` text. Used for the lower-commitment twin CTA ("Find a gift").

**`button-on-dark`** — Cream pill on umber bands (inverted for the CTA band/footer CTAs).

### Hero

**`hero-section`** — Patterned ivory, corner flourishes, three-part composition. Heading `{typography.display-xl}` in `{colors.ink}` — the maroon-on-ivory contrast IS the brand. Sub `{typography.body-md}` `{colors.body}`, max 520px, centered. Button row: primary + secondary pills side by side, centered, 16px gap. Flanking **`hero-arch-image`** (~300px wide, ~360px tall): warm lamp photography arch-cropped with golden corner brackets.

### Product Grid ("Lamps for every bhakt")

**`product-card`** — `{colors.surface-card}`, radius 12, hairline border, 16px padding, 4-up grid. Composition: 1:1 image (`{rounded.md}`) → optional **`sale-badge`** (rust pill, "-55%" or "Save 55%") overlaid top-left → title `{typography.title-sm}` 2-line clamp → price row: **`price-sale`** (Inter 600) + **`price-compare`** (struck, muted). "View all" text-link top-right of the section head.

### Feature Band ("Switch it on. Watch the wall come alive.")

**`feature-band`** — Patterned ivory; `{typography.display-md}` headline; 3-up **`feature-item`** grid: 28px rust line-icon, `{typography.title-md}` title, `{typography.body-sm}` body. Copy pillars: precision printing, warm LED glow, made-for-your-space gifting.

### Collections ("Pick your world")

**`collection-tile`** — Large `{rounded.xl}` card, full-bleed imagery with bottom gradient scrim (`{colors.surface-dark}cc → transparent`), title in `{typography.display-sm}` cream. Categories: Indian Heritage & Spiritual · Anime & Gaming · Harry Potter & Fantasy · Bowls & Home Decor. One line of positioning above: "Devotion, fandom, or a bit of everyday magic."

### Craft Band ("Printed in-house, one layer at a time.")

**`craft-band`** — `{colors.surface-cream-strong}` solid band (no pattern), centered `{typography.title-lg}` + body, single primary pill CTA "Explore the collection".

### CTA Band ("A gift that keeps glowing…")

**`cta-band`** — `{colors.surface-dark}` umber, `{rounded.xxl}`, 64px padding, centered `{typography.display-md}` in `{colors.on-dark}` + **`button-on-dark`** "Shop gifts". Festival-anchored gifting copy (Diwali, Navratri, housewarmings).

### Footer

**`footer`** — `{colors.surface-dark}`, `{colors.on-dark-soft}` text, 4-column link grid (Shop / Company / Support / Legal), wordmark in `{colors.on-dark}`, hairline-top border, fine print bottom.

### Tags / Badges

**`sale-badge`** — rust pill, cream text, "-38%" to "-57%" — always present on this store; compare-at anchoring is a core merchandising tactic (e.g., Hanuman Mini: ₹499 vs ₹1,099).

## Do's and Don'ts

### Do

- Anchor every page on the patterned ivory canvas — the sprig motif and corner flourishes are the brand's stage.
- Set headlines in maroon Playfair sentence case; let high contrast do the ceremonial work.
- Use arch crops for hero/editorial imagery with golden corner brackets.
- Pair every primary rust pill with an outline twin where a soft CTA exists.
- Keep commerce chrome (prices, badges, buttons) in Inter — function never wears the serif.
- Alternate cream bands to pace the page; end on the umber CTA band + footer.

### Don't

- Don't use pure black or pure white anywhere — the palette lives between maroon and ivory.
- Don't uppercase the serif headlines or letter-space them wide — that voice belongs to a different brand.
- Don't remove the sale anchoring — strikethrough + Save badge is the store's conversion engine.
- Don't square the arch imagery in hero/editorial slots — the jharokha is the signature.
- Don't introduce cool tones (blue/gray/green accents) outside product photography.
- Don't use drop shadows as default elevation — hairlines and band contrast first.

## Responsive Behavior

### Breakpoints

| Name    | Width       | Key Changes                                                                                                                                          |
| ------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mobile  | &lt; 768px  | Hamburger nav; hero h1 68→36px; arches stack below text (or hide right arch); product grid 2-up; collection tiles 1-up; corner flourishes shrink 50% |
| Tablet  | 768–1024px  | Product grid 3-up; arches shrink to ~220px; nav items compress                                                                                       |
| Desktop | 1024–1440px | Full composition; 4-up grid                                                                                                                          |
| Wide    | &gt; 1440px | Max-width 1200px holds; pattern extends                                                                                                              |

### Touch Targets

- All buttons 52px height (≥44px WCAG).
- Nav icons 40×40px; cart has count badge.

### Collapsing Strategy

- Hero three-part → single column: text, then arches side-by-side (2-up) below.
- Feature items 3-up → 1-up stacked.
- CTA band padding 64 → 32px; headline scales down two steps.

### Image Behavior

- Product images lazy-load with a cream placeholder matching `{colors.surface-soft}`.
- Arch crops keep top-center focal point safe at all breakpoints.

## Iteration Guide

1. Focus on ONE component at a time; reference its YAML key (`{component.product-card}`, `{component.hero-arch-image}`).
2. Variants (`-active`, `-hover`, `-disabled`) are separate entries.
3. Use `{token.refs}` everywhere — never inline hex.
4. Never document hover beyond what the system encodes.
5. Headlines stay maroon Playfair sentence case; commerce chrome stays Inter. The split is unbreakable.
6. Ivory + maroon + rust + soft gold is the quaternity. No fourth accent.
7. When in doubt about emphasis: bigger Playfair before bolder weight.

## Known Gaps

- Screenshot capture succeeded only for the desktop hero viewport; the product grid, feature band, collections, craft band, CTA band, and footer are reconstructed from the page's full text content + the observed design system. Their specs are high-confidence inferences, not pixel-verified — hex values are eyeballed from the hero render, expect ±5% variance.
- Tablet and mobile viewport screenshots failed to render on the capture services; responsive behavior is inferred from content structure and standard Shopify-theme behavior.
- The exact typeface confirmation (Playfair vs. Cormorant vs. theme default) needs a font-face inspection of the site's CSS when tool access allows.
- Cart/checkout, product detail pages, and the "Collection" page are separate surfaces not captured here — this document covers the homepage marketing system only.
- The lotus-sprig pattern and corner flourishes are image/SVG assets, not formalized tokens; treat them as brand background assets at ~8% opacity.
