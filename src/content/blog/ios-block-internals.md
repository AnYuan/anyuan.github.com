---
title: "iOS Block 实现探究"
date: 2014-04-06T08:22:21Z
description: "通过 clang -rewrite-objc 改写源码分析 Objective-C Block 的底层 C++ 结构体实现，梳理外部变量捕获、__block 与 __forwarding 指针机制，以及 Block 的三种存储类型和拷贝时机。"
category: "技术"
tags: ["iOS", "Objective-C"]
legacyPath: "/2014/04/06/iOS-Block实现探究/"
draft: false
---

> 注：本文写于 2014 年，基于当时 Clang 的 `-rewrite-objc` 输出分析 Objective-C Block 的底层实现，内容经整理润色后归档保留。

使用 Clang 的 `clang -rewrite-objc filename` 命令，可以将包含 Block 的代码转换成 C++ 代码，从而观察到 Block 的底层实现。

```objc
#include <stdio.h>

int main()
{
    void (^blk)(void) = ^{
        printf("Block\n");
    };
    blk();
    return 0;
}
```

使用 `clang -rewrite-objc` 转换以后，会看到 Block 的实现结构如下：

```cpp
struct __main_block_impl_0 {
    struct __block_impl impl;
    struct __main_block_desc_0* Desc;
    __main_block_impl_0(void *fp, struct __main_block_desc_0 *desc, int flags=0)
    {
        impl.isa = &_NSConcreteStackBlock;
        impl.Flags = flags;
        impl.FuncPtr = fp;
        Desc = desc;
    }
};
```

可以看到，其实 Block 本质上就是一个带有 `isa` 指针的 Objective-C 对象。

## Block 如何访问外部变量

来看看 Block 是怎样访问外部变量的：

```objc
int main()
{
    int dmy = 256;
    int val = 10;
    const char *fmt = "val = %d\n";
    void (^blk)(void) = ^{
        printf(fmt, val);
    };
    return 0;
}
```

转换之后，可以看到：

```cpp
struct __main_block_impl_0 {
    struct __block_impl impl;
    struct __main_block_desc_0* Desc;
    const char *fmt;
    int val;
    __main_block_impl_0(void *fp, struct __main_block_desc_0 *desc, const char *_fmt, int _val, int flags=0) : fmt(_fmt), val(_val) {
        impl.isa = &_NSConcreteStackBlock;
        impl.Flags = flags;
        impl.FuncPtr = fp;
        Desc = desc;
    }
};

int main()
{
    int dmy = 256;
    int val = 10;
    const char *fmt = "val = %d\n";
    void (*blk)(void) = (void (*)())&__main_block_impl_0((void *)__main_block_func_0, &__main_block_desc_0_DATA, fmt, val);
    return 0;
}
```

可以看到，捕获的外部变量会被复制进 Block 结构体中。

## 修改外部变量：全局变量、局部静态变量与 `__block`

如果要在 Block 中改变传入的变量值怎么办？首先看一下全局变量和局部静态变量的情况：

```objc
int global_val = 1;
static int static_global_val = 2;

int main()
{
    static int static_val = 3;
    void (^blk)(void) = ^{
        global_val *= 1;
        static_global_val *= 2;
        static_val *= 3;
    };
    blk();
    return 0;
}
```

转换后的代码如下：

```cpp
struct __main_block_impl_0 {
    struct __block_impl impl;
    struct __main_block_desc_0* Desc;
    int *static_val;
    __main_block_impl_0(void *fp, struct __main_block_desc_0 *desc, int *_static_val, int flags=0) : static_val(_static_val) {
        impl.isa = &_NSConcreteStackBlock;
        impl.Flags = flags;
        impl.FuncPtr = fp;
        Desc = desc;
    }
};

static void __main_block_func_0(struct __main_block_impl_0 *__cself) {
    int *static_val = __cself->static_val; // bound by copy

    global_val *= 1;
    static_global_val *= 2;
    (*static_val) *= 3;
}
```

由于全局变量位于 Data Section 中，所以可以直接访问；而局部静态变量则是通过将其指针传入到 Block 中，Block 就可以通过指针直接对其值进行修改。

然后再来看一下使用 `__block` 修饰符的变量：

```objc
int main()
{
    __block int val = 10;
    void (^blk)(void) = ^{val = 1;};
    blk();
    return 0;
}
```

