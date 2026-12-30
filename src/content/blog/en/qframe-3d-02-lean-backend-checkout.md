---
title: "A Minimum Viable Production Architecture for an Indie Product: SQLite, 1-Step Checkout, and a Pre-Launch Security Audit"
date: 2026-12-10T10:00:00+08:00
description: "Moving QFrame 3D from a client-side demo to a paid production service: a lean single-node Node.js + SQLite WAL backend, a 1-step no-pre-login checkout flow with strict account-takeover guards, and an independent read-only security audit before launch."
category: "技术"
tags: ["QFrame 3D", "Architecture", "SQLite", "Indie Dev"]
lang: en
translationKey: qframe-3d-02-lean-backend-checkout
draft: false
---

This is the second post in *Building QFrame 3D from 0 to 1*. In the first post, I got local `.qdf` parsing and a deadlock-free 3D workbench running in the browser by late November. Still, between a neat demo and a live product you can confidently charge real users for sits a whole layer of production infrastructure, payments, and security boundaries.

## 1. From Local Demo to Live Service: Start by Subtracting

One of the easiest traps for an indie developer at the start is preparing infrastructure for a million concurrent users on day one: message queues, standalone auth microservices, container orchestration, managed database clusters—until half your energy goes into config debugging and monthly cloud bills before a single user has validated the product.

For QFrame 3D's first production environment, I went the opposite direction: the frontend stays a lightweight static build, and the backend is a single cloud VPS running **Nginx + a native Node.js HTTP server + SQLite WAL**.

Picking single-node **SQLite WAL (Write-Ahead Logging)** over a managed PostgreSQL cluster came down to three plain reasons:

1. **A crystal-clear read/write profile**: 99% of traffic reads static pages, model catalogs, and tiny entitlement checks. Writes happen only for login OTPs, order redemptions, and device bindings—very low write concurrency, and WAL mode keeps reads completely non-blocking during writes.
2. **Minimal ops surface and predictable cost**: no connection pool jitters, no cross-AZ database latency, no surprise database bill, and the entire server boundary fits in your head.
3. **Backups tested against a live process**: single-node doesn't mean sloppy. We wrote a daily UTC-rotated online WAL backup script and tested hot backups plus graceful `SIGTERM` shutdowns directly against a running server process in integration tests, ensuring clean restores whenever we need to migrate or roll back.

## 2. Lightweight Accounts & Multi-Device Access: Passwordless, Low-Friction, Fail-Closed

A parent's workflow is predictable: browse and pick a build on a laptop or phone, pay, then prop a tablet up on the living room mat to assemble it. Asking for usernames and complex passwords kills conversion at step zero.

So I kept accounts as thin as possible—**passwordless 6-digit email one-time codes (OTP)** paired with strict `HttpOnly`, `Secure`, `SameSite` session and device cookies, allowing up to **3 devices per account** to cover a family's phone, tablet, and laptop.

For entitlement checks, we drew a strict **fail-closed** red line: **never trust browser `localStorage` to unlock paid steps.** The UI unlocks only after explicit server verification; on network errors or expired sessions, it falls back conservatively, putting anti-bypass integrity and state consistency first.

Pricing tiers stay simple too: 6 permanently free full guides plus Step 0 preview for any `.qdf` file; paid options cover single-model unlock, an annual pass (non-auto-renewing), and a lifetime family pass, with a 48-hour full-credit upgrade path from a single model so nobody worries about picking the wrong tier.

## 3. Three Iterations of the Checkout Flow

Getting from "we can accept money" to "as little checkout friction as possible" took three iterations:

```text
v1 (MVP): Manual code issue → copy HMAC activation code → redeem on site
v2 (Global MoR): Pick tier → email OTP login → Creem checkout → return & unlock
v3 (1-Step Direct): Pick tier → jump straight to Creem checkout (enter email & pay) → return, auto-create account & instant unlock
```

**v1 was an offline HMAC-SHA256 activation code MVP.** Early on, signed activation codes let me validate domestic willingness to pay quickly, yet copy-pasting long codes on mobile felt clunky and couldn't scale to global currencies.

