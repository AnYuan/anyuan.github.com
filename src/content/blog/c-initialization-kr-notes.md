---
title: "C Initialization — The C Programming Language"
date: 2013-07-20T08:59:37Z
description: "《C 程序设计语言》（K&R）变量与数组初始化笔记：整理外部变量、静态变量、自动变量、寄存器变量以及数组和字符数组的初始化规则。"
category: "技术"
tags: ["C", "读书笔记"]
legacyPath: "/2013/07/20/C-initialization-the-C-programming-language/"
draft: false
---

> 注：本文写于 2013 年，为《C 程序设计语言》（K&R）变量与数组初始化章节的读书摘录（基于 ANSI C 规范），内容经勘误与排版整理后归档保留。

**In the absence of explicit initialization, external and static variables** are guaranteed to be **initialized to zero**; **automatic** and **register** variables have **undefined (i.e., garbage) initial values**.

## Scalar Variables

Scalar variables may be initialized when they are defined, by following the name with an equals sign and an expression:

```c
int x = 1;
char squote = '\'';
long day = 1000L * 60L * 24L; /* milliseconds/day */
```

**For external and static variables, the initializer must be a constant expression; the initialization is done once, conceptually before the program begins execution.**

For automatic and register variables, the initializer is not restricted to being a constant: it may be any expression involving previously defined values, even function calls.

In effect, initializations of automatic variables are just shorthand for assignment statements. Which form to prefer is largely a matter of taste. We have generally used explicit assignments, because initializers in declarations are harder to see and further away from the point of use.

## Arrays

An array may be initialized by following its declaration with a list of initializers enclosed in braces and separated by commas. For example, to initialize an array `days` with the number of days in each month:

```c
int days[] = { 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31 };
```

When the size of the array is omitted, the compiler will compute the length by counting the initializers, of which there are 12 in this case.

If there are fewer initializers for an array than the number specified, the missing elements will be zero for external, static, and automatic variables. It is an error to have too many initializers. There is no way to specify repetition of an initializer, nor to initialize an element in the middle of an array without supplying all the preceding values as well.

## Character Arrays

Character arrays are a special case of initialization; a string may be used instead of the braces and commas notation:

```c
char pattern[] = "ould";
```

is a shorthand for the longer but equivalent:

```c
char pattern[] = { 'o', 'u', 'l', 'd', '\0' };
```

In this case, the array size is five (four characters plus the terminating `'\0'`).
