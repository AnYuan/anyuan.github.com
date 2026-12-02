---
title: "Linux 服务器高 I/O 等待延迟问题查找"
date: 2014-08-17T08:24:51Z
description: "记录在 Linux 服务器上排查高负载与高 %wa（I/O wait）问题的完整命令链路：依次通过 top、iostat、ps 过滤 D 状态进程、/proc/<pid>/io 以及 lsof 定位引起磁盘延迟的进程与写入位置。"
category: "技术"
tags: ["Linux", "调试"]
legacyPath: "/2014/08/17/Linux-服务器高I-O-等待延迟问题查找/"
draft: false
---

## 1. 使用 `top` 查看系统状况

首先用 `top` 查看系统整体状态，发现两个指标异常：一是平均负载（load average）较高，二是 CPU 的 `%wa` 一直在 50% 以上。

查了一下 `%wa` 参数的含义：

```text
wa -- iowait
    Amount of time the CPU has been waiting for I/O to complete.
```

## 2. 使用 `iostat` 查看磁盘读写状况

通过 `iostat` 进一步查看磁盘 I/O 负载与响应延迟：

```text
$ iostat -x 2 5
avg-cpu: %user %nice %system %iowait %steal %idle
          3.66  0.00   47.64   48.69   0.00  0.00

Device: rrqm/s wrqm/s   r/s   w/s    rkB/s    wkB/s avgrq-sz avgqu-sz  await r_await w_await svctm  %util
sda      44.50  39.27 117.28 29.32 11220.94 13126.70   332.17    65.77 462.79    9.80 2274.71  7.60 111.41
dm-0      0.00   0.00  83.25  9.95 10515.18  4295.29   317.84    57.01 648.54   16.73 5935.79 11.48 107.02
dm-1      0.00   0.00  57.07 40.84   228.27   163.35     8.00    93.84 979.61   13.94 2329.08 10.93 107.02
```

## 3. 查看处于 D 状态的进程

对照 Linux 进程状态码说明：

```text
PROCESS STATE CODES
    D uninterruptible sleep (usually IO)
    R running or runnable (on run queue)
    S interruptible sleep (waiting for an event to complete)
    T stopped, either by a job control signal or because it is being traced.
    W paging (not valid since the 2.6.xx kernel)
    X dead (should never be seen)
    Z defunct ("zombie") process, terminated but not reaped by its parent.
```

循环采样查看进程中处于 `D` 状态（不可中断睡眠，disk sleep）的进程：

```bash
for x in `seq 1 1 10`; do ps -eo state,pid,cmd | grep "^D"; echo "----"; sleep 5; done
```

排查时观察到了 `kjournald` 这个进程。`kjournald` 是 `ext3` 文件系统用于记录文件系统日志（journal）的内核进程。

## 4. 查看进程 I/O 统计与打开的文件

通过 `/proc/<pid>/io` 查看对应进程的相关 I/O 统计信息：

```text
# cat /proc/487/io
rchar: 48752567
wchar: 549961789
syscr: 5967
syscw: 67138
read_bytes: 49020928
write_bytes: 549961728
cancelled_write_bytes: 0
```

再利用 `lsof` 查看该进程具体在往哪些文件写入数据：

```bash
lsof -p 487
```
