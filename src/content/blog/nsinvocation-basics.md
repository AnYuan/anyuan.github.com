---
title: "NSInvocation 简单用法"
date: 2013-03-12T09:17:51Z
description: "介绍 Objective-C 中 NSInvocation 的基本用法、参数索引规则（target 与 selector 分别占用 0 和 1）以及性能与复用特性。"
category: "技术"
tags: ["iOS", "Objective-C"]
legacyPath: "/2013/03/12/NSInvocation简单用法/"
draft: false
---

```objc
NSMutableSet *set = [NSMutableSet set];
NSString *stuff = @"Stuff";
SEL selector = @selector(addObject:);
NSMethodSignature *sig = [set methodSignatureForSelector:selector];

NSInvocation *invocation = [NSInvocation invocationWithMethodSignature:sig];
[invocation setTarget:set];
[invocation setSelector:selector];
// 将第一个参数放在 index 2
[invocation setArgument:&stuff atIndex:2];
[invocation invoke];
```

其中，`index 0` 是 `target`（`self`），`index 1` 是 `selector`（`_cmd`）。需要注意的是，`setArgument:atIndex:` 传递的是参数变量的指针（`&stuff`），而不是变量本身。

`NSInvocation` 很灵活，但调用开销相对较高。创建一个 `NSInvocation` 实例比直接调用方法会慢很多；不过执行已有实例的开销较低，并且 `NSInvocation` 是可以复用的。
