---
title: "iOS Block 总结"
date: 2013-10-18T08:20:28Z
description: "梳理 C 与 Objective-C 中 Block 的语法、词法作用域变量捕获、__block 修饰符，以及在 GCD 派发队列中使用 Block 时的内存与性能注意事项。"
category: "技术"
tags: ["iOS", "Objective-C"]
legacyPath: "/2013/10/18/iOS-block-总结/"
draft: false
---

> 注：本文写于 2013 年，梳理了 C / Objective-C 中 Block 的基础语法与 GCD 并发队列使用要点，内容经勘误与排版整理后归档保留。

## Block Basics & Syntax

Block objects are a C-based language feature that you can use in your C, Objective-C, and C++ code. Blocks make it easy to define a self-contained unit of work.

One of the key advantages of blocks is their ability to use variables from outside their own lexical scope. When you define a block inside a function or method, the block acts as a traditional code block would in some ways. For example, a block can read the values of variables defined in the parent scope. Variables accessed by the block are copied to the block data structure on the heap so that the block can access them later. When blocks are added to a dispatch queue, these values must typically be left in a read-only format. However, blocks that are executed synchronously can also use variables that have the `__block` keyword prepended to return data back to the parent's calling scope.

You declare blocks inline with your code using a syntax that is similar to the syntax used for function pointers. The main difference between a block and a function pointer is that the block name is preceded with a caret (`^`) instead of an asterisk (`*`). Like a function pointer, you can pass arguments to a block and receive a return value from it.

```objc
int x = 123;
int y = 456;

// Block declaration and assignment
void (^aBlock)(int) = ^(int z)
{
    printf("%d %d %d\n", x, y, z);
};

// Execute the block
aBlock(789); // prints: 123 456 789
```

## Key Guidelines

The following is a summary of some of the key guidelines you should consider when designing your blocks:

- For blocks that you plan to perform asynchronously using a dispatch queue, it is safe to capture scalar variables from the parent function or method and use them in the block. However, you should not try to capture large structures or other pointer-based variables that are allocated and deleted by the calling context. By the time your block is executed, the memory referenced by that pointer may be gone. Of course, it is safe to allocate memory yourself and explicitly hand off ownership of that memory to the block.
- Dispatch queues copy blocks that are added to them, and they release blocks when they finish executing. In other words, you do not need to explicitly copy blocks before adding them to a queue.
- Although queues are more efficient than raw threads at executing small tasks, there is still overhead to creating blocks and executing them on a queue. If a block does too little work, it may be cheaper to execute it inline than dispatch it to a queue. The way to tell if a block is doing too little work is to gather metrics for each path using the performance tools and compare them.
- Do not cache data relative to the underlying thread and expect that data to be accessible from a different block. If tasks in the same queue need to share data, use the context pointer of the dispatch queue to store the data instead.
- If your block creates more than a few Objective-C objects, you might want to enclose parts of your block's code in an `@autoreleasepool` block to handle the memory management for those objects. Although GCD dispatch queues have their own autorelease pools, they make no guarantees as to when those pools are drained. If your application is memory constrained, creating your own autorelease pool allows you to free up the memory for autoreleased objects at more regular intervals.
