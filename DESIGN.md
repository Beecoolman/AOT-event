---
name: A WONDERFUL JOURNEY DRIVEN by Suvarnabhumi Airport
description: AOT Suvarnabhumi 20th-anniversary campaign — celebratory, premium, trustworthy airport participation surface.
colors:
  apron-navy: "#102552"
  sky-signal: "#7fcdff"
  anniversary-gold: "#bc9c6a"
  terminal-mist: "#eff7ff"
  ink: "#102552"
  muted-ink: "#102552AD"
  line: "#1025522E"
  error-toast: "#8d2f21"
typography:
  display:
    fontFamily: "Kanit, PingFang SC, Microsoft YaHei, Tahoma, Arial, sans-serif"
    fontSize: "clamp(58px, 6.3vw, 104px)"
    fontWeight: 700
    lineHeight: 0.88
    letterSpacing: "-0.06em"
  headline:
    fontFamily: "Kanit, PingFang SC, Microsoft YaHei, Tahoma, Arial, sans-serif"
    fontSize: "clamp(36px, 4.6vw, 68px)"
    fontWeight: 600
    lineHeight: 1.16
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Kanit, PingFang SC, Microsoft YaHei, Tahoma, Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "normal"
  body:
    fontFamily: "Kanit, PingFang SC, Microsoft YaHei, Tahoma, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: "normal"
  body-en:
    fontFamily: "Kanit, PingFang SC, Microsoft YaHei, Tahoma, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.75
    letterSpacing: "normal"
  label:
    fontFamily: "Kanit, PingFang SC, Microsoft YaHei, Tahoma, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.17em"
rounded:
  sm: "8px"
  md: "9px"
  lg: "16px"
  xl: "22px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "22px"
  lg: "34px"
  xl: "54px"
  section-y: "100px"
  section-x: "clamp(24px, 6vw, 96px)"
components:
  button-primary:
    backgroundColor: "{colors.anniversary-gold}"
    textColor: "{colors.apron-navy}"
    rounded: "{rounded.sm}"
    padding: "0 22px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.anniversary-gold}"
    textColor: "{colors.apron-navy}"
  button-ghost:
    backgroundColor: "#eff7ff0D"
    textColor: "{colors.terminal-mist}"
    rounded: "{rounded.sm}"
    padding: "0 22px"
    height: "48px"
  button-navy:
    backgroundColor: "{colors.apron-navy}"
    textColor: "{colors.terminal-mist}"
    rounded: "{rounded.sm}"
    padding: "0 22px"
    height: "48px"
  input-field:
    backgroundColor: "{colors.terminal-mist}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 15px"
    height: "52px"
  form-card:
    backgroundColor: "{colors.terminal-mist}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "clamp(26px, 4vw, 54px)"
  language-pill:
    backgroundColor: "transparent"
    textColor: "{colors.terminal-mist}"
    rounded: "{rounded.pill}"
    padding: "8px 13px"
---

# Design System: A WONDERFUL JOURNEY DRIVEN by Suvarnabhumi Airport

## 1. Overview

**Creative North Star: "The Terminal Celebration"**

This is a public airport-campaign surface for AOT Suvarnabhumi’s 20th anniversary. The visual system should feel like walking into a lit terminal pavilion: institutional navy walls, cool mist-white concourses, a sky-signal accent for wayfinding, and anniversary gold reserved for actions that matter. Design *is* the product here—hero imagery, campaign lockup, and prize band carry brand before any form appears.

Density is generous on marketing sections (hero, how-to, rules) and tighter on participation zones (register, claim, status). Rhythm alternates navy-drenched bands with mist-white rest so the journey reads as a sequence of rooms, not a single scroll of cards.

The system explicitly rejects generic SaaS landings, flash-sale coupon aesthetics, purple-indigo gradients, heavy neon glassmorphism, and admin UIs dressed as consumer marketing.

**Key Characteristics:**
- Full-bleed hero with brand lockup first; forms never compete in the first viewport
- Committed navy + full palette (sky signal, anniversary gold) used with clear roles
- One typeface: Kanit (loopless Thai + Latin) everywhere; Chinese falls back to the device font
- Hybrid elevation: flat tonal sections by default; shadows only on interactive surfaces
- Confident, tactile CTAs (gold fill, slight lift on hover)

