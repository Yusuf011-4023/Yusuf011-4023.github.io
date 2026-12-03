# Portfolio redesign: brief

Agreed with Yusuf on 2026-12-02 in an interview. Product facts and the evidence bank live in [PRODUCT.md](PRODUCT.md); this file holds the design brief. The visual tokens (palette, type, spacing) are added at the end once a direction is approved.

Status: **brief approved; visual direction "Cutaway" with scroll motion approved by Yusuf on 2026-12-02; built on branch `redesign-2026` (§16).** The approved mockup is `.impeccable/mocks/directions/cutaway/` (index.html, tile.html, style.css); the build must match it. Tokens are in §14, motion in §15.

## 1. Intent

The current site (dark drawing sheets, every public repo drafted as a machined part from its GitHub stats) is well engineered but sells the website, not the candidate. It hides his real results, gives coursework the same weight as his flagship, and has no CV or email. A critique scored it 19/32 (snapshot in `.impeccable/critique/`).

The redesign exists to get placement recruiters to act: open GitHub or LinkedIn, email him, or download his CV.

- **10-second test:** who he is, what he builds, and the number that proves it (2,200 emails → 13 applications), on a phone, without scrolling.
- **60-second test:** both flagship projects, how he works, how to contact him and get the CV.

## 2. Goals, non-goals, anti-goals

**Goals**
- Lead with proof: real numbers from his notes, never GitHub vanity stats.
- Two flagship projects presented as real products, each with its own case-study page.
- One crafted signature people remember, tied to his work.
- Lighthouse 95+ in all four categories; faster first paint than today (LCP 2.06 s on throttled mobile).

**Non-goals**
- A blog, CMS, analytics, contact form, or any build tooling.
- Showing every public repo prominently.