转换后生成的关键代码：

```cpp
struct __main_block_impl_0 {
    struct __block_impl impl;
    struct __main_block_desc_0* Desc;
    __Block_byref_val_0 *val; // by ref
    __main_block_impl_0(void *fp, struct __main_block_desc_0 *desc, __Block_byref_val_0 *_val, int flags=0) : val(_val->__forwarding) {
        impl.isa = &_NSConcreteStackBlock;
        impl.Flags = flags;
        impl.FuncPtr = fp;
        Desc = desc;
    }
};

static void __main_block_func_0(struct __main_block_impl_0 *__cself) {
    __Block_byref_val_0 *val = __cself->val; // bound by ref
    (val->__forwarding->val) = 1;
}

static void __main_block_copy_0(struct __main_block_impl_0*dst, struct __main_block_impl_0*src);
```

用 `__block` 修饰的变量，会生成一个 `__Block_byref_val_0` 结构体，然后通过访问其 `__forwarding` 指针来读写 `val` 值。因为 Block 有可能位于栈（Stack）或堆（Heap）中，所以需要借助 `__forwarding` 来统一定位。之所以将 `__block` 变量单独生成一个结构体，是因为同一个变量可能会被多个 Block 同时使用。

## Block 的三种类型

Block 分为三种类型：

1. `NSConcreteStackBlock` —— 栈区（Stack）
2. `NSConcreteGlobalBlock` —— 全局数据区（Data Area）
3. `NSConcreteMallocBlock` —— 堆区（Heap）

## 自动 Copy Block

当开启 ARC 时，在某些情况下编译器会自动将 Block 从栈拷贝（copy）到堆上：

```objc
typedef int (^blk_t)(int);

blk_t func(int rate)
{
    return ^(int count){ return rate * count; };
}
```

编译器转换后等价于：

```cpp
blk_t func(int rate)
{
    blk_t tmp = &__func_block_impl_0(
        __func_block_func_0, &__func_block_desc_0_DATA, rate);

    tmp = objc_retainBlock(tmp);
    return objc_autoreleaseReturnValue(tmp);
}
```

有些情况下，编译器无法自动判断是否应该 copy Block，例如当 Block 作为参数传递到方法或函数中时。

不过，如果该方法或函数已经在内部执行了 copy，就无需再手动调用 copy，常见场景包括：

1. Cocoa Framework 中带有 `usingBlock` 的方法
2. GCD API

否则就需要手动 copy，例如将栈上的 Block 放入数组时：

```objc
- (id)getBlockArray
{
    int val = 10;
    return [[NSArray alloc] initWithObjects:
        [^{ NSLog(@"blk0:%d", val); } copy],
        [^{ NSLog(@"blk1:%d", val); } copy], nil];
}
```

## `__forwarding` 指针

当 Block 从栈 copy 到堆中时，Block 中用到的 `__block` 变量也会一并 copy 到堆中，并且拷贝到堆中的 Block 会持有该 `__block` 变量。

```objc
__block int val = 0;
void (^blk)(void) = [^{ ++val; } copy];
++val;
blk();
NSLog(@"%d", val);
```

在 Block 内外的 `++val` 都会通过 `__forwarding` 访问（例如在栈上转换为 `++(val.__forwarding->val);`）。当 Block copy 到堆中后，栈上原结构体的 `__forwarding` 会指向堆中的 `__block` 结构体，而堆中结构体的 `__forwarding` 则指向自身，从而保证无论从栈还是堆访问，`__forwarding` 指向的都是同一个变量值。

## Block 何时会拷贝到堆中

1. 对 Block 调用 `copy` 方法。
2. Block 作为函数的返回值（编译器自动 copy）。
3. 将 Block 赋值给带有 `__strong` 修饰符的 `id` 类型或 Block 类型成员变量（编译器自动 copy）。
4. 传入带有 `usingBlock` 的 Cocoa 方法或 GCD API（在函数内部 copy）。

## 什么时候应该由编译器或 API 负责 Copy Block

1. Block 作为函数返回值。
2. Block 赋值给带有 `__strong` 修饰符的 `id` 类型或 Block 类型成员变量。
3. 传入带有 `usingBlock` 的方法或 GCD API（在函数内部 copy）。
