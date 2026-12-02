---
title: "iOS GCD 常用函数总结"
date: 2014-04-19T07:58:16Z
description: "梳理 iOS 开发中 Grand Central Dispatch（GCD）的队列类型与常用函数，包括队列创建与获取、优先级设置、dispatch_after、Dispatch Group、dispatch_barrier_async、dispatch_apply、信号量与 dispatch_once 单例。"
category: "技术"
tags: ["iOS", "Objective-C"]
legacyPath: "/2014/04/19/iOS-GCD常用函数总结/"
draft: false
---

> 注：本文写于 2014 年，整理了早期 iOS 开发中常用的 GCD（Grand Central Dispatch）基础 API 与并发控制模式，内容经整理润色后归档保留。

GCD 提供两种 Dispatch Queue，分别为 Concurrent Dispatch Queue（并发队列）和 Serial Dispatch Queue（串行队列）：

- **Serial Dispatch Queue**：使用一个线程按顺序执行任务。
- **Concurrent Dispatch Queue**：可以使用多个线程并发执行任务。

## 获取 Dispatch Queue

### 1. `dispatch_queue_create`

```objc
dispatch_queue_t queue = dispatch_queue_create("name.of.your.queue", NULL);
```

第一个参数为 queue 的名字；第二个参数传 `NULL` 表示创建一个 Serial Dispatch Queue，传入 `DISPATCH_QUEUE_CONCURRENT` 则创建一个 Concurrent Dispatch Queue。

如果是对数据库表或文件进行更新操作，最好为每张表或每个文件建立一个 Serial Dispatch Queue，这样能保证同一时间只有一个线程会对数据进行更新。而对于那些不会引起数据不一致问题的任务，可以放到 Concurrent Dispatch Queue 中并发执行。

### 2. 从 Main / Global Dispatch Queue 获取

```objc
// main queue
dispatch_queue_t mainQueue = dispatch_get_main_queue();

// global queue of high priority
dispatch_queue_t globalHigh = dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_HIGH, 0);

// global queue of default priority
dispatch_queue_t globalDefault = dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0);

// global queue of low priority
dispatch_queue_t globalLow = dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_LOW, 0);

// global queue of background priority
dispatch_queue_t globalBackground = dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_BACKGROUND, 0);
```

其中：

- **Main Dispatch Queue**：属于 Serial Dispatch Queue
- **Global Dispatch Queue**：属于 Concurrent Dispatch Queue

## `dispatch_set_target_queue`

主要用于给新建的 queue 设置优先级或指定目标队列：

```objc
dispatch_queue_t serialQueue = dispatch_queue_create("name.of.queue", NULL);

dispatch_queue_t globalQueue = dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_BACKGROUND, 0);

dispatch_set_target_queue(serialQueue, globalQueue);
```

需要注意的是，第一个参数必须是自定义的 queue，而不能是系统提供的 queue，因为你不能修改系统队列的优先级。通过上述设置，`serialQueue` 就拥有了与 `globalQueue` 一致的优先级。其实这个函数不仅可以设置 queue 的优先级，还可以用来建立多个 queue 之间的层级结构。

## `dispatch_after`

用于在经过一段时间后将任务追加到指定 queue 中执行：

```objc
dispatch_time_t time = dispatch_time(DISPATCH_TIME_NOW, 3ull * NSEC_PER_SEC);

dispatch_after(time, dispatch_get_main_queue(), ^{
    NSLog(@"after 3 seconds...");
});
```

## Dispatch Group

### 1. `dispatch_group_notify`

Dispatch Group 可以在组内所有任务都执行完成后，通过 `dispatch_group_notify` 触发回调通知：

```objc
dispatch_queue_t queue = dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0);

dispatch_group_t group = dispatch_group_create();

dispatch_group_async(group, queue, ^{ NSLog(@"task1"); });
dispatch_group_async(group, queue, ^{ NSLog(@"task2"); });
dispatch_group_async(group, queue, ^{ NSLog(@"task3"); });

dispatch_group_notify(group, dispatch_get_main_queue(), ^{ NSLog(@"finished..."); });
```

输出结果总会保证 `"finished..."` 在最后打印。

### 2. `dispatch_group_wait`

```objc
dispatch_queue_t queue = dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0);

dispatch_group_t group = dispatch_group_create();

dispatch_group_async(group, queue, ^{ NSLog(@"task1"); });
dispatch_group_async(group, queue, ^{ NSLog(@"task2"); });
dispatch_group_async(group, queue, ^{ NSLog(@"task3"); });

dispatch_group_wait(group, DISPATCH_TIME_FOREVER);
```

