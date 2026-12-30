---
title: "One Person + an AI Agent Team: Shipping Web, iPad, and Global Growth in Under Two Weeks"
date: 2026-12-11T13:00:00+08:00
description: "Closing retrospective of the Building QFrame 3D from 0 to 1 series: how one solo developer organized role-isolated AI agents, a four-stage worktree pipeline, and difficulty-tiered reasoning depth—plus four real mistakes worth remembering more than the wins."
category: "随笔"
tags: ["QFrame 3D", "AI Agent", "Engineering", "Indie Dev"]
lang: en
translationKey: qframe-3d-06-multi-agent-retrospective
draft: false
---

This is the sixth and final post in the *Building QFrame 3D from 0 to 1* series. The first five covered how QFrame 3D itself was built. Here I want to step back half a pace and talk about what actually happened behind the scenes of "doing a small team's work in under two weeks": **what the human actually managed, what the AI actually did, and the four real mistakes we hit along the way.**

## 1. This Isn't a "One-Prompt Full-Stack App" Fairy Tale

Online discussions about AI coding love the story where you sip a coffee, type one sentence, and a full-stack app deploys itself. Anyone who has actually shipped a paid product to real users knows the real world doesn't work like that.

When a project spans a WebGL geometry engine, SQLite server security, hundreds of multilingual SEO pages, a native Swift + UIKit client, and multi-channel content, stuffing all of that into a single long chat window collapses within two days: frontend edits break APIs, Chinese strings leak onto English pages, and verification scripts get quietly weakened to save time.

Getting Web, iPad, and global infrastructure to a shippable bar in under two weeks didn't happen because one model was magical. It happened because I replaced solo prompt engineering with **multi-agent operating discipline modeled on a real small software company**.

## 2. Splitting One Person's Focus into a Dedicated Team: Role Boundaries Beat Prompts

For this project, I organized a roster of role-isolated AI collaborators, each with separate working memory, scoped tool permissions, and clear acceptance criteria:

| Role | Core Ownership & Permission Boundary | Why Isolation Matters |
|---|---|---|
| **Web Engineering Manager** | Core algorithms, backend architecture, task breakdown, merges, and atomic production deploys | Keeps one clean mainline cadence so features don't collide |
| **iPadOS Lead** | Pure Swift + UIKit + SceneKit + StoreKit 2 native client port | Aligns read-only against Web without cross-contaminating codebases |
| **Full-Channel Growth Ops** | Global SEO/GEO strategy, free tool positioning, video & social asset kits | Ships growth assets and read-only analytics reviews without touching core logic |
| **UI/UX Design Reviewer** | Visual system guidelines, Apple HIG alignment, interaction subtraction, aesthetic bar | Catches "functional but ugly" engineer-built screens with a fresh eye |
| **Independent QA Gate** | Unit tests, visual snapshots, E2E suites, and zero-pollution live post-deploy checks | Prevents the implementer from grading their own homework |
| **Read-Only Security Auditor** | Pre-launch full-repo code and config vulnerability sweep | Read-only attacker mindset focused strictly on boundary gaps |
| **Personal Site & Author IP** | Personal blog and developer social presence turning build logs into content | Compounds engineering byproducts into long-term trust |

The single most important design choice was **strictly separating implementation from code review, security auditing, and release verification**. An agent that just wrote 2,000 lines of code carries too much momentum to spot its own blind spots; handing the spec and diff to a separate read-only reviewer routinely surfaces race conditions and edge-case bugs before they ever touch `main`.

## 3. A Four-Stage Pipeline and Difficulty-Tiered Reasoning Depth

With roles separated, every non-trivial task ran inside its own isolated Git worktree through the same four-stage pipeline:

