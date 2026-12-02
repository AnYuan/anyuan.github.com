---
title: "iOS KVO（Key-Value Observing）总结"
date: 2013-10-29T03:19:27Z
description: "总结 iOS 中 KVO（Key-Value Observing）的基本用法，对比其与 NSNotificationCenter 的差异，并整理观察者注册、接收通知及安全移除的方法。"
category: "技术"
tags: ["iOS", "Objective-C"]
legacyPath: "/2013/10/29/iOS-KVO-Key-Value-Observing-总结/"
draft: false
---

> 注：本文写于 2013 年，文中涉及的早期 Objective-C 实践与 KVO 移除异常处理方式仅作历史记录，内容经整理润色后归档保留。

KVO（Key-Value Observing）允许观察者对被观察对象的特定属性进行监听。当被观察对象的对应属性值发生更改时，系统会触发观察者的 `observeValueForKeyPath:(NSString *)keyPath ofObject:(id)object change:(NSDictionary *)change context:(void *)context` 方法。

KVO 与 `NSNotificationCenter` 有很多相似的地方。使用 KVO 时，首先需要给被观察对象添加观察者，即调用 `addObserver:forKeyPath:options:context:`；取消观察时，则调用 `removeObserver:forKeyPath:context:`（或 `removeObserver:forKeyPath:`）。

KVO 与 `NSNotificationCenter` 不同的是，你不需要手动去触发通知。另外，在没有观察者的情况下，通知中心的广播依然会发出；而 KVO 则只会在存在观察者对象的情况下才会执行回调方法。这使得 KVO 在某些对性能要求很高的场景下是一个很好的选择。

## 注册观察者

```objc
- (void)registerAsObserver {
    [object addObserver:inspector
             forKeyPath:@"someProperty"
                options:NSKeyValueObservingOptionNew
                context:NULL];
}
```

## 接收通知

```objc
- (void)observeValueForKeyPath:(NSString *)keyPath
                      ofObject:(id)object
                        change:(NSDictionary *)change
                       context:(void *)context {
    if (someCondition) {
        // do something
    }

    /*
     * Be sure to call the superclass's implementation
     * if it implements it.
     * NSObject does not implement the method.
     */
    [super observeValueForKeyPath:keyPath
                         ofObject:object
                           change:change
                          context:context];
}
```

## 取消观察者

```objc
- (void)unregisterForChangeNotification {
    [observedObject removeObserver:inspector forKeyPath:@"someProperty"];
}
```

## 检查与安全移除观察者

关于如何查看一个对象当前是否有观察者，网上查了一下，可以使用 `[object observationInfo]` 方法；如果没有观察者，它会返回 `nil`。

此外，对对象删除观察者时还可以用 `@try / @catch` 来防止重复移除或对未注册观察者的对象调用移除方法而造成程序崩溃：

```objc
@try {
    [object removeObserver:inspector forKeyPath:@"someProperty"];
} @catch (NSException *e) {
}
```
