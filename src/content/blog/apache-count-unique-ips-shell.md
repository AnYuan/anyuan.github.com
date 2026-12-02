---
title: "Apache 统计网站独立访问 IP 数（Linux Shell 命令）"
date: 2012-11-10T09:06:36Z
description: "使用 awk、sort 与 wc 命令统计 Apache 访问日志中独立访问 IP 数量的 Linux Shell 一行命令。"
category: "技术"
tags: ["Linux", "Shell"]
legacyPath: "/2012/11/10/apache-统计网站独立访问ip数，linux-shell命令/"
draft: false
---

统计 Apache 访问日志中独立访问 IP 数的 Shell 命令如下：

```bash
awk '{print $1}' /etc/httpd/logs/access_log | sort -u | wc -l
```

不同版本的 Linux 发行版中，`access_log` 的位置可能会有所不同。
