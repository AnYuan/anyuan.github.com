---
title: "iOS KVO 实现方式"
date: 2013-11-27T09:13:57Z
description: "解析 iOS 中 KVO 的底层实现原理，并通过 Objective-C Runtime 实验代码演示运行时动态生成 NSKVONotifying_ 子类及覆写 setter、class、dealloc 等方法的细节。"
category: "技术"
tags: ["iOS", "Objective-C"]
legacyPath: "/2013/11/27/iOS-KVO实现方式/"
draft: false
---

> 注：本文写于 2013 年，示例代码基于早期非 ARC（MRC）环境编写，直接访问了 `obj->isa`（现代 Objective-C 中已改为使用 `object_getClass`），内容经整理润色后归档保留。

KVO 也许是 iOS 中“最神奇”的部分了，因为你不需要在被观察对象中添加任何代码，就可以实现对被观察对象属性改变的通知。KVO 究竟是怎么实现的？

KVO 是通过 Objective-C 的 runtime 来实现的。当你第一次要对一个对象进行观察时，runtime 会为你创建一个被观察对象 `class` 的子类（subclass）。在这个新创建的 subclass 中，KVO 会覆写所要观察属性的 setter 方法，然后转换被观察对象的 `isa` 指针，指向新创建的 subclass，所以你想要观察的对象，实际上变成了 KVO 在 runtime 时创建的 subclass。因为 Apple 不想让这种机制暴露，还会覆写该 subclass 的 `class` 方法——当你调用 `class` 来判断该对象的类型时，还会显示原对象的 `class` 类型，而不是动态生成的 subclass 类型。

## 继续探究

```objc
// gcc -o kvoexplorer -framework Foundation kvoexplorer.m

#import <Foundation/Foundation.h>
#import <objc/runtime.h>

@interface TestClass : NSObject
{
    int x;
    int y;
    int z;
}
@property int x;
@property int y;
@property int z;
@end

@implementation TestClass
@synthesize x, y, z;
@end

static NSArray *ClassMethodNames(Class c)
{
    NSMutableArray *array = [NSMutableArray array];

    unsigned int methodCount = 0;
    Method *methodList = class_copyMethodList(c, &methodCount);
    unsigned int i;
    for (i = 0; i < methodCount; i++)
        [array addObject:NSStringFromSelector(method_getName(methodList[i]))];
    free(methodList);

    return array;
}

static void PrintDescription(NSString *name, id obj)
{
    NSString *str = [NSString stringWithFormat:
        @"%@: %@\n\tNSObject class %s\n\tlibobjc class %s\n\timplements methods <%@>",
        name,
        obj,
        class_getName([obj class]),
        class_getName(obj->isa),
        [ClassMethodNames(obj->isa) componentsJoinedByString:@", "]];
    printf("%s\n", [str UTF8String]);
}

int main(int argc, char **argv)
{
    [NSAutoreleasePool new];

    TestClass *x = [[TestClass alloc] init];
    TestClass *y = [[TestClass alloc] init];
    TestClass *xy = [[TestClass alloc] init];
    TestClass *control = [[TestClass alloc] init];

    [x addObserver:x forKeyPath:@"x" options:0 context:NULL];
    [xy addObserver:xy forKeyPath:@"x" options:0 context:NULL];
    [y addObserver:y forKeyPath:@"y" options:0 context:NULL];
    [xy addObserver:xy forKeyPath:@"y" options:0 context:NULL];

    PrintDescription(@"control", control);
    PrintDescription(@"x", x);
    PrintDescription(@"y", y);
    PrintDescription(@"xy", xy);

    printf("Using NSObject methods, normal setX: is %p, overridden setX: is %p\n",
           [control methodForSelector:@selector(setX:)],
           [x methodForSelector:@selector(setX:)]);
    printf("Using libobjc functions, normal setX: is %p, overridden setX: is %p\n",
           method_getImplementation(class_getInstanceMethod(object_getClass(control),
                                                            @selector(setX:))),
           method_getImplementation(class_getInstanceMethod(object_getClass(x),
                                                            @selector(setX:))));

    return 0;
}
```

首先，定义一个 `TestClass`，有 3 个属性。然后定义一些工具函数，其中 `ClassMethodNames` 通过 Objective-C 的 runtime 函数来返回当前 `class` 实现的方法名。

## 代码执行结果

```text
control: <TestClass: 0x104b20> NSObject class TestClass libobjc class TestClass implements methods <setX:, x, setY:, y, setZ:, z>
x: <TestClass: 0x103280> NSObject class TestClass libobjc class NSKVONotifying_TestClass implements methods <setY:, setX:, class, dealloc, _isKVOA>
y: <TestClass: 0x104b00> NSObject class TestClass libobjc class NSKVONotifying_TestClass implements methods <setY:, setX:, class, dealloc, _isKVOA>
xy: <TestClass: 0x104b10> NSObject class TestClass libobjc class NSKVONotifying_TestClass implements methods <setY:, setX:, class, dealloc, _isKVOA>
Using NSObject methods, normal setX: is 0x195e, overridden setX: is 0x195e
Using libobjc functions, normal setX: is 0x195e, overridden setX: is 0x96a1a550
```

可以看出：

1. `TestClass` 在 runtime 时变成了 `NSKVONotifying_TestClass`。
2. 虽然 `x` 和 `y` 各自只观察了一个属性，但是 `NSKVONotifying_TestClass` 却同时实现了 `setY:`、`setX:` 方法。也就是说，对于一个类，KVO 只会为其生成一个动态子类，也就是 `NSKVONotifying_TestClass`。
3. `NSKVONotifying_TestClass` 覆写了 `class` 方法来掩盖 subclass 的存在，还覆写了 `dealloc` 方法。除此之外，还有一个新的方法 `_isKVOA`，是 Apple 提供的一个私有方法，用于判断一个对象是否使用了 KVO 动态生成的 subclass。

原文链接：[http://www.mikeash.com/pyblog/friday-qa-2009-01-23.html](http://www.mikeash.com/pyblog/friday-qa-2009-01-23.html)