**v2 integrated Creem as Merchant of Record**, standardizing on USD pricing (early-bird `$9.99` single / `$29.99` annual / `$49.99` lifetime; planned regular `$12.99` / `$39.99` / `$59.99`) so cards, Alipay, Apple Pay, and Google Pay worked out of the box without incorporating an overseas entity first. The Chinese site displays transparent RMB reference prices from a daily cached exchange rate, with zero auto-renewal traps and no leftover activation-code clutter.

After watching the funnel for a week, one clear bottleneck stood out: **before paying, users still had to run a gauntlet of "enter email → wait for OTP → log in → go to checkout."** Many parents just wanted a blueprint open in 30 seconds and dropped off mid-flow.

That led to **v3 frictionless 1-step checkout** (inspired by ShipFast): tapping Buy on a model or pricing page jumps straight to Creem's hosted checkout, where the user enters their email and pays in one shot (card, Alipay, Apple Pay / Google Pay). On redirect back to our site, both the webhook and an active lookup run an atomic redemption transaction; if the email is brand new, a single-use `HttpOnly` claim token automatically creates the account and unlocks access on the spot.

![QFrame 3D model catalog and lightweight entitlement entry](/images/posts/qframe3d-ep02-library-entitlement.png)

One critical security detail sits inside that flow: **a brand-new email may auto-create and log in immediately, whereas an existing email must never receive an unverified session cookie.** If typing any existing user's email at checkout automatically signed the browser into their account, anyone could hijack an account with a single purchase. Inside the atomic transaction, we enforce a hard split: only first-time claim of a newly created account issues a short-lived session without OTP; if the email already belongs to an existing account, the new entitlement attaches safely to the database, while the browser must still complete email OTP verification before syncing access. Between convenience and preventing account takeover, that line never bends.

## 4. An Independent Read-Only Security Audit Before Launch

Before opening the floodgates to public traffic and real payments, I hit the brakes and ran a **full-repository read-only security audit**—handing the codebase to an independent perspective that wasn't involved in daily feature work to hunt down blind spots locally instead of hotfixing incidents in production.

That pass caught several edge cases that are easy to miss during fast iteration, hardening four lines of defense:

1. **Local `.qdf` import namespace isolation & parser caps**: early frontend code keyed cache entries by model ID, meaning a custom uploaded filename colliding with an official paid model ID could confuse entitlement state. We isolated local imports into a dedicated namespace and enforced hard caps on file size, line count, entity count, and invalid floating-point values.
2. **OTP rate-limiting & email normalization**: split daily OTP budgets between registered and unregistered emails so random abuse can't exhaust the global pool and lock out real customers; preserved the most recent valid code within the resend window so impatient double-clicks don't invalidate the email that just arrived; and normalized email aliases to close unlimited-trial loopholes.
3. **Model proxy allowlists, single-flight deduplication & IPv6 `/64` buckets**: added allowlist validation, concurrent single-flight deduplication, and negative caching for invalid paths on model fetch and redemption endpoints; grouped IPv6 rate limits by `/64` subnet rather than single address so attackers can't rotate addresses inside one allocation to bypass thresholds.
4. **Strict browser security headers & hardened admin sessions**: tightened CSP headers across static and dynamic pages to lock down script and asset origins, and moved admin credentials out of frontend `sessionStorage` into short-lived `HttpOnly` sessions so sensitive tokens never sit in script-readable storage.

Once all four layers and concurrent end-to-end tests turned green, I finally felt ready to put real users and real cards through the system.

## 5. Milestone Wrap-Up

Looking back, phase-one backend and monetization engineering for an indie product boils down to two rules: **skip every piece of middleware you don't truly need, and never compromise a single millimeter on security or data consistency.**

With single-node SQLite, global 1-step checkout, and our security baseline locked in, I could finally return to the part that actually separates a good product from a forgettable one—turning 3D assembly instructions from "you can spin it around" into "a parent kneeling on the living room floor can build it right the first time." Next post: UX polish and the visual redesign.

---

> *Note: QFrame 3D currently offers 6 permanently free full guides, full catalog previews, and local `.qdf` inspection at [qframe3d.com](https://qframe3d.com/).*
>
> *Independent third-party notice: QFrame 3D is an independent third-party software tool compatible with QUADRO® modular climbing frames. It is not affiliated with, sponsored by, or endorsed by QUADRO, and does not sell physical toys or parts.*
