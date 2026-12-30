---
title: "1,300 Passing Tests, and Our First Web Order Still Dropped: A 5 AM Hotfix and the Mock Illusion"
date: 2026-12-30T09:30:00+08:00
description: "Our first real web payment silently dropped because our hand-written mock assumed a different production mode enum than the payment gateway actually sends—and our return-URL verifier used the wrong secret. After a 5 AM hotfix, a second real order fulfilled automatically three hours later. Here is what went wrong and the four rules I adopted to break the AI mock illusion."
category: "随笔"
tags: ["Engineering", "Indie Dev", "AI Agent"]
lang: en
translationKey: payment-webhook-mock-illusion-and-first-orders
draft: false
---

Just yesterday I posted on X about getting our first iOS purchase from a complete stranger. Early this morning, my own 1,300+ "all green" unit tests taught me a humbling lesson.

Over the past 24 hours, several real purchases came in across QFrame 3D's web and mobile apps. That was great news—both payment loops were finally alive. Except when the very first external web order arrived, the system dropped the ball: **the customer's card was charged, yet their web access never unlocked, and the order stayed stuck in pending status in our database.**

I caught the alert in the early hours, tracked down the root cause, pushed a hotfix to production, and manually granted access to that first web customer. By the time everything settled, it was past 5:40 AM.

Then came the plot twist: **less than three hours after the hotfix went live, the second real web order arrived.** This time, the webhook callback, entitlement grant, and status transition went straight through without a single manual touch.

While the details are still sharp, I want to write down how we nearly botched our very first web order. The bugs themselves were tiny, yet they expose a trap that is becoming far more common now that we rely heavily on AI to write code and tests.

## 1. Why Did Both Safety Nets Fail at the Same Time?

When integrating payments, we followed the textbook playbook and built **two independent safety nets**:

1. **Primary path (asynchronous Webhook)**: after a charge succeeds, the payment gateway sends a signed callback to our server, which verifies the signature and grants access.
2. **Fallback path (post-checkout return verification)**: when the browser redirects back to our site after payment, the frontend passes the return parameters to the server to verify the order immediately in case the webhook is delayed.

In theory, if either path worked, the first order would have gone through smoothly. In reality, the moment live traffic hit production, both doors slammed shut on a completely legitimate order.

Checking the server logs against the official docs revealed two causes that were almost comical:

- **Bug 1 (Webhook & lookup mode enum mismatch)**: in sandbox testing, the gateway's mode field comes back as `"test"`. While writing the code, we assumed by convention that production must be `"live"` and added strict validation—anything other than `"test"` or `"live"` was rejected as an invalid mode. In actual production, the gateway sends **`"prod"`**. A strict guard written to prevent environment mix-ups blocked 100% of real production callbacks.
- **Bug 2 (Wrong key passed to return-URL signature verification)**: per the docs, async webhooks are signed with the Webhook Secret, while browser return parameters are signed with the API Key. We had casually passed the Webhook Secret into the return-URL verifier as well, causing 100% signature verification failures on the fallback path in production.

Fixing both took only a few dozen lines. The real question isn't "how did we mistype two lines?" It is: **with 1,300+ unit tests and 150+ API verification tests turning green on every single commit, why didn't a single test catch two bugs this basic?**

## 2. The Sneakiest Trap in AI Coding: The Self-Written Mock Illusion

Looking back, this kind of bug was actually less likely back when we wrote everything by hand—you used to read payment docs line by line and debug slowly against live logs.

With AI Agents writing integration code, the speed is intoxicating. You hand over a spec, and fifteen minutes later you get back a clean client wrapper, signature verification, an idempotent state machine, and a hundred unit tests. Coverage looks great; CI is solid green.

That is precisely where the trap hides: **when your implementation and your test mocks come from the same unspoken assumption, green tests only prove your code agrees with your own hallucination—not with the outside world.**

Looking back at our test suite, everything was neatly consistent:

- The implementation checked `mode === "live"`.
- The test suite helpfully fabricated a production callback with `mode: "live"`.
- The implementation signed return-URL checks with the Webhook Secret.
- The test suite generated its mock return-URL signatures using the exact same Webhook Secret.

It was like writing your own practice exam before a test, writing the answer key yourself, scoring 100%, and walking into the real exam only to misread Question 1.

Sandbox testing made the illusion even more convincing: because the sandbox value really *was* `"test"`, the entire test loop ran cleanly and gave us a false sense of security. It took our very first paying stranger stepping into production to puncture that bubble.

## 3. Four Non-Negotiable Rules from This Incident

After pushing the hotfix, fulfilling that first order, and watching the second web order clear automatically three hours later, I audited every third-party integration across both web and mobile and locked in four permanent engineering rules:

1. **Never guess external protocol values by convention.**
   For payment gateways, webhooks, OAuth/OIDC, app store receipts, and server notifications, **always treat the latest official documentation's raw schema, exact enum strings, and signing formula as the sole source of truth**. Even if `"live"` feels "obviously" paired with `"test"`, it does not go into code until you see that exact string in the docs.
2. **Mocks must come only from official payloads or sanitized live captures.**
   No more hand-crafting third-party webhook JSON from memory in unit tests. Start with the provider's official example payloads or CLI-triggered fixtures; the moment your first real production request arrives, sanitize it and commit it as a permanent regression fixture to replace any synthetic mock.
3. **Critical payment paths must alert loudly on silent failures.**
   The only reason we caught and fixed this within hours was our pending-order and payment-anomaly alerting. In a checkout flow, the scariest bug isn't a noisy 500 error—it's a verification failure swallowed silently while a paying customer sits stranded. Any signature failure, mode mismatch, or stuck pending order must trigger an immediate alert; never wait for the customer to email you.
4. **Give independent review veto power before merge.**
   For any diff touching billing, authentication, or webhooks, code review must verify two things: every enum and secret references its exact official documentation source, and test fixtures cover real production field variants. If either is missing, reject the PR regardless of how many green checkmarks CI shows.

## 4. Closing Thoughts

During cold start, every small win seems to arrive with a bucket of cold water attached.

Yesterday I was breathing a sigh of relief over our first stranger purchase; before dawn today I was hunched over the keyboard fixing a production drop. Luckily the fix went out fast enough that a new real order verified it before sunrise. Both our web and mobile payment loops are now working end to end, and real—if still modest—orders are starting to trickle in.

After more than a decade of writing code, four letters—`"live"` vs. `"prod"`—still tripped me up. At least I tripped on order number one instead of during a traffic spike. I'm putting this down both as a reminder to myself and as a heads-up for other indie developers shipping global payments with AI at high speed: **all-green tests feel great, but in production, only the official spec and real wire payloads count.**

---

> *I share ongoing indie dev and global launch lessons on [X (@DongAnyuan)](https://x.com/DongAnyuan). Feel free to share the strangest payment or webhook bug you've run into.*
