---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/v"]
---

# Surface brief: Dashboard (whole app: home + video page)

Scope: the whole web app (home list, video page with steps, new-video form). Mode: Operate. Audience: producer (owner) and the client, mostly on phones, no login. Job: see where every video stands, do the one next step, approve with one tap, watch voice minutes against 100/month, read published metrics. Constraints: PRODUCT.md. Picked sketch: .impeccable/mocks/decision/assigned.html (390x844).

## Direction contract

THESIS: The dashboard is a show programme: every video is listed as a running order with its one next step set at the right edge like a running time. It refuses the grey-card SaaS dashboard with a hero metric tile grid.

OWN-WORLD: Programme-cover bottle green (#123B2F) owns the header band on every screen; cool off-white paper (#F6F7F4, not cream) below; near-black green ink (#17201C). Marigold (#F2B632) is reserved for the single thing someone must do now ("Approve voice"), brick red (#C8402F) for over-limit and errors. Rows are hairline-ruled with dot leaders joining a title to its status. One sans (Onest) for everything, tabular numerals. Radius small (6–10px), no shadows except sheets.

STORY: Open the link → see minutes used this month, videos live, views → see each video's next step at the right edge → tap a video → the next step is open and lit, done steps are quiet one-line rows → do it (upload, paste, or approve with one big button) → after publishing, paste links and see views update.

FIRST VIEWPORT: Mobile: green header with "Dashboard" left and marigold "+ New video" pill right; "Voice minutes · Dec 13 – Jan 12", 44px figure "37.5 of 100 min", a running-time bar split into one segment per video sized by real voice length (in-progress dashed), "62.5 left"; then three tabular stats on a hairline. Below: "In progress" running order, then "Published". Desktop: same header band full width, content in a centred 720px column, published list gains metric columns.

FORM: Show programme running order, ordered-list position 6, seed:ba6584bf47d8ec13. Signature move: the running order with dot leaders to the right-aligned next step / view count, and the voice-minutes bar drawn to scale per video. Raises: extent drawn to scale (acetate manual); only the next step lit (transit); nothing labelled twice (catalog sleeve); strict tabular numbers (data field).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

Open decisions: none.
