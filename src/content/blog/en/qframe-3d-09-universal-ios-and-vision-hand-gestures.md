---
title: "From iPad-Only to Universal iPhone & iPad: Compact-Screen 3D Workbench Design and Offline Apple Vision Air Gestures"
date: 2026-12-27T10:00:00+08:00
description: "Client engineering notes from shipping the QFrame 3D Universal iOS app: three layout cuts to fit a heavy 3D workbench onto a 6-inch vertical screen, an on-device offline Apple Vision hand-gesture state machine built to resist living-room false triggers, and incremental offline caching for 530+ models."
category: "技术"
tags: ["QFrame 3D", "iOS", "Swift", "Vision", "Indie Dev"]
lang: en
translationKey: qframe-3d-09-universal-ios-and-vision-hand-gestures
draft: false
---

After shipping the pure native iPadOS v1.0 to the App Store in mid-December, I thought the client side could take a short breather. A few days of real user feedback—plus two weekend sessions of my own on the living room mat and at a secondhand pickup—quickly changed my mind: **while the momentum was still hot, I needed to ship a Universal iPhone + iPad app.**

The reason is practical: not every family has a charged iPad propped up next to them when they build. Checking whether a secondhand pile of tubes is missing key connectors at a seller's doorstep, or quickly flipping a slide's direction after work—the device actually in your pocket is your phone.

Going Universal (still 100% pure Swift + UIKit + SceneKit, zero WebView wrappers) came with a nice bonus too: **Apple Silicon Macs** can run it directly. We added proper desktop ergonomics—trackpad and scroll-wheel zoom, drag-to-pan, free window resizing, and arrow-key step navigation—so a single unlock carries across iPhone, iPad, and Mac.

Squeezing a dense, wide-screen 3D step-by-step workbench onto a 6-inch vertical phone screen—and making it usable when both hands are full of plastic tubes—takes far more than checking "iPhone" in Xcode. Here are the three main client engineering problems we solved in this release.

## 1. Three Layout Cuts to Fit a Heavy 3D Workbench on a 6-Inch Vertical Screen

If you take the lazy route on a compact screen and simply scale down the iPad two-column layout, it falls apart immediately: a 400pt-wide top toolbar overflows a `393pt` phone screen; stack the side parts panel and the bottom-left macro loupe on top, and the 3D climbing frame shrinks to the size of a postage stamp where every attempt to orbit accidentally taps a button.

To keep nearly 70% of the vertical phone screen dedicated to an unobstructed, interactive 3D canvas, we made three structural cuts.

### 1. Single-Row Top Bar + Non-Blocking Half-Sheet BOM Drawer

First, we cleared out persistent chrome. In compact width, the top bar collapses into two slim glass islands on a single row: on the left, just Back, a short model title, and the current step pill; on the right, color mode, aluminum-core X-Ray, 180° base flip, and the 1:1 scale showroom all fold cleanly into a native `UIMenu`, reclaiming 60pt of vertical 3D canvas. The macro loupe also shrinks into a collapsible picture-in-picture card.

Step instructions and the Bill of Materials (BOM) move into a native `UISheetPresentationController` with `.medium()` and `.large()` detents, with `largestUndimmedDetentIdentifier = .medium` explicitly enabled. When a parent pulls up the half-sheet to check "grab four 35cm green tubes for this step," **the upper 3D viewport is not dimmed or locked**—you can still orbit the model with one finger to check port directions. The sheet's live height feeds dynamically into the renderer's `viewportInsets.bottom`, smoothly shifting the climbing frame up so it stays centered in the visible upper half.

### 2. One-Handed Thumb Zone & Pure Dynamic Container Layout

Second, we reorganized controls around one-handed ergonomics. The highest-frequency actions—Previous, Play, Replay, Next, and the step pill—anchor along the bottom thumb zone. The wide three-button speed selector collapses into a single `36pt` cycling pill, giving horizontal breathing room back to the scrubber. Every interactive control maintains at least **`44 × 44 pt`** Apple HIG touch targets, and `preferredScreenEdgesDeferringSystemGestures` prevents dragging the scrubber from accidentally swiping home.

Under the hood, we enforced a strict layout rule: **zero checks on `userInterfaceIdiom` and zero reads of `UIScreen.main` across the entire codebase**. Every frame calculation is a pure function of container bounds, `traitCollection` size classes, safe areas, and `reservedRegions`. Whether on a narrow portrait phone, landscape, iPad Split View, or a foldable screen, the bottom bar and viewport adapt smoothly without jumping between one and two rows when a step has more parts.

### 3. Translucent Finished-Model Ghost Overlay Starting at Step 1

The third fix came straight from building on a real phone: on a 6-inch screen, when Step 1 shows only four base tubes zoomed in to inspect a connector, it's surprisingly easy to lose your bearings and forget whether the slide will end up facing the couch or the wall.

Starting at Step 1, we now overlay a subtle **translucent ghost outline of the finished structure** around the solid active parts. Without constantly zooming out to the overview, you can tell immediately which way the slide exit and upper deck will face.

![iPhone compact portrait layout with single-row top bar, finished-model ghost reference, and dark aluminum-core 2.2x macro loupe](/images/posts/qframe3d-ep09-iphone-compact-workbench.png)