1. **Phase 1: Read-only architecture & spec**: inspect current state, define an explicit file whitelist and acceptance criteria, and write an external spec—zero production code written yet.
2. **Phase 2: Isolated implementation & self-test**: build inside a dedicated branch worktree and pass type checks, unit tests, and E2E suites.
3. **Phase 3: Independent read-only review (plus security/design sign-off)**: round one routinely returned several must-fix blockers; tasks looped through round two or three until earning an explicit `APPROVE`.
4. **Phase 4: Controlled merge & zero-pollution live verification**: merge and deploy only after local and CI gates are green, then run read-only checks against live pages and core tables to confirm zero dirty data.

On model routing and thinking depth, I learned the hard way that maxing out reasoning for everything is too slow, while using cheap fast models for everything causes rework. I settled on a practical **difficulty-tiered routing table**:

| Task Difficulty | Typical Workloads | Reasoning Depth Strategy |
|---|---|---|
| **Low** | Copy tweaks, typo fixes, single-log lookups, simple script formatting | Lightweight fast tier (minimal or no deep reasoning) |
| **Medium** | Well-specified single-module features, unit tests, E2E cases | Standard mid-high tier balancing speed and code quality |
| **High** | Cross-module architecture, 3D geometry algorithms, gnarly debugging, security audits, final release review | Maximum reasoning tier to think through edge cases up front |

When one model route gets flaky, don't fight it—the most pragmatic rule in any engineering team is switching to whichever route is stable. The workflow should never be coupled to a single provider.

## 4. Four Real Mistakes (Worth More Than the Successes)

The process looks smooth on paper, yet the moments that actually sharpened our discipline were four real mistakes from those two weeks:

1. **Severe local-vs-remote baseline drift**: early on, I pushed through several stages in the main workspace, accumulating over 9,000 lines of uncommitted local edits while `origin/main` sat days behind. A read-only audit caught the mismatch just before new tasks would have branched off stale code—**always sync the baseline before fanning out work.**
2. **A single missing slash in a deploy exclude rule**: while writing a production sync script, an exclude pattern nearly omitted its root anchor. Executed as written, it would have skipped a same-named static data directory inside the source tree and wiped live data. We switched every rule to root-anchored paths and added a mandatory pre-flight check before traffic switchover.
3. **AI writes bug-free code, not good taste**: even with every test and type check passing, AI-assembled screens still came out cluttered with borders, harsh colors, and crowded buttons. Only after adding a dedicated design reviewer—and sitting down myself next to strong reference sites to strip out fake frames and wordy copy—did the product start looking intentional. **Taste and restraint still cannot be outsourced.**
4. **Human memory fails; every red line belongs in code**: privacy term bans, keeping third-party trademarks out of titles, protecting blog posts from automated edits—reminding yourself in chat fails eventually. Encoding every rule into `verify-dist` and CI path guards solved it permanently.

## 5. Series Wrap-Up: Bigger Leverage Still Comes Back to the Person

Finishing this sixth post and looking back at the first one—a late-night frustration on the living room floor turning into a WebGL 3D climbing-frame guide—feels surreal.

In under two weeks, that annoyance grew into a full product spanning a browser 3D workbench, nearly 500 models, multilingual tool pages, and a native iPadOS client. AI agents multiplied one engineer's throughput by more than 10x. Still, what decides why the product deserves to exist, what aesthetic it carries, and which lines it must never cross is the person who actually knelt on the floor turning screws at midnight—and cared enough to sand down every rough edge.

That wraps up this series for now. I'll post again when the next milestone lands. Thanks for reading.

---

> *Try the online 3D guides and free browser tools at [qframe3d.com](https://qframe3d.com/), or download the offline native iPad app [QFrame 3D](https://apps.apple.com/us/app/qframe-3d/id6845544758) on the App Store (available globally outside mainland China). If you're building indie products or experimenting with multi-agent workflows, come say hi on [X (@DongAnyuan)](https://x.com/DongAnyuan).*
>
> *Independent third-party notice: QFrame 3D is an independent third-party software tool compatible with QUADRO® modular climbing frames. It is not affiliated with, sponsored by, or endorsed by QUADRO, and does not sell physical toys or parts.*
