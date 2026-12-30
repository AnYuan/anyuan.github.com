---
title: "When AI Writes Code 10x Faster, the Real Bottleneck Shifts to Visual QA and Anti-Busywork"
date: 2026-12-28T10:00:00+08:00
description: "A one-month follow-up to running a solo dev + AI Agent team: when feature coding and unit tests stop being the bottleneck, how cross-model blind visual QA catches failures compilers never see, how a 3-tier compute setup protects quotas and laptop fans, and how strict WIP caps fight cold-start busywork."
category: "随笔"
tags: ["AI Agent", "Engineering", "Indie Dev"]
lang: en
translationKey: solo-dev-ai-agents-visual-qa-and-anti-busywork
draft: false
---

When I wrote *One Person + an AI Agent Team* earlier in December, most of my excitement was still about throughput—using role-isolated agents and separate Git worktrees to take a cross-platform 3D tool from zero to production in under two weeks.

After another intense couple of weeks running both a multi-platform 3D spatial builder and a `4K 60fps` programmatic video pipeline in parallel, the initial novelty has worn off. Facing live users and video dailies every day brought a sharp contrast into focus:

**AI really does write feature code, unit tests, and type-safe refactors more than ten times faster than typing by hand; yet almost every near-miss we caught before shipping over the past two weeks lived where the compiler is completely blind.**

## 1. After the Compiler Turns Green, Every Near-Miss Lives in the Pixels

When you build UI by hand, you naturally resize the browser window or poke at the simulator as you go. When you hand a spec to a coding Agent, fifteen minutes later you get back a spotless report: zero TypeScript errors, strict Swift concurrency passing, two hundred unit tests green.

That is the exact moment you let your guard down. Open the actual rendered screens, though, and these four classes of problems kept popping up over the past two weeks:

- **Silent above-the-fold eviction on mobile**: a layout that looked airy on a desktop monitor collapsed on a `375px` vertical phone screen once longer German or Dutch words wrapped to a second line, pushing the primary 3D action button below the fold. Every DOM node existed and automated click tests passed, yet a real mobile visitor saw only half a screen of text.
- **Branch-specific geometry overlaps and z-order clashes**: on one specific 3D assembly step, a floating overlay card covered the tube-length color pill at the bottom; or an iPad screenshot kept a tiny system window-resize corner artifact. Zero logic bugs, invisible to unit tests.
- **Sub-pixel text shimmer and thumbnail occlusion in 60fps video**: the video compiled cleanly and hit loudness targets, yet on full-screen playback a few Chinese captions shimmered against the pixel grid during slow camera drift—or the peak of a carefully composed cover chart got hidden right behind a platform's top-right badge.
- **Edge artifacts in generated visual assets**: a transparent prop looked sharp as a thumbnail, but at `1:1` zoom a halo of gray fringe lingered around the rim, or two garbled pseudo-letters hid in a corner.

Once toolchains lock down syntax and API contracts, **the real bottleneck shifts overnight to the final pixels hitting human eyes and how cohesive the experience feels.**

## 2. Why Coding Agents Fail at Checking Their Own Screenshots: Cross-Model Blind Visual QA

After hitting those snags twice, my first instinct was to add a rule to every task spec: "After editing UI, the coding Agent must take headless browser or simulator screenshots and inspect them."

Three days in, it was clear that barely worked. The issue wasn't multimodal vision capability—it was **confirmation bias**. An Agent that just wrote `paddingBottom: 24` and "place CTA above the fold" has a context window saturated with its own intent. Looking at its own screenshot, it mentally fills in what it *expects* to see, glancing right past cramped wrapping, low-contrast gray text, or double borders.

Once I saw that pattern, we rebuilt the quality gate around **Cross-Model Blind Visual QA**:

1. **Real captures across viewports, locales, and states**: render real screenshots in an isolated environment—on Web, covering `1440px` desktop and `375px` mobile portrait, logged-out and logged-in states with long badge pills, across all four languages (ZH / EN / DE / NL); for video and thumbnails, exporting a `16`-frame timeline contact sheet, a `1:1` transparent-edge inspection board, and a **`200px`-wide mobile feed thumbnail preview**.
2. **Zero coding context, different model family**: hand the rendered images and a pure user-perspective checklist to a **read-only review Agent from a different model family that never saw the code**. It doesn't care how hard the implementation was. Its only job is to zoom in and hunt for clipping, overlaps, garbled glyphs, redundant borders, and muddled visual hierarchy.
3. **One-strike veto on visual assets**: apply the same frame-by-frame inspection to generated transparent props and B-roll. Any asset with dirty alpha edges, warped proportions, or stray pseudo-text gets at most one targeted retry; if it still fails, it gets discarded in favor of pure vector code.

