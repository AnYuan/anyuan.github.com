---
title: "SQLite WAL 调研总结"
date: 2015-08-08T08:28:53Z
description: "总结 SQLite WAL（Write-Ahead Logging）模式在 iOS 上的开启方式、.db/.wal/.shm 三文件的协作与 checkpoint 机制，以及读写并发特性和常用配置。"
category: "技术"
tags: ["SQLite", "iOS"]
legacyPath: "/2015/08/08/SQLite-WAL-调研总结/"
draft: false
---

> 注：本文写于 2015 年，文中涉及的 iOS 7 等早期系统版本及接口说明仅供历史参考，内容经整理润色后归档保留。

* 从 iOS 7 版本开始，iOS 系统自带的 SQLite 数据库**默认**开启 WAL 模式，即 `journal_mode=WAL`。
* iOS 4.3 及以上版本系统自带的 SQLite 版本在 3.7.0 以上（SQLite 3.7.0 开始支持 WAL）。
* 在创建数据库连接时，执行如下语句即可开启 WAL 模式：

  ```objc
  [conn executeUpdate:[NSString stringWithFormat:@"PRAGMA journal_mode=WAL"]];
  ```

* 注意：开启 WAL 模式时，不能以只读（read-only）方式打开数据库。
* 低版本的 SQLite 无法读取高版本 SQLite 生成的 WAL 文件，但主数据库文件是通用的。这种情况在用户进行 iOS 降级时可能会出现，可以通过先将模式改成 `delete`，再改回 `WAL` 来修复。
* iOS 版本的 SQLite 是线程安全的（但数据库连接不要在多线程间共享），详见 [SQLite MultiThreading 文档](http://www.sqlite.org/cvstrac/wiki?p=MultiThreading)。

## WAL 工作原理

开启 WAL 模式后，会产生 3 个文件：

```text
+--------+  1. query index   +--------------------+
|  Read  | ----------------> | -shm (wal-index)   |
+--------+                   +--------------------+
    |
    | 2a. hit (latest page)  +--------------------+
    +----------------------> | -wal (WAL log)     | <--- append (Write)
    |                        +--------------------+
    |                                  |
    | 2b. miss                         | checkpoint (sync back)
    v                                  v
+-------------------------------------------------+
|               .db (Main Database)               |
+-------------------------------------------------+
```

* `.db`：主数据库文件
* `-shm`：每个数据库文件对应的共享内存索引文件
* `-wal`：预写日志文件，对数据库的修改会先写入此文件

在 WAL 模式下，修改并不直接写入到主数据库文件中，而是写入到名为 WAL 的日志文件中。如果事务失败，WAL 中的记录会被忽略，从而撤销修改；如果事务成功，这些修改会在随后的某个时间点被写回到主数据库文件中完成提交。

将 WAL 文件中的数据同步回主数据库文件的行为被称为 checkpoint（检查点）。它默认由 SQLite 自动执行（在 WAL 文件积累到 1000 页修改时触发）；当然，在合适的时候也可以通过 SQLite 提供的接口手动执行 checkpoint。执行 checkpoint 之后，WAL 文件会被清空。

在读取数据时，SQLite 会在 WAL 文件中检索并找到最后一个写入点（end mark），记住该位置并忽略在此之后的写入（**这保证了读写与读读可以并行执行**）；随后确定要读取的数据页是否在 WAL 文件中——如果在，则直接从 WAL 文件中读取；如果不在，则去主数据库文件中读取。为了避免每次读操作都遍历整个 WAL 文件，SQLite 使用了一种称为 `wal-index` 的数据结构（保存在 `-shm` 文件中）来提高查找效率并减少磁盘 I/O。

在写入数据时，SQLite 只需将修改追加写入到 WAL 文件末尾，读写之间互不影响，因此**读和写可以同时执行**。但由于只有一个 WAL 文件，必须保证同一时刻只有一个写操作在执行，**因此写操作之间不能并行执行**。

执行 checkpoint 时，SQLite 会将 WAL 中的数据同步回主数据库文件。checkpoint 操作可以与读操作并行；但如果某个读操作正在读取 checkpoint 将要更新的数据库数据页，checkpoint 会暂停等待，直到该读操作完成。

由于 WAL 在实现过程中使用了共享内存技术，因此所有读写进程必须运行在同一台机器上，否则无法保证数据一致性。

## WAL 相关使用配置

开启 WAL 模式：

```sql
PRAGMA journal_mode=WAL;
```

### 自动 checkpoint 操作

默认情况下，SQLite 会在以下时机自动触发 checkpoint 操作：

* 当某个 `COMMIT` 提交时，WAL 文件积累的 page 数超过 1000（该阈值可配置）；
* 数据库连接关闭时。

### 手动触发 checkpoint 操作

参考：[SQLite PRAGMA wal_checkpoint 文档](https://www.sqlite.org/pragma.html#pragma_wal_checkpoint)

* `PRAGMA wal_autocheckpoint;`
* `PRAGMA wal_autocheckpoint=N;`
* `sqlite3_wal_checkpoint()`

参考资料：[SQLite Write-Ahead Logging 官方文档](https://www.sqlite.org/wal.html)
