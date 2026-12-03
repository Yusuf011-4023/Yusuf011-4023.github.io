# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** recruiters and hiring managers screening candidates for 2027/28 industrial placements in software, defence, finance and AI-tools roles. They skim, often on a phone, and decide in seconds whether to look further.
- **Secondary:** other developers, who click through to the code and the case studies.

## Product Purpose

Yusuf Aslam's personal portfolio. In 10 seconds a visitor should know who he is, what he builds, and the one number that proves it. In 60 seconds: his two flagship projects, how he works, and how to contact him or download his CV. Success is a visitor opening his GitHub or LinkedIn, emailing him, or downloading his CV.

## Positioning

A student who builds real tools on real data and is honest about what didn't work. The proof is specific and his own: a placement tracker whose first real run turned about 2,200 emails into 13 tracked applications, and a trading bot with 500+ tests that was measured against simply holding an index fund and lost (+25% against +65%), a result he kept instead of tuning it away.

## Operating Context

- Hosted on GitHub Pages from `main` of `Yusuf011-4023/Yusuf011-4023.github.io`.
- Public repos are loaded live from the GitHub API (unauthenticated: 60 requests per hour per visitor), with a local cache and a stale-cache fallback.
- Recruiters typically arrive from a CV, an application form or LinkedIn link, and share links with colleagues.

## Capabilities and Constraints

- Static HTML, CSS and JavaScript. No build step (owner's decision, 2026-12-02).
- Strict Content Security Policy is kept: scripts from the site only; the only outside connection is `api.github.com`.
- No secrets in the code. No third-party form or analytics services.
- Must work when the GitHub API fails or rate-limits.

## Brand Commitments

- Voice: a confident headline, then the facts. Plain English, no jargon labels.
- Signature: technical drawings that measure real project results (owner's decision, 2026-12-02).
- Name: Yusuf Aslam. Email (public on the site): yusuf.aslam2006@gmail.com. LinkedIn: https://www.linkedin.com/in/yusuf-aslam-77728322a/. GitHub: https://github.com/Yusuf011-4023.

## Evidence on Hand

All facts come from the owner's notes (Obsidian vault: `Areas/Placements/About me.md`, `Projects/.../Placement Tracker.md`, `Projects/Trading bot.md`, `Areas/Placements/STAR stories.md`, the Instil CV) and his GitHub.

- **Placement Tracker** (public, MIT): Java 21, Spring Boot, SQLite, Flyway, plain HTML/CSS/JS dashboard, Claude Haiku to classify emails, Windows installer, 40+ JUnit 5/Mockito test classes. First real run: about 2,200 emails into 13 tracked applications. Rules he chose: read-only Gmail access; a stage never moves backwards on its own; uncertain items go to a "Please check" queue; manual edits are never overwritten. Secure by design: localhost-only UI, Gmail token encrypted with Windows DPAPI. What broke on real data: Gmail rate limits, company names in many forms, emails arriving out of order. Still open: a couple of duplicates and one false "offer". Lesson: passing tests only proves what you thought to test. Screenshots (made-up sample data) in the repo's `docs/screenshots/`.
- **Trading bot** (private; "code available on request" until a cleaned-up repo is published). Figures from `Projects/Trading bot.md` as of 2026-11-24, which supersede the older "8 phases, 500+ tests" on the CV (owner accepted, 2026-12-02):
  - Python, Alpaca broker API, US stocks, long-only, whole shares. 66 symbols (16 ETFs, 50 large caps), prices 2016-01-04 to 2026-11-12.
  - An 8-phase written spec; phases 1–7 built test-first and merged; **948 tests pass**. Phase 8 (go-live check) not done; the latest 18 months of prices are held back for it.
  - Runs by itself every trading day on a **paper (simulated) account** via Windows Task Scheduler, with Discord alerts, a journal, backups and a local read-only dashboard. First fully scheduled run passed on 2026-11-23/24.
  - **Budget** (owner agreed to publish): £200, set as $260; under $1,000 overall.
  - **Rules** (owner agreed to publish): breakout strategy; at most 5 positions of up to 20% each; about 1% of the budget at risk per trade; no new trades after a 3% loss in a day; full stop after a 15% fall from the peak; stop-losses rest at the broker so they work while the PC is off.
  - **Result:** out of sample (2021-01-04 to 2025-05-12, $260) the breakout strategy made +25.1% against +64.9% for buy-and-hold SPY; an index-trend variant made +8.9%. No strategy beat buy-and-hold, and he kept that result.
  - News sentiment looked like +28.4% but made no difference in sample, lost on ETFs (+3.9% to -2.2%), and the VADER scorer rated analyst upgrades and downgrades as neutral, so it stays off.
  - Lesson: AI makes it fast to build something that looks finished, so his job is deciding what would prove it wrong.
  - Images: dashboard screenshots may be shown with every sensitive detail blurred, verified by an independent check before publishing (owner's decision, 2026-12-02).
- **Claude Code workflow set-up:** hooks that load context at the start of each session and save transcripts, and two custom skills (inbox sorting, weekly review) that always propose changes and wait for his approval. Not public yet; described on the site, with a link added once he publishes a repo or gist.
- **Both projects were built with Claude Code:** he wrote the design and plan, made the decisions, reviewed and tested; the agent wrote much of the code.
- **Education:** BSc Computer Science, Aston University, 2024–2029 (placement year 2027/28). IBM certificates (2026): Java Basics; Getting Started with Git and GitHub.
- **Leadership:** President, Aston Snow Club (2026–now): leads the committee; runs the 2027 tour to Les Deux Alpes with external partners; writes risk assessments; arranged a separate slope session for the 12 members whose lessons fell behind (it ran on 26 Nov 2026).

**Absent, never to be invented:** testimonials, employers, professional job experience in software, stars or user counts, any security clearance or eligibility statement.

## Product Principles

1. Proof before claims: every claim on the page is backed by a specific number or a link.
2. Honest results beat flattering ones; what broke is part of the story.
3. A recruiter on a phone gets the point in 10 seconds without scrolling.
4. Curated, not automatic: only chosen work gets flagship space.

## Accessibility & Inclusion

WCAG 2.2 AA: contrast, keyboard access, visible focus, screen-reader names, 44px touch targets, `prefers-reduced-motion` respected, both light and dark themes pass.
