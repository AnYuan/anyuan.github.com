---
title: "用 pacman 从 Arch Linux 中获取程序源代码"
date: 2012-12-29T01:39:46Z
description: "记录在 Arch Linux 中通过 Arch Build System（ABS）、pacman 与 makepkg 获取软件源码的完整操作步骤。"
category: "技术"
tags: ["Linux", "工具"]
legacyPath: "/2012/12/29/用pacman-从archlinux-中获取程序源代码/"
draft: false
---

> 注：本文写于 2012 年，文中涉及的 Arch Build System（`abs`）工具链已较早期并停止维护，内容经整理润色后归档保留。

1. Install `abs`:

   ```bash
   pacman -S abs
   ```

2. Install `base-devel`:

   ```bash
   pacman -S base-devel
   ```

3. As `root`, edit `/etc/abs.conf` to include your desired repositories (`vim /etc/abs.conf`). Remove the `!` in front of the appropriate repositories, for example:

   ```bash
   REPOS=(core extra community !testing)
   ```

4. Download the Arch Build System (ABS) tree. As `root`, run:

   ```bash
   abs
   ```

   Your ABS tree is now created under `/var/abs`. The steps above only need to be done once (though you should run `abs` from time to time to update the source tree).

5. Next, say you want the source code of the Linux command `find`:

   1) Find out which package the command `find` belongs to:

      ```bash
      pacman -Qo $(which find)
      ```

      The result is `"/usr/bin/find is owned by findutils 4.4.2-3"`.

   2) Copy the package build directory and run `makepkg`:

      ```bash
      cp -r /var/abs/core/findutils /home/yourname/a_directory
      cd /home/yourname/a_directory
      makepkg
      ```

Now you have your source code.
