---
title: "iOS 消息传递过程解析"
date: 2013-12-08T12:15:30Z
description: "梳理 Objective-C 中 objc_msgSend 的完整消息传递与动态转发流程，涵盖方法缓存查找、继承链检索及三层消息转发机制。"
category: "技术"
tags: ["iOS", "Objective-C"]
legacyPath: "/2013/12/08/iOS-消息传递过程解析/"
draft: false
---

> 注：本文写于 2013 年，文中提及的 Mac OS X 垃圾回收（GC）机制现已废弃，现代 iOS/macOS 均采用 ARC，内容经勘误与排版整理后归档保留。

在 iOS 中调用一个方法，其实是调用一个方法实现的函数指针，并传给它对象实例指针、一个 Selector 以及函数用到的参数。在 Objective-C 中，每一个方法调用其实都会转换成调用 `objc_msgSend` 方法。

`objc_msgSend` 的调用过程如下：

0. 首先检查消息接收对象是否为 `nil`。如果消息接收对象为 `nil`，则触发 `nil-handler`，默认的 `nil-handler` 什么都不做。
1. 在垃圾回收环境（Mac OS X）中，检查是否调用了 `retain`、`release`、`autorelease`、`retainCount`。如果是，就直接返回 `self`。这就意味着在垃圾回收机制中，`retainCount` 返回的是 `self`，此时调用 `retainCount` 就会产生无限循环。
2. 检查 `class` 的缓存中是否有该方法的实现，如果有，直接调用。
3. 检查当前类的方法列表中是否有该方法，如果有，就调用其实现。
4. 查看父类中是否有该方法实现，如果没有再查找父类的父类中有没有实现；如果找到了，就调用。
5. 调用 `resolveInstanceMethod:`（或者 `resolveClassMethod:`）。如果返回 `YES`，则重新查找并调用该方法——此时对象已经有了该方法的实现，因为内部会调用 `class_addMethod`。
6. 调用 `forwardingTargetForSelector:`。如果返回非 `nil` 对象，则对返回的对象发送消息。此处不能返回 `self`，否则会进入无限循环。
7. 调用 `methodSignatureForSelector:`，如果返回非 `nil`，则创建一个 `NSInvocation` 并将这个 `NSInvocation` 传递给 `forwardInvocation:`。
8. 调用 `doesNotRecognizeSelector:`，其默认实现就是抛出一个异常。
