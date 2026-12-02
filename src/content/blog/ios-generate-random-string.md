---
title: "iOS 产生随机字符串"
date: 2013-01-18T08:54:39Z
description: "使用 C 字符数组与 arc4random_uniform 在 Objective-C 中生成指定长度随机大写字母字符串的简短片段。"
category: "技术"
tags: ["iOS", "Objective-C"]
legacyPath: "/2013/01/18/iOS产生随机字符串/"
draft: false
---

在 Objective-C 中，可以使用 `arc4random_uniform` 生成指定长度（`NUMBER_OF_CHARS`）的随机大写字母字符串：

```objc
char data[NUMBER_OF_CHARS];
for (int x = 0; x < NUMBER_OF_CHARS; x++) {
    data[x] = (char)('A' + arc4random_uniform(26));
}
return [[NSString alloc] initWithBytes:data length:NUMBER_OF_CHARS encoding:NSUTF8StringEncoding];
```