## 2. Colors

A cool institutional palette: deep apron navy as the brand field, terminal mist as the light field, sky as wayfinding, gold as the rare action voice.

### Primary
- **Deep Apron Navy** (`#102552` / `--navy`, `--ink`): Registration and status bands, primary text
- **Night Navy** (`#01103a` / `--navy-deep`): Header, hero shade, prize band, rules masthead, footer. Sampled from the darkest part of `hero-earth.webp`; white and light-blue logos sit only on this or darker artwork on light surfaces. This is the institutional voice—use it as large fields, not thin decoration.

### Secondary
- **Sky Signal** (`#7fcdff` / `--sky`, `--sky-soft`): Eyebrows, kickers, focus rings, link accents, step markers, borders that need “wayfinding” energy. On navy, it reads as terminal LED clarity.

### Tertiary
- **Anniversary Gold** (`#bc9c6a` / `--gold`, `--gold-light`): Primary CTAs, prize emphasis, selected accordion chrome, grand-prize headlines. Keep rare—gold is the celebration, not the wallpaper.

### Neutral
- **Terminal Mist** (`#eff7ff` / `--off-white`, `--soft`, `--white`): Page background and light surfaces. Cool-tinted white aligned to navy/sky—not cream or warm paper.
- **Muted Ink** (`rgba(16,37,82,.68)` / `--muted`): Supporting body and hints on light backgrounds.
- **Line** (`rgba(16,37,82,.18)` / `--line`): Dividers and input borders on mist.
- **Error Toast** (`#8d2f21`): Fixed error feedback only—never as brand accent.

### Named Rules
**The Gold Rarity Rule.** Anniversary gold appears on CTAs, prize callouts, and selected states—never as a large background wash.

**The Cool Mist Rule.** Light backgrounds stay in the cool navy/sky family (`#eff7ff`). Warm cream, sand, or parchment body backgrounds are forbidden.

## 3. Typography

**Font:** Kanit for display, body and labels in Thai and English. It has no Chinese glyphs, so Chinese uses PingFang SC / Microsoft YaHei / Noto Sans SC from the device.

### Hierarchy
- **Display** (700, `clamp(58px, 6.3vw, 104px)`, line-height 0.88, letter-spacing -0.06em): Reserved for a hero campaign title. The hero currently shows the name through the logo image.
- **Headline** (600, `clamp(36px, 4.6vw, 68px)`, line-height 1.16, letter-spacing -0.035em): Section titles (how, register, claim, rules).
- **Title** (600, ~20–28px): Step headings, accordion titles, contact headings.
- **Body** (400, 17px, line-height 1.75): Intro copy and section support; keep ~65–75ch where layout allows (`max-width` ~650–790px on key blocks).
- **Label** (800, 12–13px, letter-spacing 0.12–0.17em, uppercase): Eyebrows, section kickers, prize-band labels, accordion indexes. One deliberate kicker system—not a new eyebrow inventing itself on every block.

### Named Rules
**The One Typeface Rule.** Every language uses the same Kanit stack; hierarchy comes from size and weight, not a second family.

**The Display Restraint Rule.** Display scale is hero-only. Section headlines use the headline clamp—never promote every H2 to display size.

## 4. Elevation

Hybrid: most of the page is flat tonal layering (navy band ↔ mist band ↔ bordered step grid). Shadows appear as structural lift for interactive or overlay surfaces—forms, prize chrome, error toasts—not as decoration on every box.

### Shadow Vocabulary
- **CTA glow** (`box-shadow: 0 12px 30px rgba(188,156,106,.24)`): Primary gold button (`.button-coral`).
- **Form lift** (`box-shadow: 0 28px 70px rgba(0,0,0,.26)`): Registration form card on navy.
- **Rules panel** (`box-shadow: 0 22px 54px rgba(16,37,82,.15)`): Rule highlight strip.
- **Error float** (`box-shadow: 0 18px 50px rgba(0,0,0,.3)`): Fixed error toast.
- **Header glass** (`backdrop-filter: blur(12px)` on near-opaque navy): Sticky header and prize band only—not a general glassmorphism system.

