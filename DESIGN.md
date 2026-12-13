---
name: Dashboard
description: Video production, approvals and results in one place, set as a show programme.
colors:
  paper: "#f6f7f4"
  surface: "#ffffff"
  ink: "#17201c"
  muted: "#5b6660"
  rule: "#dce0da"
  leader: "#b4bcb6"
  band: "#123b2f"
  band-ink: "#f6f7f4"
  band-muted: "#a9c2b6"
  band-rule: "#2a5446"
  band-track: "#1e5243"
  band-over: "#f08a74"
  call: "#f2b632"
  call-ink: "#17201c"
  alert: "#b8392a"
  ok: "#1f7a55"
typography:
  display:
    fontFamily: "Onest, ui-sans-serif, system-ui, sans-serif"
    fontSize: "44px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "\"tnum\" 1"
  headline:
    fontFamily: "Onest, ui-sans-serif, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
    fontFeature: "\"tnum\" 1"
  title:
    fontFamily: "Onest, ui-sans-serif, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.01em"
    fontFeature: "\"tnum\" 1"
  row-title:
    fontFamily: "Onest, ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1.5
    fontFeature: "\"tnum\" 1"
  body:
    fontFamily: "Onest, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "\"tnum\" 1"
  label:
    fontFamily: "Onest, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "\"tnum\" 1"
rounded:
  bar: "2px"
  chip: "6px"
  control: "8px"
  panel: "12px"
  pill: "9999px"
spacing:
  gutter: "20px"
  gutter-wide: "32px"
  row: "16px"
  column: "768px"
components:
  button-call:
    backgroundColor: "{colors.call}"
    textColor: "{colors.call-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "48px"
  button-primary:
    backgroundColor: "{colors.band}"
    textColor: "{colors.band-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "44px"
  button-quiet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "44px"
  button-quiet-hover:
    backgroundColor: "{colors.paper}"
  button-text:
    textColor: "{colors.muted}"
    padding: "0 4px"
    height: "44px"
  button-text-hover:
    textColor: "{colors.ink}"
  new-video-pill:
    backgroundColor: "{colors.call}"
    textColor: "{colors.call-ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "44px"
  call-chip:
    backgroundColor: "{colors.call}"
    textColor: "{colors.call-ink}"
    rounded: "{rounded.chip}"
    padding: "2px 8px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "48px"
  band:
    backgroundColor: "{colors.band}"
    textColor: "{colors.band-ink}"
    padding: "20px 20px 24px"
  run-row:
    textColor: "{colors.ink}"
    typography: "{typography.row-title}"
    padding: "16px 0"
---

# Design System: Dashboard

## Overview

**Creative North Star: "The Show Programme"**

Every screen reads like the printed programme handed out at a performance. A bottle-green cover band sits at the top of every screen, carrying the month's voice minutes and the few figures that matter. Below it, on cool off-white paper, each video is listed as a running order: its title on the left, a dotted leader running across, and its one next step set at the right edge the way a programme sets a running time. A producer and a client open it on a phone, with no login, and should know within one glance what is waiting for them.

The system is deliberately quiet so that one colour can shout. Marigold is held back for the single thing someone must do now: approve a voice, add a new video. Everything that is done goes muted and drops to a one-line row. Quantities are drawn to scale rather than summarised in tiles: the voice-minutes bar gives each video a segment sized by its real voice length. It refuses the grey-card SaaS dashboard with a grid of hero metric tiles.

**Key Characteristics:**
- Bottle-green programme cover band on every screen, full bleed, carrying the headline figures.
- Hairline-ruled running-order rows joined to their status by a dotted leader.
- Marigold only for "your turn"; brick for over-limit and errors; green check for done.
- One sans family (Onest) at every level, with tabular numerals everywhere.
- Flat: no shadows; depth comes from the band-to-paper split and hairline rules.
- Light and dark schemes follow the system preference; both keep the green band.

## Colors

A two-zone palette: deep bottle green above, cool paper below, with a single warm marigold reserved for action.