**Anti-goals (would be a failure even if it works)**
- Looks like the standard developer portfolio (dark navy, sticky name column, skill pills: reference site 4's layout).
- Bare to the point of saying nothing (reference sites 1 and 2: GOV.UK, Patrick Collison).
- The signature is about CSS skill rather than his work.
- Any invented fact, testimonial, stat or skill.
- Framing that makes the work look "AI did it" rather than "he directed and checked it".

## 3. Feeling and references

Interview answers, in his words where quoted.

- Base: **calm and credible**, meaning *straightforward*, not plain. Reference: Linear (linear.app), "straight forward": one strong statement, then the real thing shown big.
- Plus elements of **confident and modern**: projects shown as products with real screenshots and headline results.
- Plus **one distinctive signature**. References he loved: Stripe Press (press.stripe.com), one crafted object carrying the brand; Rauno Freiberg (rauno.me), playful timeline, one bold colour block.
- Small responsive details are welcome. Reference: Brittany Chiang's cursor-following spotlight on the dark background. Desktop with a fine pointer only; absent under reduced motion; never blocks reading.
- Disliked: GOV.UK and Patrick Collison (too bare).

## 4. Signature

**Technical drawings that measure real results** (kept from the old concept, re-aimed). Dimension lines, callouts and title-block details annotate his actual outcomes, for example a dimension line reading "2,200 emails → 13 applications" or "+25% vs +65% buy-and-hold". The drawing is the proof, not decoration. GitHub stats (days active, KB, stars) are no longer drawn.

## 5. Voice

A confident headline, then the facts. Plain English. No drawing-sheet jargon as labels ("Material", "No. 00", "Revised").

Hero headline (approved): **"I build software, then I try to prove it wrong."** It comes from his own lesson: "my job is deciding what would prove it wrong."

## 6. Site map

| Page | Path | Purpose |
|---|---|---|
| Home | `/` | 10- and 60-second scan |
| Placement Tracker case study | `/placement-tracker/` | Depth for interested readers; linkable |
| Trading bot case study | `/trading-bot/` | Same |
| Web CV | `/cv/Yusuf-Aslam-CV.pdf` | Download |
| Not found | `/404.html` | GitHub Pages 404 |

## 7. Homepage, top to bottom

1. **Header:** name; links Work · How I work · CV · Contact; light/dark toggle.
2. **Hero:** headline; one line of facts: "Second-year Computer Science, Aston University · seeking a 2027/28 placement" and the proof number **2,200 emails → 13 applications**; buttons Email me, LinkedIn, Download CV; the signature drawing.
3. **01 Placement Tracker** (flagship, leads): real screenshot from the repo; drawing measuring 2,200 emails → 13 applications; 40+ test classes; stack Java 21, Spring Boot, SQLite; links Read the case study, View code on GitHub.
4. **02 Trading bot** (flagship): drawing measuring +25% vs +65% buy-and-hold; 948 tests; runs daily on a paper account; Python; an image slot for a dashboard screenshot with sensitive details blurred (see §8); links Read the case study, "Code available on request" (switches to a GitHub link once a cleaned-up repo is public).
5. **How I direct an AI agent** (for AI-tools roles): a five-step flow, Session starts → Hook loads my notes → Skill proposes a change → My yes (outlined in the accent) → Change made (transcript saved by a hook). Framed as how he directs and checks an agent. Links to "How the set-up works" (on-site description) and to a public repo or gist once he publishes one.
6. **How I work:** plan → decide → build → try to prove it wrong (from the Instil CV profile: written plan agreed before code, checks the agent's output rather than trusting it, says plainly when something doesn't work).
6b. **Leading people** (own section, added 2026-12-02 at his request): Aston Snow Club President. The 2027 tour as a schedule line (info pack comparing coach, flights, train and driving; £150 deposit; balance due 22 Jan 2027; tour 3–10 Apr 2027 with an external tour operator); 12 members caught up (SnowDome session 26 Nov 2026, minibus, approved driver, passenger and emergency list; it ran, all 12 got their session); safety and paperwork (operator's insurance, data protection and risk documents; event plans and risk assessments); race team (mixed team of five, King's dual-slalom race at Stoke, Nov 2026); running the club (funds, sponsorships, partnerships, members' questions). Also: Junior Coach, Sutton Soccer Coaching, since Sept 2021.
7. **Other code on GitHub:** compact list loaded live from the GitHub API (coursework and future repos), forks and the site's own repo hidden.
8. **Contact close:** Email me (mailto, his Gmail), LinkedIn, Download CV. A real close, not an apology.
9. Footer.

## 8. Case-study pages

Each flagship page covers, from his notes only: the problem; his decisions (and why); what broke on real data; the numbers; what he'd do differently; stack; links. Both say the project was built with Claude Code and what his role was.

**Trading bot page specifics** (owner's decisions, 2026-12-02):
- States the +25% vs +65% result plainly, and that sentiment stays off.
- Includes the budget (£200 = $260) and the risk rules (PRODUCT.md).
- Includes dashboard screenshots taken from the local read-only dashboard, with every sensitive detail blurred (account identifiers, balances or positions that identify the real account, anything else personal). **Before publishing, an independent agent checks each image for anything left unblurred.**
- "What he'd do differently" (owner confirmed, 2026-12-02):
  1. Test on real historical prices, not split-adjusted ones: affordability was tested on adjusted prices, which flatter the $260 results by an amount not yet measured.
  2. Fix the rules before looking at the test years: the index-trend rule was chosen after seeing 2021–2025, so those years were not a clean test of it.
  3. Use the stock list as it was at the time: the 50 large caps are today's winners (survivorship bias), which flatters the large-cap results.
  - Kept, not changed: an untouched holdout (the latest 18 months) from day one.

## 9. Contact and CV

- Email button: `mailto:` his Gmail (public on the site, accepted spam trade-off).
- LinkedIn link.
- Web CV: PDF from the Instil CV version with the **phone number removed**; keeps Gmail and LinkedIn. Shown to Yusuf before it goes live.

## 10. Theme

Follows the visitor's system setting (`prefers-color-scheme`) with a toggle that remembers the choice. Every text/background pair passes WCAG AA in both themes.

## 11. Approaches considered (how it is built)

| Approach | Trade-off | Decision |
|---|---|---|
| **A. Plain HTML/CSS/JS, no build step** | Header and footer copied into 3–4 pages; easiest to edit; fastest | **Chosen** |
| B. Jekyll on GitHub Pages | Shared includes, but local preview needs Ruby on Windows and Liquid syntax | Not now; possible for future projects |
| C. Astro or Eleventy + GitHub Actions | Components and image optimisation, but npm, build and deploy workflow; overkill for 4 pages | Not now; possible for future projects |

Within A: self-host the fonts (removes the ~0.5 s Google Fonts render block and lets the CSP drop Google); one shared stylesheet; one small script for theme toggle, GitHub list and spotlight; the old ScrollCraft engine is dropped unless the chosen direction needs scroll-driven motion.

## 12. Kept, cut, constraints

**Kept from the current site:** live GitHub loading with 15-minute cache and stale-cache fallback (now for the "other code" list only); strict CSP; HTML escaping; reduced-motion support.

**Cut:** GitHub-stat drawings; jargon labels; Index menu; dark grid-paper background; drafting-lettering hero; a full-screen sheet per public repo; "That's everything so far".

**Must-haves:** semantic HTML; keyboard and screen-reader accessible; visible focus; 44px touch targets; reduced motion; fast on a phone; meta and Open Graph tags with a social preview image; works with the GitHub API down or rate-limited; no secrets; strict CSP; README "how to edit" kept current.

**Process:** work on branch `redesign-2026` cut from `origin/main` (the local `main` is behind GitHub). Nothing pushed or merged without Yusuf's go-ahead.

## 13. Left to the builder and designer

- Visual direction: palette, type, layout, how the drawings are rendered. Two or three directions will be mocked up for Yusuf to choose from (style tiles, desktop and mobile).
- Exact copy beyond the approved headline, written only from PRODUCT.md facts and shown for review.
- Which Placement Tracker screenshot to use (light or dark, matched to theme).

## 14. Visual tokens (approved direction: Cutaway)

Three directions were mocked up (Cutaway, Datasheet, Night drafting; all kept in `.impeccable/mocks/directions/`). Yusuf chose **Cutaway**: the look of an engineering-magazine cutaway drawing.

**Colour.** Complementary scheme: signal red against cool steel blue, on a cool paper-white ground. 60-30-10: ground 60%, ink text and steel linework 30%, red 10% (dimensions, primary button, links, the 13 records). Contrast computed by `.impeccable/mocks/directions/contrast.py`; every text pair passes WCAG AA in both themes; accent against ground stays ≥4.6:1 under simulated protanopia, deuteranopia and tritanopia.

| Token | Light | Dark | Role | Key ratios (light / dark) |
|---|---|---|---|---|
| `--ground` | `#F5F6F7` | `#121417` | Page | |
| `--surface` | `#FFFFFF` | `#1B1F24` | Boxes, cards, screenshot frame | |
| `--ink` | `#16191D` | `#ECEEF0` | Text, linework | 16.30 / 15.86 on ground |
| `--ink-2` | `#4D5864` | `#A7B0BA` | Secondary text | 6.70 / 8.40 on ground |
| `--line` | `#5B7186` | `#8FA6BC` | Secondary linework | 4.68 / 7.34 (graphics, 3:1) |
| `--hair` | `#D5DAE0` | `#2C333B` | Dividers (decorative) | |
| `--accent` | `#C0281F` | `#FF6A5C` | Dimensions, primary button, links | 5.44 / 6.56 on ground |
| `--on-accent` | `#FFFFFF` | `#121417` | Text on the accent | 5.89 / 6.56 |

**Type.** Two typefaces, self-hosted WOFF2 (latin subset, variable):
- **Schibsted Grotesk** for everything readable (headings 800/700, body 400, buttons 600).
- **Martian Mono** only for measurements, dimension labels and callout numbers.
- Modular scale 1.333 (perfect fourth) from 16px: caption 12, small 14, body 16, lead 21.3, H3 28.4, H2 50.5, H1 67.3 (`clamp(2.5rem, 6vw, 4.209rem)`; 2.45rem on phones). Body line-height 1.6; headings 1.04–1.2; tracking −0.03em to −0.015em on headings. Measure ≤ 60ch for leads, ≤ 65ch body.

**Space and layout.** 8px scale: 8, 16, 24, 32, 48, 64, 96, 128. 12-column grid, 24px gutters, 1200px max width, side padding `clamp(16px, 4vw, 32px)`. Sections 96px apart (64px on phones). Breakpoint 760px; a second at 1000px for tablets (§16).

**Shape and components.** 4px corners everywhere. Buttons 48px high (44px minimum for every target), 1.5px ink outline, solid red for the primary action; hover inverts to ink. Links: accent, underlined. Focus: 2px accent outline, 3px offset. Text selection: accent with on-accent text. Dividers: 1.5px ink on key rules, 1px hair elsewhere.

**Drawings.** Line drawings in ink with steel secondary lines; dimensions and callouts in red with Martian Mono labels; boxes drawn as simple oblique 3D blocks. Separate wide and tall versions of the pipeline for desktop and phones.

## 15. Motion (approved)

One grammar: everything draws like a plotter, left to right (top to bottom on phones), with exponential ease-out. No motion runs without the visitor scrolling, except reveals triggered by scrolling into view.

1. **Pipeline (hero, Fig. 1):** the figure pins while the visitor scrolls (≈230vh of scroll on desktop). About 84 illustrative dots stream through the five stages: most drop at the pre-filter, more at Claude, and 30 survivors merge into the 13 output records. Stage callouts and key items light as dots reach them; "13 applications out" lights when all 13 records fill. The run completes by 90% of the scroll. Caption states the dots are illustrative and only the two end numbers are real. On phones the drawing is vertical and not pinned; it plays as it scrolls past.
2. **Trading-bot graph (Fig. 2):** on entering view, the axis draws, bars grow from the axis to their values (staggered 160ms), values count up, then the "39.8 points behind" dimension draws.
3. **AI flow:** on entering view, boxes appear left to right and each connector grows from the left (vertical on phones).
4. **Leadership schedule (Fig. 3):** the schedule line draws from the left and milestones appear in sequence.
5. **Hero spotlight:** a soft steel-tinted light follows the cursor on desktop with a fine pointer only.

**Reduced motion / no JavaScript:** every drawing shows its finished state, the pipeline is not pinned, no dots, counters show final values.

Implementation note from the mockup: target animated SVG lines by class, not by the `pathLength` attribute selector (Chrome fails to restyle `[pathLength]` selectors when an ancestor class changes).

## 16. Build notes (what the build changed or settled, 2026-12-02)

- **No font preload.** Measured with a throttled real load (DevTools "Slow 4G" preset, 4x CPU, 5 runs): median LCP 2,272 ms with the Schibsted preload, 1,764 ms without (the old site: 2,784 ms). The preload competed with the stylesheet for bandwidth. Cost: a brief fallback-font flash on slow first visits (CLS 0.0003).
- **When the pipeline pins.** Wider than 760px (760 itself is the phone layout) and at least 720px tall, decided on load and on real resizes only; browser toolbars growing or shrinking during scroll don't re-decide it.
- **Reveals** fire when 35% of a block is visible, or when a tall block fills 35% of the viewport (short or zoomed screens).
- **Fig. 2 on phones.** The chart's labels are too small to read at phone width, so the caption states the three returns in words there. Without JavaScript the caption always does.
- **Trading-bot dashboard image** (`assets/img/bot-dashboard.webp`): captured from the local read-only dashboard, balances and run times blurred, independently checked ("nothing readable") and approved by Yusuf. It takes the place of the mockup's placeholder.
- **Small departures from the mockup:** balanced heading wraps and no one-word last lines (`text-wrap`), 44px-tall repo rows, case-study text at 58ch, theme toggle labelled "Dark theme" with a pressed state.
- **Decided by Yusuf at review (2026-12-03):** keep the font preload removed; footer reads "Built in plain HTML, CSS and JavaScript." (not "Hand-built", which could read as no AI help); keep the vault-sourced case-study details; the public CV drops the town and names the hospitality jobs only as "Pub restaurant" and "Restaurant, Birmingham area".
- **Case-study pages** have no separate mockup; they inherit this world (prose column, "+" lists, fact tiles, the contact close).

**Follow-up polish (2026-12-03, branch `polish-followups`):**
- **Second breakpoint at 1000px (tablets, 761–1000px).** The mockup's desktop layout shrank Fig. 1 to 388px wide at 768 (labels about 5px tall) and squeezed the AI flow's five boxes to 100px each (titles wrapping to four lines). From 1000px down, Fig. 1 takes the full width with its key under it, and the flow runs top to bottom as on phones. On tablets only, the key sits in two columns, the flow spans 8 columns (like "How the set-up works"), and the pinned stage sits at `max(16px, 50vh − 340px)` so the taller one-column figure (up to about 680px) still fits on screens 720px tall. Desktop (over 1000px) and phones (760px and under) are unchanged. Pinning still follows the rule above.
- **The other sections on tablets (2026-12-03, branch `tablet-sections`).** At 768px, Fig. 2 was 453px wide (labels about 7.7px), the dashboard image 215px, and the fact tiles and "How I work" steps sat in 155px columns (up to 8 lines each). Now, from 761px to 1000px:
  - Intro, lead and case-study text span the full width, capped by their existing 58–60ch limits.
  - Fig. 2 spans the full width up to its drawn size (760px), so labels are about 11.8–13px.
  - The dashboard sits under Fig. 2, up to 32rem wide.
  - Fact tiles and the "How I work" steps sit two by two.
  - The tour timeline stays horizontal (each milestone title fits on one line) and the "+" rules keep three columns.
  - Desktop and phones measure the same as before on every page.
- **Address-bar colour follows the theme toggle.** The `theme-color` metas keep their system-setting defaults for visitors without JavaScript; the head script and the toggle set both to the chosen theme's `--ground` value.
- **One accessible name per figure.** Each `<figure>` is named by its own figcaption. The drawings inside (Fig. 1, Fig. 2) are `aria-hidden`, because the key, the caption and the caption's returns already say what they show. The dashboard figure is named by its caption too.

