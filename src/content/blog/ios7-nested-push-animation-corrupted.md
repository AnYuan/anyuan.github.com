---
title: "iOS 7 解决 nested push animation 导致的导航栏异常"
date: 2014-02-19T06:17:53Z
description: "记录 iOS 7 下连续快速 push/pop 视图控制器引发 nested push animation 警告的问题，以及结合 UINavigationControllerDelegate 与 UIGestureRecognizerDelegate 加状态标志位的解决思路。"
category: "技术"
tags: ["iOS"]
legacyPath: "/2014/02/19/iOS7-nested-push-animation-can-result-in-corrupted/"
draft: false
---

> 注：本文写于 2014 年，文中涉及的系统版本（iOS 7）与导航转场处理方式已较早期，内容经整理润色后归档保留。

在 iOS 7 中，开启 push/pop view controller 动画时遇到一个问题：快速连续切换多次后，会在控制台（Console）出现如下警告：

```text
nested push animation can result in corrupted navigation bar multiple warning
Unbalanced calls to begin/end appearance transitions for
```

查阅了一些资料后，找到了如下解决方法：

## 解决思路

### 1. 监听 push/pop 动画结束的回调

利用 `UINavigationControllerDelegate` 代理中的方法：

```objc
- (void)navigationController:(UINavigationController *)navigationController
       didShowViewController:(UIViewController *)viewController
                    animated:(BOOL)animated
```

### 2. 判断手势是否接收触摸事件

利用 `UIGestureRecognizerDelegate` 代理中的方法：

```objc
- (BOOL)gestureRecognizer:(UIGestureRecognizer *)gestureRecognizer
       shouldReceiveTouch:(UITouch *)touch
```

结合以上两个代理方法，并加上一个 `BOOL` 类型的 `flag` 值，即可控制是否触发 pop/push：

- 当动画完成时，将 `flag` 设置为允许 pop/push，`shouldReceiveTouch` 直接返回该 `flag` 值。
- 在处理点击事件时，要注意及时更改 `flag` 值，使其不再接受其他事件，防止在 `flag` 为 `YES` 期间发生多次点击。

## 参考链接

- [Stack Overflow: nested push animation can result in corrupted navigation bar multiple warning](http://stackoverflow.com/questions/11813091/nested-push-animation-can-result-in-corrupted-navigation-bar-multiple-warning)
- [taofengping.com: ios7_barbuttonitem_navigation_gesture](http://www.taofengping.com/2013/12/26/ios7_barbuttonitem_navigation_gesture/)
- [CSDN 博客：相关问题记录（article/12616217）](http://blog.csdn.net/lengshengren/article/details/12616217)
- [Stack Overflow: How to detect when UINavigationController animation has finished](http://stackoverflow.com/questions/10150231/how-to-detect-when-uinavigationcontroller-animation-has-finished)
