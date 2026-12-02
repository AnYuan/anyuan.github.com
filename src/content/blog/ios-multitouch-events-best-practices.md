---
title: "Best Practices for Handling Multitouch Events"
date: 2014-12-01T08:27:32Z
description: "整理 UIKit 多点触控（Multitouch）事件处理的最佳实践，包括取消事件的状态恢复、不同基类下 touches 方法的覆写与父类调用规范、事件转发原则以及高分屏半点坐标精度保留。"
category: "技术"
tags: ["iOS"]
legacyPath: "/2014/12/01/Best-Practices-for-Handling-Multitouch-Events/"
draft: false
---

> Note: Written in 2014, this post summarizes Apple's early UIKit multitouch event-handling guidelines (referencing the 320x480 / 640x960 Retina era). Archived with minor formatting fixes.

* **Always implement the event cancellation methods.**

  In your implementation, restore the state of a view to what it was before the current multitouch sequence. If you don't, your view could be left in an inconsistent state, or in some cases, another view could receive the cancellation message.

* **If you handle events in a subclass of `UIView`, `UIViewController`, or `UIResponder`:**
  * Implement all of the event handling methods, even if your implementations of those methods do nothing.
  * Do not call the superclass implementation of the methods.

* **If you handle events in a subclass of any other UIKit responder class:**
  * You do not have to implement all of the event handling methods.
  * In the methods you do implement, be sure to call the superclass implementation. For example, `[super touchesBegan:touches withEvent:event]`.

* **Do not forward events to other responder objects of the UIKit framework.**

  Instead, forward events to instances of your own subclasses of `UIView`. Additionally, make sure these responder objects are aware that event forwarding is taking place and that they can receive touches that are not bound to them.

* **Do not explicitly send events up the responder chain through the `nextResponder` method**; instead, invoke the superclass implementation and let UIKit handle responder-chain traversal.

* **Do not use round-to-integer code in your touch handling because you lose precision.**

  iOS reports touches in a 320x480 coordinate space to maintain source compatibility. However, on high-resolution devices, the resolution is actually twice as high in each dimension (640x960), which means that touches can land on half-point boundaries on high-resolution devices. On older devices, touches land only on full-point boundaries.
