---
title: "iOS 7 - 9 新特性总结"
date: 2015-09-13T08:29:53Z
description: "梳理 iOS 7、iOS 8 与 iOS 9 三个大版本引入的主要系统新特性、核心开发框架及 API 演进要点。"
category: "技术"
tags: ["iOS"]
legacyPath: "/2015/09/13/iOS-7-9-新特性总结/"
draft: false
---

> 注：本文写于 2015 年，梳理了当时 iOS 7 至 iOS 9 的主要系统新特性与框架，部分文档链接与 API 已随苹果系统演进调整，内容经整理润色后归档保留。

## iOS 7

1. [Text Kit](https://developer.apple.com/library/ios/documentation/StringsTextFonts/Conceptual/TextAndWebiPhoneOS/Introduction/Introduction.html#//apple_ref/doc/uid/TP40009542)

   文字排版与富文本渲染相关框架。

2. 多任务

   * 设置 `UIBackgroundModes` 为 `fetch`，用于定期在后台拉取数据。
   * 设置 `UIBackgroundModes` 为 `remote-notification`，通过远程推送触发应用在后台下载内容。

3. `NSURLSession`

   用来替代 `NSURLConnection`，配合多任务后台下载使用。

4. AirDrop

   附近设备间分享传输文件，无需依赖网络连接。

5. 新增 Framework

   * `GameController.framework`：与游戏硬件通信
   * `SpriteKit.framework`：游戏图形渲染与动画
   * `MultipeerConnectivity.framework`：点对点网络通信
   * `JavaScriptCore.framework`：JavaScript 对象的 Objective-C 封装
   * `MediaAccessibility.framework`
   * `SafariServices.framework`：通过代码将 URL 添加到用户 Safari 的阅读列表等

## iOS 8

0. Swift 1.0
1. [App Extension](https://developer.apple.com/library/ios/documentation/General/Conceptual/ExtensibilityPG/index.html#//apple_ref/doc/uid/TP40014214)

   * Share：在系统提供的分享选项中添加自定义入口
   * Action：针对选中内容执行特定操作
   * Today：通知中心的 Widget 小组件
   * Photo Editing：照片编辑扩展
   * Storage Provider：与其他应用共享文件存储位置
   * 自定义键盘

2. [Touch ID](https://developer.apple.com/library/ios/samplecode/KeychainTouchID/Introduction/Intro.html#//apple_ref/doc/uid/TP40014530)
3. Photos Framework
4. AV Audio Engine：对 Core Audio 提供的更上层封装
5. HealthKit Framework
6. HomeKit Framework
7. [Handoff](https://developer.apple.com/library/ios/documentation/UserExperience/Conceptual/Handoff/HandoffFundamentals/HandoffFundamentals.html#//apple_ref/doc/uid/TP40014338)
8. Size Class
9. Metal：替代 OpenGL ES

## iOS 9

0. Swift 2.0：错误处理、Availability 检查、Protocol Extensions 等
1. iPad 多任务
2. watchOS 2
3. UI Test
4. App Thinning
5. Search API：支持搜索 App 内部内容
6. 新系统字体 San Francisco
7. Safari View Controller
8. Contacts Framework
9. 3D Touch
10. Live Photo

## 参考资料

1. [What's New in iOS 7](https://developer.apple.com/library/ios/releasenotes/General/WhatsNewIniOS/Articles/iOS7.html)
2. [What's New in iOS 8](https://developer.apple.com/library/ios/releasenotes/General/WhatsNewIniOS/Articles/iOS8.html#//apple_ref/doc/uid/TP40014205-SW1)
