---
title: "iOS 中英文字符集"
date: 2013-06-03T06:53:05Z
description: "收集整理 Objective-C 中构建中英文 NSCharacterSet、使用正则表达式校验中文字符以及拦截 UITextField 连续空格输入的代码片段。"
category: "技术"
tags: ["iOS", "Objective-C"]
legacyPath: "/2013/06/03/iOS-中文英文字符集/"
draft: false
---

> 注：本文写于 2013 年，记录了早期 iOS（Objective-C）开发中的字符集与输入校验代码片段，内容经勘误与排版整理后归档保留。

## 构建中英文字符集

通过 `NSMutableCharacterSet` 将基本汉字 Unicode 范围（`0x4E00`–`0x9FA5`）与英文字母加入字符集：

```objc
+ (NSCharacterSet *)chineseAndEngSet
{
    static NSCharacterSet *chineseAndEngSet = nil;
    if (chineseAndEngSet == nil) {
        NSMutableCharacterSet *aCharacterSet = [[NSMutableCharacterSet alloc] init];

        NSRange chineseRange;
        chineseRange.location = 0x4e00;
        chineseRange.length = 0x9fa5 - 0x4e00 + 1;
        [aCharacterSet addCharactersInRange:chineseRange];
        [aCharacterSet addCharactersInString:@"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"];
        chineseAndEngSet = [aCharacterSet copy];
    }
    return chineseAndEngSet;
}
```

## 正则表达式验证中文字符

匹配中文字符（包含繁体中文）的正则表达式：`^[\u4E00-\u9FA5]+$`。

```objc
- (BOOL)validateInputWithString:(NSString *)aString
{
    NSString * const regularExpression = @"^[\u4E00-\u9FA5]+$";
    NSError *error = nil;
    NSRegularExpression *regex = [NSRegularExpression regularExpressionWithPattern:regularExpression
                                                                           options:NSRegularExpressionCaseInsensitive
                                                                             error:&error];
    if (error) {
        NSLog(@"error %@", error);
        return NO;
    }

    NSUInteger numberOfMatches = [regex numberOfMatchesInString:aString
                                                        options:0
                                                          range:NSMakeRange(0, [aString length])];
    return numberOfMatches > 0;
}
```

## 判断并拦截双空格输入

在 `UITextFieldDelegate` 中判断前一个字符与当前输入字符是否同为空白字符，避免连续输入空格：

```objc
- (BOOL)textField:(UITextField *)textField shouldChangeCharactersInRange:(NSRange)range replacementString:(NSString *)string
{
    // Check for double space
    return !(range.location > 0 &&
             [string length] > 0 &&
             [[NSCharacterSet whitespaceCharacterSet] characterIsMember:[string characterAtIndex:0]] &&
             [[NSCharacterSet whitespaceCharacterSet] characterIsMember:[[textField text] characterAtIndex:range.location - 1]]);
}
```