| Review Dimension | Coding Agent Self-Checking Screenshots | Cross-Model Blind Read-Only Visual QA |
|---|---|---|
| **Context state** | Carries full edit history; biased by "I just fixed that" | Zero code history; inspects only final pixels against UX checklist |
| **Multi-locale wrapping** | Usually checks only default ZH or EN; misses long DE/NL strings | Forces side-by-side `375px` captures across all locales to catch truncation |
| **Visual subtraction & card bloat** | Tends to wrap new fields in another border or pill | Explicitly flags nested boxes, low-contrast gray copy, and split focus |
| **Video & generated asset defects** | Treats "file rendered at target resolution" as passing | Verifies `200px` thumbnail legibility, `1:1` alpha edges, and badge safe zones |

Once that blind gate went up, several changes that looked fine during coding got bounced on the spot. After fixing what the blind reviewer flagged, that unmistakable "programmer-assembled" look actually started to fade.

## 3. A Three-Tier Compute Split for a One-Person Team: Saving Quotas and Quieting the Fans

Running parallel multi-platform reviews, frequent visual checks, and `4K60` video renders quickly surfaced a second practical constraint: **model quotas and local hardware limits**.

Throwing thousands of lines of build logs or translation key lookups at a high-reasoning cloud model burns through a weekly quota in two days. On the flip side, running over 30,000 frames of `4K60` compositing and ray tracing on the laptop I code on turns the machine into a space heater and makes switching windows to edit two lines of Swift stutter.

After two weeks of tuning, I settled into a clean **three-tier compute split**:

| Compute Tier | Role & Typical Workloads | Core Engineering Benefit |
|---|---|---|
| **L1 Local zero-cost lightweight tier** | Lightweight open-weight models on local unified memory: log compression, copy/format sweeps, read-only code recon, initial screenshot triage | `$0` marginal cost, fast turnaround; absorbs mechanical grunt work locally |
| **L2 Cloud primary & cross-model blind review tier** | Primary coding model for standard single-module tasks; high-reasoning and cross-family models targeted at cross-module architecture, tricky geometry/concurrency bugs, and pre-release visual/security blind reviews | Reserves 100% of high-reasoning quota for hard problems and independent sign-off |
| **L3 On-demand cloud GPU batch tier** | `4K60` parallel video rendering, Blender Cycles hardware ray tracing, alpha mattes, and loudness normalization: finalize locally, ship to an on-demand cloud GPU job, verify outputs, and auto-terminate | Frees local RAM and keeps fans silent; pay only for the actual minutes of rendering |

Splitting high-frequency triage, deep engineering judgment, and heavy pixel rendering onto three tracks gave the workday a calm rhythm for the first time—quiet local coding and dailies review during the day, heavy batch renders finishing and shutting themselves down in the cloud, and plenty of primary quota still left by the weekend.

## 4. The Hardest Part Isn't Moving Faster—It's Anti-Busywork Discipline

Finally, I want to be honest about the easiest mental trap of the past two weeks.

When the cost of spinning up a new experiment drops close to zero, an indie developer faces a seductive temptation: **using the busywork of juggling five or six shiny new ideas every day to numb the loneliness and anxiety of cold start.**

Dashboards still flat? No problem—spin up a new side tool today, start porting to two more client platforms, and kick off an automation repo tonight. Looking at dozens of daily commits and a stack of polished reports creates a comforting illusion of momentum. Yet ask yourself one cold question: **does the overseas mobile visitor who landed on your site yesterday care that you wrote another 3,000 lines of code?** They probably stalled for three seconds on the first screen, couldn't tell how to try it, and tapped Back. Shipping secondary features at 10x speed is just procrastination dressed up in high-tech armor.

Once I caught myself doing that, I wrote down three anti-busywork house rules in late December:

1. **Hard cap on work in progress (WIP)**: focus on at most one or two things that directly move core product experience or content retention. Even if a prototype for a new platform already compiles, hit pause until the main experience and word of mouth are solid.
2. **Cut old friction before approving new features**: before dispatching any new feature, walk through the live site on a phone like a first-time visitor. If first-screen load, free-trial onboarding, or the first 30 seconds of a video still feel bumpy, subtract friction first—never bury an old snag under a new entry point.
3. **Encode every red line into unattended scripts**: human memory at 1 AM is unreliable. Privacy term guards, broken-link checks, multi-locale alignment, black end-frame checks, and loudness verification—the moment you trip on a rule once, lock it into an automated gate script for good.

A month ago, I thought the coolest thing about multi-agent workflows was that one person could output like a whole team. A month in, what actually determines how far you get is having the discipline—even with 10x output—**to say no to 80% of tempting new ideas, and crouch down to make the remaining 20% hold up under close human inspection.**

---

> *This is the one-month follow-up to my multi-agent engineering series (see the first post: [One Person + an AI Agent Team](/en/blog/qframe-3d-06-multi-agent-retrospective/)). If you're experimenting with solo-dev agent workflows or visual QA gates, come swap war stories on [X (@DongAnyuan)](https://x.com/DongAnyuan).*
