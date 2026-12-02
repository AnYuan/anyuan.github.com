---
title: "Floating Point in C — CS:APP"
date: 2013-08-08T13:21:01Z
description: "《深入理解计算机系统》（CS:APP）C 语言浮点数章节笔记：总结 IEEE 浮点类型、舍入模式、特殊值（INFINITY 与 NaN）、long double 及整型与浮点类型转换规则。"
category: "技术"
tags: ["C", "读书笔记"]
legacyPath: "/2013/08/08/Floating-Point-in-C-CS-APP/"
draft: false
---

> 注：本文写于 2013 年，为《深入理解计算机系统》（*CS:APP*）关于 C 语言浮点数与类型转换的读书摘录，内容经勘误与排版整理后归档保留。

All versions of C provide two different floating-point data types: `float` and `double`. On machines that support IEEE floating point, these data types correspond to single- and double-precision floating point. In addition, the machines use the round-to-even rounding mode. Unfortunately, since the C standards do not require the machine to use IEEE floating point, there are no standard methods to change the rounding mode or to get special values such as `-0`, `+∞`, `-∞`, or `NaN`.

Most systems provide a combination of include (`.h`) files and procedure libraries to provide access to these features, but the details vary from one system to another. For example, the GNU compiler GCC defines program constants `INFINITY` and `NAN` when the following sequence occurs in the program file:

```c
#define _GNU_SOURCE 1
#include <math.h>
```

More recent versions of C, including ISO C99, include a third floating-point data type, `long double`. For many machines and compilers, this data type is equivalent to the `double` data type. For Intel-compatible machines, however, GCC implements this data type using an 80-bit "extended precision" format, providing a much larger range and precision than does the standard 64-bit format.

## Casting Between `int`, `float`, and `double`

**When casting values between `int`, `float`, and `double` formats, the program changes the numeric values and the bit representations as follows (assuming a 32-bit `int`):**

- From `int` to `float`, the number cannot overflow, but it may be rounded.
- From `int` or `float` to `double`, the exact numeric value can be preserved because `double` has both greater range (i.e., the range of representable values), as well as greater precision (i.e., the number of significant bits).
- From `double` to `float`, the value can overflow to `+∞` or `-∞`, since the range is smaller. Otherwise, it may be rounded, because the precision is smaller.
- From `float` or `double` to `int`, the value will be rounded toward zero. For example, `1.999` will be converted to `1`, while `-1.999` will be converted to `-1`. Furthermore, the value may overflow. The C standards do not specify a fixed result for this case. Intel-compatible microprocessors designate the bit pattern `[10...00]` as an integer indefinite value. Any conversion from floating point to integer that cannot assign a reasonable integer approximation yields this value. Thus, the expression `(int) +1e10` yields `-2147483648`, generating a negative value from a positive one.
