---
title: "NSAutoreleasePool 实现原理"
date: 2014-12-10T08:16:30Z
description: "参考 Mike Ash 的《Let's Build NSAutoreleasePool》梳理 NSAutoreleasePool 的底层原理，解释线程栈式自动释放池的管理机制、嵌套销毁行为及跨线程传递对象时的注意事项。"
category: "技术"
tags: ["iOS", "Objective-C"]
legacyPath: "/2014/12/10/NSAutoreleasePool-实现原理/"
draft: false
---

> 注：本文写于 2014 年，基于 Mike Ash 的《Let's Build NSAutoreleasePool》梳理了早期手动内存管理（MRC）时期 `NSAutoreleasePool` 的原理模型，内容经整理润色后归档保留。

## 概述

`autorelease` 是 `NSObject` 的一个实例方法，它是通过调用 `[NSAutoreleasePool addObject:self]` 来把对象添加到自动释放池中的；因为 `addObject:` 是一个类方法，所以内部需要定位当前活跃的释放池实例，才能知道把对象添加到哪一个 `NSAutoreleasePool` 中。

`NSAutoreleasePool` 实例是保存在每一个线程各自的栈（stack）中的：当一个新的 pool 被创建时，它就会进栈；当一个 pool 被销毁时，它就出栈。在调用 `NSAutoreleasePool` 的类方法时，会从当前线程的栈顶取出最上层的 pool 对象作为当前 pool。

找到对应的 pool 后，便会调用它的 `addObject:` 实例方法，把对象添加到 pool 中；实际上，这是把对象放进该 pool 内部维护的一个可变数组里。

当 pool 被销毁时，它会遍历可变数组中的所有对象，并逐一发送 `release` 消息。此外还有一点需要注意：如果一个 pool 被销毁时它并不是栈顶的 pool，那么该 pool 之上的所有 pool 也会一并被销毁。

## 总结

- 没有任何方法可以判断一个对象是否已经被调用过 `autorelease`。
- 如果一个对象被 `autorelease` 两次，它就会被两次添加到 pool 中；当 pool 销毁时，该对象也会收到两次 `release` 消息。
- 加入自动释放池的对象，会在当前自动释放池被释放时一起释放；而 pool 只有当代码显式销毁它时才会被释放。
- 如果在一个线程上 `autorelease` 了一个对象并将它传递给另一个线程，系统不会对此做任何特殊处理。当第一个线程上的自动释放池被销毁时，该对象依然会被 `release`，无论它在新线程上正发生什么。如果需要在新线程中继续保留这个对象，就必须在跨线程传递之前先 `retain` 它。

## 参考链接

- [Mike Ash: Friday Q&A 2011-09-02: Let's Build NSAutoreleasePool](http://www.mikeash.com/pyblog/friday-qa-2011-09-02-lets-build-nsautoreleasepool.html)
