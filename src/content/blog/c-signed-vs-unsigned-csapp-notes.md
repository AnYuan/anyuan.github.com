---
title: "Signed vs. Unsigned in C — CS:APP"
date: 2013-08-08T11:18:30Z
description: "《深入理解计算机系统》（CS:APP）笔记：解析 C 语言中 signed 与 unsigned 混合运算及关系比较时的隐式无符号转换规则和反直觉结果。"
category: "技术"
tags: ["C", "读书笔记"]
legacyPath: "/2013/08/08/signed-vs-unsigned-in-C-CS-APP/"
draft: false
---

> 注：本文写于 2013 年，为《深入理解计算机系统》（*CS:APP*）关于 C 语言有符号数与无符号数混合运算的读书摘录，内容经勘误与排版整理后归档保留。

Some of the peculiar behavior arises due to C's handling of expressions containing combinations of `signed` and `unsigned` quantities. **When an operation is performed where one operand is signed and the other is unsigned, C implicitly casts the signed argument to unsigned and performs the operations assuming the numbers are nonnegative.** As we will see, this convention makes little difference for standard arithmetic operations, but it leads to nonintuitive results for relational operators such as `<` and `>`.

Consider the comparison `-1 < 0U`. Since the second operand is unsigned, the first one is implicitly cast to unsigned, and hence the expression is equivalent to the comparison `4294967295U < 0U`, which of course is false.