## 2. Offline Apple Vision Air Gestures: Restraint and Living-Room False-Trigger Defense

Even after the UI fits cleanly on a small screen, there is one awkward living-room moment every builder knows: your left hand is holding a tube inside a T-connector, your right hand has the wrench ready to tighten a lock screw, and you aren't sure which way a side double-clamp should face. Reaching over to tap the phone propped on the mat risks the frame collapsing—and leaves dusty fingerprints across the glass.

Using iOS's native **`Vision` hand pose framework (`VNDetectHumanHandPoseRequest`)**, we built a 100% on-device offline air-gesture controller: each front-camera frame is inferred in an in-memory buffer and discarded immediately—zero frames saved, zero data uploaded. Getting from "it recognizes hands" to "you can leave it on in a living room without going crazy" came down to restraint and anti-false-trigger design.

### 1. Dropping Subtle Pinches for Five High-Contrast Macro Poses

Early on, it was tempting to mimic spatial-headset gestures like thumb-index pinch to step forward or a wave to flip pages. Two real tests with the phone propped a meter away at a low angle on the floor exposed the flaw immediately: when you're holding parts at an oblique distance, subtle pinches get occluded by your own palm and confidence scores jitter wildly; meanwhile, a wave gesture fires three false steps every time you reach over to the parts bin for a tube.

So we cut every fine finger gesture and kept only **5 high-contrast macro poses** that read reliably from across the mat and match our desktop web version:
- **Single-hand fist drag**: smoothly orbit the 3D view; open your hand to stop.
- **Two-finger peace sign (✌️) drag**: index and middle fingers extended, others curled, to pan the model.
- **Two-hand fist spread / pinch**: pull fists apart to zoom in, bring them together to zoom out.
- **Thumb left / right point**: four fingers curled, thumb held clearly horizontal left or right to step backward or forward.
- **Single index finger steady hold**: fill the circular progress ring to replay or pause the current step animation.

An **open five-finger palm** is strictly defined as idle/release—when you open your hands to pick up or set down tubes, the 3D view doesn't budge.

![Native on-device offline Vision air-gesture quick reference, live recognition state, and sensitivity tuning panel](/images/posts/qframe3d-ep09-vision-air-gestures.png)

### 2. Multi-Frame Confidence Windows, Cooldown Locks, and Frame-Rate Throttling

To survive kids running past the camera and hour-long building sessions without overheating the phone, the state machine enforces three guards:

1. **Multi-frame sliding confidence window**: a single frame crossing the threshold never fires an action. Key joint confidence must stay above threshold across consecutive frames for the full hold duration, filtering out fleeting motion when a child dashes through the background.
2. **Mutually exclusive states & cooldown locks**: continuous drag states (orbit / pan / zoom) and discrete triggers (step / replay) are strictly mutually exclusive, so orbiting never triggers an accidental step jump. Every step change immediately enters a mandatory cooldown lock to prevent double-skipping.
3. **Camera throttling & background suspension**: rather than letting front-camera inference fight SceneKit at 60fps, air gestures run only on demand with frame subsampling and drop-when-busy queuing. Opening the full-screen BOM sheet or backgrounding the app suspends the camera immediately, keeping the phone cool even through an hour-long build.

## 3. Balancing 530+ Models via Incremental Cloud Sync with a 4.5 MB Offline Binary

As we added new custom models every week, the library grew past **530+ designs**. Moving everything online would ruin the native app's best trait—instant offline launch. Waiting on an App Store review for every weekly drop wouldn't keep up either.

We landed on **"full base catalog bundled + static incremental sync + offline fallback cache"**: nearly 500 base blueprints pack tightly alongside the native binary so the `.ipa` stays around **`4.5 MB`** and opens with zero latency in airplane mode right after install. New weekly additions sync silently when idle via a lightweight static manifest (`catalog.json`), verified with **`SHA-256` hashes** before atomically updating the local persistent cache. On flaky networks, it silently falls back to the last verified snapshot without ever interrupting someone mid-build with an error dialog.

## 4. Closing Thoughts

Going from the initial iPad release to the Universal `v1.3` series across iPhone, iPad, and Apple Silicon Mac reinforced one simple lesson: **great multi-device native software never forces one layout onto every screen—it respects where each device actually sits in the physical world.**

An iPad propped on a table invites two-handed browsing; a phone pulled from a pocket needs core controls under one thumb; and when both hands are occupied with tubes and a wrench, a quietly throttled front camera on the floor mat can lend a hand. Sanding down those small physical frictions one by one is still the most rewarding part of native client engineering.

---

> *Try the browser 3D step-by-step workbench at [qframe3d.com](https://qframe3d.com/) (now with 13 permanently free full guides and no-login Step 1 previews across all 530+ models), or search **QFrame 3D** on the App Store (available globally outside mainland China) for the Universal iPhone & iPad app. You can also find me on [X (@DongAnyuan)](https://x.com/DongAnyuan) to talk client and 3D UX engineering.*
>
> *Independent third-party notice: QFrame 3D is an independent third-party software tool compatible with QUADRO® modular climbing frames. It is not affiliated with, sponsored by, or endorsed by QUADRO, and does not sell physical toys or parts.*
