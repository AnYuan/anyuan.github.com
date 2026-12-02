---
title: "PhoneGap + jQuery iOS 画面跳转闪烁问题解决"
date: 2012-05-29T13:50:42Z
description: "记录在 PhoneGap 与 jQuery Mobile 开发的 iOS 应用中，通过调整 CSS 样式并移除固定定位属性解决页面跳转闪烁问题的方法。"
category: "技术"
tags: ["iOS", "PhoneGap"]
legacyPath: "/2012/05/29/phonegap-jquery-iOS画面跳转闪烁问题解决/"
draft: false
---

> 注：本文写于 2012 年，文中涉及的 PhoneGap 与 jQuery Mobile 相关方案已较早期，内容经整理润色后归档保留。

在 HTML 所引用的 CSS 中加入以下样式：

```css
.ui-mobile,
.ui-mobile .ui-page,
.ui-mobile [data-role="page"],
.ui-mobile [data-role="dialog"],
.ui-page,
.ui-mobile .ui-page-active {
  overflow: hidden;
  -webkit-backface-visibility: hidden;
}

.ui-header {
  position: fixed;
  z-index: 10;
  top: 0;
  width: 100%;
  padding: 0 0;
}

.ui-content {
  padding-top: 57px;
  padding-bottom: 54px;
  overflow: auto;
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
}

.ui-footer {
  position: fixed;
  z-index: 10;
  bottom: 0;
  width: 100%;
}
```

同时将页面中 `header` 和 `footer` 上的 `data-position="fixed"` 属性去掉。
