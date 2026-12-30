---
title: "The 1.33 MB File That Wouldn't Open: 92.7% Undo History, a 21x Speedup, and a 2.5-Hour 5 AM Postmortem"
date: 2026-12-30T10:30:00+08:00
description: "Fishing a user bug report out of Gmail spam at 5:26 AM led through three layers of root causes in a 1,080-step, 1.33 MB .qdf file: 92.7% hidden undo history tripping a DoS cap, a Web Worker timeout falling back synchronously to freeze the main thread for 30 seconds, and two production hotfixes—a 21.2x planner speedup and transparent unknown-part handling—shipped in under 2.5 hours."
category: "技术"
tags: ["Engineering", "Performance", "WebGL", "AI Agent"]
lang: en
translationKey: qdf-1080-steps-undo-history-and-21x-speedup
draft: false
---

At 5:26 AM today, during my usual morning email sweep, I fished a bug report out of my Gmail spam folder that almost sank out of sight forever.

To be fair, it looked exactly like spam: a tiny subject line, an empty body, and a lone `1.33 MB` attachment with an obscure `.qdf` extension. A new [QFrame 3D](https://qframe3d.com) user had sent over a large multi-section castle design that refused to open in the web app.

At first glance, it looked like a routine file-compatibility quirk. Once I started pulling the `13,710`-line file apart, though, three separate root causes surfaced one after another. With my AI engineering workflow running parallel root-cause analysis, independent blind reviews, and automated regressions, it took under two and a half hours from rescuing that email to shipping two atomic hotfixes to our Hong Kong production node and verifying the original file live.

While all the numbers are still fresh on my screen, here is the full breakdown of all three traps and the trade-offs behind each fix.

## 1. Layer One: 92.7% of the 13,710-Line File Was Invisible Undo History

Seeing a `1.33 MB`, `13,710`-line design file, my gut reaction was straightforward: someone had built a monster 13,000-part structure, and our parser's `10,000`-entity anti-DoS cap had rejected it to keep malicious oversized uploads from blowing up browser memory. Seemed reasonable enough.

Then I ran a breakdown on the raw records, and the numbers flipped that assumption upside down.

The file wasn't corrupt, and it didn't have 13,000 parts. It faithfully preserved the complete undo history from **`1,080` editing steps** in the official desktop design software:

- The file contained `13,691` entity records in total.
- **`12,691` of them (`92.7%`)** were historical deletions marked with a retirement step (`deathStep`)—every tube deleted during redesigns and every connector moved to another spot was still sitting in the file.
- The actual surviving parts in the final build came to exactly **`1,000` pieces**: a large `290 × 245 × 241 cm` compound castle.

The bug was immediately obvious: our old parser incremented the total entity counter *before* filtering out deleted history frames. So a completely valid 1,000-part castle got turned away at the door because 12,000 historical ghosts tripped the DoS gate.

Reordering the filter and the counter looked like a five-line fix. The real landmine was waiting right behind that gate.

## 2. Layer Two: Lifting the Cap Froze the Main Thread for 30 Seconds

Once I moved history filtering ahead of the entity count and fed the `1,000` live parts (`993` of them known standard pieces) into the assembly sequence planner, the error disappeared—and the entire browser tab locked solid.

I hooked up the CPU profiler and captured a flame graph. Two stacked performance bugs jumped right out.

**The first bug sat inside the planner's hot loop.** Planning `993` live parts took **`44.2` seconds** in the core engine (**`30.4` seconds** measured in the browser). Looking at the time breakdown, **93% of CPU time** went to two painfully basic bottlenecks: the inner loop of the breadth-first search (BFS) did an `O(T × C)` full linear scan over connectors on every iteration, and the loop called `queue.shift()` on a plain array every round, repeatedly shifting memory. On typical 200- to 300-part models, it felt instant. Near four digits, the quadratic curve bit hard.

**The second bug was worse than slow math: a Web Worker timeout fell back synchronously to the main thread.** To keep the UI responsive, the planner already ran inside a background Web Worker with an `8`-second timeout guard. The fallback logic, however, was completely backwards—when the Worker hit `8` seconds without finishing, the main thread killed it and then **synchronously ran the exact same heavy computation directly on the main thread**. What should have been a clean background timeout turned into a **`30,399 ms`** hard UI freeze where you couldn't click or scroll for half a minute.

With both causes nailed down, Wave 1 (performance and concurrency) was clean and decisive:

1. **Swap out the data structures**: pre-build a static adjacency list to eliminate the inner `O(T × C)` linear scan, replace `queue.shift()` with a head-index cursor queue, and add an incremental prefix cache to avoid redundant work.
2. **Rip out the synchronous main-thread fallback**: if a Web Worker times out, abort cleanly and report it—never let a fallback path dump heavy compute back onto the UI thread.
3. **Isolate preview-page computation**: move the static preview page's calculation into its own lightweight Worker so it stops competing with interactive rendering for main-thread frame budget.

After deploying Wave 1 to production, here is how the exact same 1,000-part castle measured before and after:

| Metric | Before (Old Version) | After (Live Production) | Change |
|---|---|---|---|
| 993-part planning time (core engine) | `44.2 s` | `2.09 s` | **`21.2×` faster** |
| End-to-end live open time | Timeout / frozen tab | `2.76 s` | **Opens in under 3s** |
| Main-thread max frame stall | `30,399 ms` (30s freeze) | `100 ms` | **-99.7%** |

## 3. Layer Three: Three Unknown Extension Parts—No Fake Geometry, No Silent Drops

Now the castle opened and rotated smoothly in under three seconds, but the parse log showed one last wrinkle: the user's file included 3 extension part types (`lattice2`, `open-connector2`, `bearing-connector4`), totaling `7` instances. Across all `496` standard official models in our catalog, those three parts appear `0` times.

When you hit unmodeled extension parts, there are two lazy shortcuts engineers reach for—and in a real-world building tool for parents, both do real harm:

- **Shortcut A: Draw a fake placeholder box.** The 3D view looks complete at a glance, but the hole positions and connector orientations are pure guesswork. A parent following the screen could jam tubes in wrong or misassemble a load-bearing joint, which is a hundred times worse than showing a warning.
- **Shortcut B: Silently drop them during parsing.** The 3D viewport stays clean, while the exported Bill of Materials (BOM) quietly comes up `7` parts short. A parent buying secondhand parts from that list opens the box and realizes pieces are missing.

Our rule here is non-negotiable: **never fabricate fake geometry, and never silently drop a single part.**

| Strategy | 3D Viewport | Bill of Materials (BOM) | Safety Check Page | Real-World Risk |
|---|---|---|---|---|
| Draw placeholder boxes | Forces wrong shapes on screen | Mixed into total count | Distorted geometry misjudgments | Misleads physical assembly; highest risk |
| Silently ignore & drop | Looks normal on screen | Quietly misses 7 parts | Omits real joints | Parents under-buy parts from the list |
| **Conservative & transparent (chosen)** | **4-language top banner, no fake parts** | **Separate group showing `993 + 7`** | **Conservative downgrade + keeps preview** | **Full transparency, zero misdirection, zero missed parts** |

Before shipping, we ran a blind regression test of the new two-stage history filter against all `497` real `.qdf` files in our corpus, verifying **100.00% live-part retention (0 false deletions)** and **99.86% history-frame recall**. Then Wave 2 went live with four concrete transparency measures:

1. **Non-blocking four-language banner**: a lightweight notice at the top of the 3D viewport (ZH / EN / DE / NL) lists any unmodeled extension parts; whenever structural connectors are involved, it adds an explicit reminder to double-check those joints manually before assembly.
2. **Explicit BOM separation**: a dedicated "Unmodeled Extension Parts" group at the bottom of the BOM displays the total clearly as **`993 + 7`**, so parents see immediately what is rendered in 3D and what needs manual verification.
3. **Conservative safety-check downgrade**: the physical safety check page no longer misclassifies valid extension parts as "syntax-corrupted file"; it keeps the full 3D preview intact while displaying a clear conservative-downgrade notice.
4. **Zero-PII anonymous command frequency counters**: the server logs only `{ commandName, liveCount }`—no user files stored, no personal data touched. Whichever extension parts show up most often in real user files get modeled first.

## 4. 05:26 to 08:00: A 2.5-Hour Loop with One Person + an AI Engineering Team

After wrapping up all three layers, I glanced at the commit timestamps:

- `05:26`: pulled the email out of spam, sanitized the original file, and reproduced the failure locally.
- Unpacked all three stacked bugs: 92.7% undo history frames, the planner's `O(T × C)` hot loop, and the synchronous Worker fallback.
- Shipped both waves (performance refactor + unknown-part handling) through independent blind code review, full unit tests, and performance regression gates, deployed atomically to Hong Kong production, and verified the original file live.
- By the time the loop closed, it wasn't even 8:00 AM—under **2.5 hours** start to finish.

Just two days ago, I wrote about how AI speedups make it dangerously easy to get overconfident and skip review. This early-morning incident proved the flip side of the workflow: when boundaries are clear, profiler numbers are objective, and every wave goes through independent blind review and regression gates, one person working with an AI engineering team really can compress a one-to-two-day cross-module performance fix into the window before breakfast.

## 5. Three Engineering Reminders to Keep

1. **Enforce anti-DoS limits on live payload, not raw file history.** Many desktop design formats embed full edit logs or undo stacks, making raw line counts an order of magnitude larger than the active model. If your safety caps don't distinguish raw records from live objects, your heaviest power users are the first ones you lock out.
2. **Never let a fallback path become an outage amplifier.** Falling back synchronously from a timed-out Web Worker to the main thread is a classic anti-pattern that feels "defensive" when written and freezes the browser in production. A fallback must be lighter and fail faster than the primary path—return an honest error instead of locking up the UI.
3. **In software built for the physical world, saying "I don't know" beats guessing.** For a parent sitting on the living room floor with a screwdriver building a climbing frame for their kid, a diagram that honestly says `993 + 7` and flags the extra joints for manual inspection earns far more trust than one that fakes `1,000` parts with placeholder blocks.

---

> *I also share day-to-day 3D engineering postmortems and indie dev notes on [X (@DongAnyuan)](https://x.com/DongAnyuan). If you've ever been bitten by a "helpful" fallback that froze the main thread, come say hi.*