`dispatch_group_wait` 提供了一种带超时的等待机制；当然，如果等待时间设置为 `DISPATCH_TIME_FOREVER`，等待所有任务完成后再继续的效果与 `dispatch_group_notify` 类似（区别在于 `wait` 会阻塞当前线程）。

## `dispatch_barrier_async`

`dispatch_barrier_async` 可以让当前任务等待 queue 中在此之前添加的其他任务全部完成后再单独执行。例如，从数据库读取数据可以多线程并发执行以提高效率，但更新数据库数据时必须保证同一时间只有一个线程写入，因此当更新操作发生时，要让先前的读操作完成、并阻塞后续的读写操作直到更新结束：

```objc
dispatch_queue_t queue = dispatch_queue_create("barrier.queue", DISPATCH_QUEUE_CONCURRENT);

dispatch_async(queue, read_block_0);
dispatch_async(queue, read_block_1);
dispatch_async(queue, read_block_2);
dispatch_async(queue, read_block_3);
dispatch_async(queue, read_block_4);

dispatch_barrier_async(queue, update_block);

dispatch_async(queue, read_block_5);
dispatch_async(queue, read_block_6);
dispatch_async(queue, read_block_7);
dispatch_async(queue, read_block_8);
dispatch_async(queue, read_block_9);
```

这样可以保证只有在更新操作结束后，才会执行后续的数据库读操作，从而保障数据一致性。

## `dispatch_apply`

`dispatch_apply` 用于按指定次数将一个 Block 追加到 Dispatch Queue 中并等待全部执行完成，相当于并发版的 `for` 循环：

```objc
dispatch_queue_t queue = dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0);

dispatch_apply(10, queue, ^(size_t index) {
    NSLog(@"%zu", index);
});

NSLog(@"done...");
```

## `dispatch_suspend` / `dispatch_resume`

分别用于挂起（暂停）和恢复执行指定的 Dispatch Queue。

## Dispatch Semaphore

Dispatch Semaphore 适合处理比 Dispatch Queue 或 `dispatch_barrier_async` 更细粒度的并发控制。

例如下面这段代码：

```objc
dispatch_queue_t queue = dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0);

NSMutableArray *array = [[NSMutableArray alloc] init];

for (int i = 0; i < 100000; i++)
{
    dispatch_async(queue, ^{
        [array addObject:[NSNumber numberWithInt:i]];
    });
}
```

直接执行上述代码时，由于 `NSMutableArray` 不是线程安全的，在 Global Queue 中并发向其添加对象会导致程序崩溃（crash）。

使用 Dispatch Semaphore，我们就可以实现多线程安全地操作 `NSMutableArray`：

```objc
dispatch_queue_t queue = dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0);

dispatch_semaphore_t semaphore = dispatch_semaphore_create(1);

NSMutableArray *array = [[NSMutableArray alloc] init];

for (int i = 0; i < 100000; i++)
{
    dispatch_async(queue, ^{
        dispatch_semaphore_wait(semaphore, DISPATCH_TIME_FOREVER);

        [array addObject:[NSNumber numberWithInt:i]];

        dispatch_semaphore_signal(semaphore);
    });
}
```

Dispatch Semaphore 是一个持有计数的信号量（counter）：当计数为 0 时，当前等待的线程会阻塞；当计数大于 0 时，将其减 1 并继续执行。

- **`dispatch_semaphore_create`**：初始化一个指定计数的信号量（例如初始值为 `1`）：

  ```objc
  dispatch_semaphore_t semaphore = dispatch_semaphore_create(1);
  ```

- **`dispatch_semaphore_wait`**：等待计数大于 0 才继续运行，第二个参数为等待超时时间；通过后计数减 1：

  ```objc
  dispatch_semaphore_wait(semaphore, DISPATCH_TIME_FOREVER);
  ```

- **`dispatch_semaphore_signal`**：给信号量计数加 1：

  ```objc
  dispatch_semaphore_signal(semaphore);
  ```

因此在上面的代码中，可以保证处于 `wait` 和 `signal` 之间的 `[array addObject:[NSNumber numberWithInt:i]];` 同一时刻只有一个线程在执行，从而保证线程安全。

## `dispatch_once`

`dispatch_once` 保证其中的代码块在应用生命周期内只会被执行一次，常用于实现线程安全的单例：

```objc
+ (id)sharedManager {
    static MyManager *sharedMyManager = nil;
    static dispatch_once_t onceToken;
    dispatch_once(&onceToken, ^{
        sharedMyManager = [[self alloc] init];
    });
    return sharedMyManager;
}
```
