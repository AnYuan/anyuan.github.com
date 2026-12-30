---
title: "QFrame 3D Progress Update: Web Polish and Native iPad App Live on the App Store"
date: 2026-12-11T13:30:00+08:00
description: "Two shipped milestones for QFrame 3D: a focused polish pass on the web app's first screen, catalog filters, age tags, and 3D geometry, plus launching the native iPadOS app on the App Store on its first review—followed by deep profiling and a 50% codebase reduction with zero regressions."
category: "技术"
tags: ["QFrame 3D", "WebGL", "iPadOS", "App Store", "Indie Dev"]
lang: en
translationKey: qframe-3d-07-web-polish-and-ipad-launch
draft: false
---

The first six posts in *Building QFrame 3D from 0 to 1* covered the WebGL engine, backend, SEO, native port, and multi-agent workflow. Over the past few days, instead of stopping at "it works," I focused on two concrete milestones: **a tight polish pass across the web experience, and shipping the pure native iPadOS app to the App Store.**

Here is a straightforward progress log covering only what has actually shipped and been verified.

## 1. Web Polish: Subtracting Clutter, Fixing Geometry, and Speeding Up CI

Right after launch, pages quietly accumulate extra controls and filter layers. Spending time tapping through your own site on a phone and laptop usually makes the next priority clear—not adding features, but cutting visual noise and bringing what parents care about straight to the front.

### 1. First-Screen and Above-the-Fold Subtraction
- **Put the core 3D model front and center**: tightened the desktop hero height cap, pulled back floating top-right controls, and shipped a targeted narrow-screen mobile fix (`<= 767px`) based on real iPhone captures—enlarging both the static poster and live 3D canvas for our flagship castle model `B0098` so the first screen feels full rather than sparse.
- **Promote high-frequency utility to Screen 2**: reordered screens 2 through 4 of the homepage so the kit-matching tool ("What can I build with my kits?") moves right up to Screen 2, followed by three interactive capability cards and a cleaner **9-model permanently free 3D gallery** curated across large, medium, and small builds.

### 2. Collapsing the Catalog Header from 5 Layers to 2 + Age Suitability
- **Trimming the filter bar**: the catalog header had quietly stacked up five rows of controls plus an awkward native horizontal scrollbar. We collapsed all filtering and category logic into **2 compact rows**, removed the native scrollbar, and cleaned up duplicate counts so browsing 490+ models feels much lighter.
- **Age recommendations & metric/imperial defaults**: extracted official recommended age data for 469 models and grouped them into 6 clear buckets (`6m / 1y / 1.5y / 2y / 3y / 4y`) across the 9 free cards and catalog filter bar, gracefully omitting the 25 furniture models that have no official age rating instead of guessing. Paired with automatic metric defaults (`cm · m²`) for Chinese/German and imperial defaults (`in · sq ft`) for English, checking whether a build fits a toddler's age and living room floor space is far easier.

### 3. Geometry Cleanup, Zero-Leak Paywall Gate, and Faster CI
- **Fixing "floating white dots" on 36 models**: a full catalog sweep turned up 36 models showing 0-port floating spheres or orphan nodes from certain angles. Fixing them at the parsing and rendering layers left every scene clean.
- **Zero-leak frosted paywall gate**: moved the paid boundary ahead of 3D instantiation—2D thumbnails in the catalog stay crisp and browsable, while locked models present a frosted prompt *before* entering the 3D renderer, never parsing or instantiating the scene tree. That protects access boundaries and saves memory at the same time.
- **Faster frontend & faster CI**: shipped our first wave of web asset and frontend performance optimizations, and trimmed our repo's PR CI pipeline from over a hundred minutes down to **around 5 minutes**, making daily hotfixes and releases dramatically lighter.

## 2. Native iPadOS App Live on the App Store

Compared to deploying web updates anytime, the most grounding moment on native iPad is seeing that green light in App Store Connect.

### 1. v1.0.0 Approved on First Submission Across 174 Countries and Regions
Built in pure Swift + UIKit + SceneKit, the offline native client **QFrame 3D** `v1.0.0` passed Apple App Review on its very first submission, along with all **3 native StoreKit 2 in-app purchase tiers** (single-model unlock, annual pass, and Family Sharing lifetime unlock). It is now live for search and download across 174 App Store regions including the US, UK, Germany, Japan, Hong Kong, Macau, and Taiwan.

The entire `.app` bundle stays around **4.6 MB** with the full offline blueprint catalog baked in—no account required, ready to open in the living room or backyard with zero network connection.

### 2. Living-Room Hardware Testing & Apple HIG Polish
UI that looks "good enough" in the simulator immediately shows its rough edges when you hold a real iPad on the floor:
- Worked through Apple Human Interface Guidelines (HIG) details one by one: edge-hugging buttons, portrait clipping, off-center dialogs, undersized tap targets, and low-contrast thumbnails on non-featured home cards.
- Tracked down a subtle **SceneKit rendering quirk**: on recent iPadOS versions, lowering `transparency` on `.physicallyBased` materials does not alpha-blend properly, making the 80 cm aluminum-tube X-Ray/ghost state look muddy and opaque gray. Switching to `.blinn` with `writesToDepthBuffer = false` while X-Ray is active—and restoring PBR plus depth writes when turned off—brought the crisp translucency right back.

### 3. Not Resting After Launch: Deep Profiling + Cutting Production Code in Half
Right after `v1.0.0` went live, we jumped straight into two tough engineering passes on iPad:
- **Instruments profiling & 100x-class hotspot fixes**: profiled the home feed and 3D workbench frame by frame on real hardware, eliminating redundant calculations and main-thread hitches during scrolling and step transitions.
- **Cutting production code in half with zero regressions**: rapid early iteration had piled up UIKit layout boilerplate and duplicated view code, pushing production Swift to **49,589 lines**. We ran a disciplined structural refactor—extracting a lightweight pure-UIKit declarative layout DSL, consolidating paywall and shared UI components, and gating all debug entry points behind `#if DEBUG`. Production code dropped to **22,890 lines** (93 files), with all 494 Golden JSON checks, visual snapshots, and automated tests passing with zero regressions.

That leaner `v1.0.1` build has now been submitted to Apple Review alongside refreshed 7-language store metadata and 24 marketing screenshots.

## 3. Wrapping Up

From trimming first-screen ratios, filter rows, and 36 stray floating dots on the web, to passing App Store review on the first try and cutting fifty thousand lines of Swift down to twenty-two thousand—the biggest takeaway lately is simple: **polishing a working product until you genuinely enjoy opening it every day is often more rewarding than writing v1 from scratch.**

---

> *Try the web 3D guides and free browser tools at [qframe3d.com](https://qframe3d.com/), or download the offline native iPad app [QFrame 3D](https://apps.apple.com/us/app/qframe-3d/id6845544758) on the App Store (available globally outside mainland China). You can also find me on [X (@DongAnyuan)](https://x.com/DongAnyuan).*
>
> *Independent third-party notice: QFrame 3D is an independent third-party software tool compatible with QUADRO® modular climbing frames. It is not affiliated with, sponsored by, or endorsed by QUADRO, and does not sell physical toys or parts.*