### Named Rules
**The Flat-By-Default Rule.** Surfaces are flat at rest. Shadows respond to interaction affordance (form, CTA, toast)—never pair a 1px border with a wide soft shadow on the same decorative card.

## 5. Components

Character line for the set: **confident and tactile**—gold fills, 8px corners, hover lift of 2px, sky focus rings.

### Buttons
- **Shape:** Gently squared (8px radius); min-height 48px (38px for compact header CTA); padding `0 22px`; weight 800.
- **Primary (gold / coral / amber):** Anniversary gold fill, apron navy text; coral variant adds gold glow shadow.
- **Hover / Focus:** `translateY(-2px)` on hover; focus-visible = 3px sky outline, 3px offset. Disabled: opacity 0.65, no lift.
- **Ghost:** Transparent mist wash + mist border on navy fields (hero secondary).
- **Navy:** Navy fill, mist text—for actions on light claim/status contexts.

### Chips
- **Event chip:** Navy glass panel, sky border, gold date emphasis; divider before venue text—not a soft pill cluster.
- **Language pill:** Full pill radius, mist border, transparent fill.
- **Electric / prize tag:** Pill with sky border for prize-band badge (desktop).

### Cards / Containers
- **Form card:** Large radius (22px), mist fill, deep lift shadow on navy—interaction container, not a content card grid.
- **Claim form:** 16px radius, mist fill, 1px line border—no wide shadow.
- **Step grid:** Shared outer border; cells divided by line—no individual floating cards.
- **Internal padding:** Form ~26–54px; claim ~34px; steps ~30px.

### Inputs / Fields
- **Style:** Mist fill, line border, 9px radius, min-height 52px, padding `0 15px`, weight 500.
- **Focus:** Border and outline shift to sky signal.
- **Labels:** 14px, weight 800; hints in muted ink at 13px.
- **Success:** Soft sky wash panel, sky border, large tracked Participant ID.

### Navigation
- **Sticky header:** 74px (64px mobile), near-opaque navy, sky hairline bottom, light blur.
- **Brand lockup:** AOT wordmark + divider + campaign mark—never text-only brand in the header.
- **Links:** Mist at ~76% opacity; hover to full mist. Rules link uses sky + gold underline.
- **Mobile:** Primary nav hides below 1050px; brand + language + compact actions remain.

### Signature: Hero + Prize Band
Full-bleed campaign photography, dual navy gradients for legibility, brand logo before display title, then tagline / intro / event chip / CTA pair. Prize band docks to the hero bottom as a navy glass strip with sky→gold accent bar and grand-prize typography—part of the first composition, not a separate marketing module.

## 6. Do's and Don'ts

### Do:
- **Do** lead every public viewport with AOT / campaign lockup before forms or secondary marketing.
- **Do** keep gold on CTAs and prize moments (The Gold Rarity Rule).
- **Do** alternate navy-drenched and mist sections so participation zones feel like distinct rooms.
- **Do** use sky for focus, kickers, and wayfinding accents—not as a large wash.
- **Do** use the single Kanit stack for every language and honor `prefers-reduced-motion`.
- **Do** use cards only as interaction containers (forms); prefer bordered grids for steps and status metrics.

### Don't:
- **Don't** ship generic SaaS landing patterns—stat strips, identical icon-card grids, purple-to-indigo gradients.
- **Don't** use cheap flash-sale / coupon-site promotion aesthetics.
- **Don't** apply heavy dark-neon or decorative glassmorphism outside the sticky header / prize band.
- **Don't** dress admin/tool screens as consumer campaign marketing.
- **Don't** use warm cream, sand, or parchment as the body background (The Cool Mist Rule).
- **Don't** invent a new uppercase eyebrow on every section—kickers are a single campaign system.
- **Don't** pair decorative 1px borders with wide soft drop shadows on the same non-interactive card.
