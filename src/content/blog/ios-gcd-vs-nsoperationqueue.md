---
title: "iOS GCD 与 NSOperationQueue 对比"
date: 2013-11-26T08:56:44Z
description: "简要对比 iOS 中 GCD 与 NSOperationQueue 在抽象层级、执行顺序、任务依赖、KVO 支持及性能开销等方面的差异。"
category: "技术"
tags: ["iOS", "Objective-C"]
legacyPath: "/2013/11/26/iOS-GCD-与-NSOperationQueue对比/"
draft: false
---

> 注：本文写于 2013 年，记录了早期 iOS 多线程方案中 GCD 与 `NSOperationQueue` 的对比笔记，内容经排版润色后归档保留。

- `NSOperationQueue` 是在 GCD 基础上实现的，只不过是 GCD 更高一层的抽象。
- GCD 只支持 FIFO 的队列，而 `NSOperationQueue` 可以调整队列中任务的执行顺序（通过调整权重）。
- `NSOperationQueue` 可以在 Operation 间设置依赖关系，而 GCD 不可以。如果一个 Operation 依赖另一个 Operation 所产生的数据的话，你可以设置一个 Operation 依赖于另一个 Operation 来实现；`NSOperationQueue` 可以根据依赖关系，以正确的顺序执行队列中的 Operation。
- `NSOperationQueue` 支持 KVO，这就意味着你可以观察任务的状态属性。

以上几点并不是说在任何处理多任务时都一定要选择 `NSOperationQueue`，因为 `NSOperationQueue` 在执行速度上会比 GCD 慢。