### Primary
- **Programme Green** (#123b2f; dark #0f3328): the cover band on every screen, the primary button, the voice player's play button, the upload progress fill. Also the browser theme colour.
- **Band Ink** (#f6f7f4): text and filled bar segments on the band.
- **Band Sage** (#a9c2b6; dark #93b3a5): secondary text on the band (period label, "of 100 min", stat labels, back link), and the dashed outline of in-progress bar segments.
- **Band Rule** (#2a5446) and **Band Track** (#1e5243): the hairline under the band's figures, and the unfilled remainder of bars on the band.

### Secondary
- **Marigold Call** (#f2b632, same in dark) on **Call Ink** (#17201c): the one action that is someone's to do now (the call button, the "New video" pill, the call chip in a row, the review segment in a step bar). Also the text selection colour and the focus ring.

### Tertiary
- **Brick Alert** (#b8392a; dark #e8705c): error messages, the destructive delete button's outline and hover fill, failed playback.
- **Over Coral** (#f08a74): voice-minute segments and the "over the plan" figure past the monthly limit. Brick lightened so it holds contrast on the green band.
- **Done Green** (#1f7a55; dark #5cc08f): the done check, "Approved", "Google Drive connected".

### Neutral
- **Cool Paper** (#f6f7f4; dark #0e1513): page ground below the band. Cool and grey-green, never cream.
- **Surface White** (#ffffff; dark #151e1a): inputs, quiet buttons, notices, the script panel, the voice player.
- **Green-Black Ink** (#17201c; dark #e6ece8): all body text and row titles.
- **Muted** (#5b6660; dark #97a69e): sub-lines, section headings, steps that are done, placeholder text.
- **Hairline** (#dce0da; dark #24302b): row rules, input and panel borders, the upload progress track.
- **Leader Grey** (#b4bcb6; dark #3a4842): the dotted leader only.

### Named Rules
**The One Marigold Rule.** Marigold marks the single thing someone must do now, and nothing else. If two marigold things show on one screen, one of them is not a "now".

**The Green Cover Rule.** Every screen opens with the bottle-green band, full bleed. The `html` background is split green over paper, so overscroll at the top stays green.

## Typography

**Display / Body / Label Font:** Onest (fallback ui-sans-serif, system-ui, sans-serif), loaded through next/font. One family carries every level, so hierarchy comes from size and weight (400, 500, 600) alone. Tabular numerals (`"tnum" 1`) are set on `body`, so every figure lines up.

### Hierarchy
- **Display** (600, 44px, line-height 1, -0.03em): the voice-minutes figure on the home band. Once per screen at most.
- **Headline** (600, 28px, 1.25, -0.02em, balanced): the video title on the video page band.
- **Title** (600, 20px, 1.4, -0.01em): the "Dashboard" wordmark in the band, and the three stat figures under the band's hairline.
- **Row Title** (600, 17px): running-order titles and step names. They truncate on one line, never wrap.
- **Body** (400, 15px, 1.5): right-edge statuses, buttons, notices, script text (with relaxed 1.625 line-height). Inputs use 16px so iOS does not zoom.
- **Label** (400, 13px): sub-lines under rows, stat labels, the period line, the footer. As a section heading ("In progress", "Published") it is 600 weight in muted colour, in sentence case.

**The Nothing Twice Rule.** A figure is labelled once. In the published list on wider screens the numbers move into columns with their headers, and the sub-line drops them.

## Layout

A single centred column (max 768px) with 20px side gutters, widening to 32px from 640px (the `sm` breakpoint). The band's inner content uses the same column, so band text lines up with the rows below. Spacing follows a 4px base. Rows are 16px top and bottom. Sections sit 24 to 32px apart, and the footer 48px below the last list. Every tappable target is at least 44px tall, and the call button is 48px.

From 640px the published list swaps its right-edge "views" for four right-aligned tabular columns (5.5rem each: views, likes, comments, links). Rows gain a soft hover tint and pull 12px into the gutter. Below 640px, forms stack their input over the button. Above it they sit in one row.

## Elevation & Depth

Flat. There are no shadows anywhere in the build. Depth comes from two things: the band-to-paper split, and the step from paper to the white surface for anything you type into or act on. Rules are 1px hairlines, and the dotted leader is 2px dotted.

**The Flat Programme Rule.** Nothing on the page casts a shadow. If an element needs to stand apart, it gets a hairline border on surface white.

## Shapes

Small, quiet corners. Bar segments are 2px. The call chip is 6px. Buttons, inputs, notices and the script panel are 8px. The voice player is 12px. Full pills are used only for the "New video" pill, the round play button and the upload progress bar. Rows have no box at all: they are held by a bottom hairline. On the band, segmented bars use 3px gaps between rounded segments. Icons are Lucide SVG line icons at 14 to 20px, with stroke 2 to 2.5.

## Components

### Running-order row (signature)
A programme line. The title is set in Row Title and truncates. A flexible dotted leader (min 1.5rem, 2px dotted Leader Grey, sitting 0.4em above the baseline) runs to a right-edge status in Body. A 13px muted sub-line sits below. The row holds a 1px Hairline bottom rule. On hover the title underlines, and on wider screens the row tints with surface at 60%. The right edge holds plain muted text for a waiting step, a Call Chip when the next step needs review, or a views figure for published videos.

### Step row (video page)
The same anatomy as a `<details>` disclosure: a 13px step number in a 20px gutter, the step name, a leader, and the right-edge action. Only the next step opens by default. Its action is set at 600 weight in ink, and its body indents 28px and rises into place. Done steps are muted and carry a Done Green check.

### Voice-minutes bar (signature)
A 10px-tall bar on the band, drawn to scale against 100 minutes. Each published video is a Band Ink segment, each in-progress video is a 1.5px dashed Band Sage outline, and the unfilled remainder is Band Track. Past the limit the scale stretches, a 2px Band Ink tick marks 100 minutes, and the overflow segments turn Over Coral. The video page uses the same grammar as a 7-segment step bar: done is Band Ink, review is Marigold, to-do is Band Track.

### Band
The full-bleed Programme Green header: 20px top padding (28px wide), 24px bottom. Its top line holds the "Dashboard" title or a Band Sage back link, and the Marigold "New video" pill on the right. Below that sit the screen's figures, and a Band Rule hairline over a three-column stat grid.

### Buttons
One vocabulary, set in `ui.ts`. All are 8px radius, 600 weight, 15px, with a 150ms transition, scale to 0.98 when pressed, and drop to 50% opacity when disabled.
- **Call** (Marigold, 48px tall, 20px padding): the one "yes", full width on phones and auto width from 640px.
- **Primary** (Programme Green, 44px): ordinary committing actions. Hover drops to 90% opacity.
- **Quiet** (surface, Hairline border, 44px): secondary actions. Hover fills with paper.
- **Text** (muted, 14px, 500): Undo and similar. Hover turns ink and underlines.
- **Destructive** (Brick outline and text): hover fills with Brick and the text turns paper.

### Call Chip
Marigold fill, Call Ink 600 text, 6px radius, 2px by 8px padding. It sits only at a row's right edge to mark "your turn".

### Inputs
Surface fill, Hairline border, 8px radius, 48px tall, 14px horizontal padding, 16px text, muted placeholder. On focus the border turns ink and no ring is added. The textarea matches, with 12px vertical padding and relaxed leading. Errors appear below as 14px Brick text.

### Notice
A status line with a rise animation, 8px radius, 16px by 12px padding, 15px text. The default is a Hairline border on surface. The alert version uses a Brick border and Brick text.

### Voice player
A surface panel with a Hairline border and 12px radius. A 48px round Programme Green play button sits beside a tabular clock.

## Do's and Don'ts

### Do:
- **Do** open every screen with the Programme Green band (#123b2f), full bleed, with its figures in Band Ink and Band Sage.
- **Do** list things as running-order rows: title, dotted leader (2px dotted #b4bcb6), right-edge status, 1px Hairline rule.
- **Do** draw quantities to scale (segment widths from real durations) instead of putting them in metric tiles.
- **Do** keep tabular numerals on: every figure inherits `"tnum" 1` from `body`.
- **Do** keep tap targets at 44px minimum and the call button at 48px.
- **Do** use the 2px Marigold focus outline with a 2px offset for keyboard focus everywhere.
- **Do** animate only with `rise` (180ms, cubic-bezier(0.16, 1, 0.3, 1), 4px), and only when reduced motion is not requested.

### Don't:
- **Don't** use Marigold (#f2b632) for anything that is not the single action due now: not decoration, links or headings.
- **Don't** build grey-card dashboards with a grid of hero metric tiles.
- **Don't** add box shadows. The system is flat.
- **Don't** use cream or warm paper. The ground is cool #f6f7f4.
- **Don't** add a second typeface, and don't use uppercase, letter-spaced labels or eyebrow lines above headings.
- **Don't** label a figure twice: when columns carry a number, the sub-line drops it.
