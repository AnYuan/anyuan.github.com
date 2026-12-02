---
title: "iOS 应用文件路径简介"
date: 2015-12-26T07:18:21Z
description: "介绍 iOS 应用沙盒的标准目录结构（App Bundle、Documents、Documents/Inbox、Library、tmp）、各自的读写权限与 iTunes 备份规则，以及不同类型数据的存放建议。"
category: "技术"
tags: ["iOS"]
legacyPath: "/2015/12/26/iOS应用文件路径简介-md/"
draft: false
---

> 注：本文写于 2015 年，基于苹果《File System Programming Guide》整理，文中涉及的 Objective-C API 与 iTunes 备份说明以早期 iOS 环境为背景，内容经整理润色后归档保留。

## iOS 标准目录结构

出于安全考虑，iOS 只有特定目录可以写入数据。当一款应用安装在设备上后，系统会创建一些目录供应用使用，而一款应用也只有权限访问自己沙盒路径下的数据。

### `AppName.app`

整个应用的 Bundle 目录，包含应用本身及其使用到的所有资源。**此路径只读不可写**——如果强行写入，会改变安装时在系统注册的该目录签名；一旦签名改变，系统会阻止程序启动。

### `Documents/`

用于存储用户产生的内容。此目录会被 iTunes **默认备份**。

### `Documents/Inbox`

此目录用于保存由其他应用传入、请求当前应用打开的文件。例如，Mail 应用会将与当前应用相关的附件保存在这个路径下，Document Interaction Controller 也会将文件放入此目录。

应用自身可以读取和删除此目录下的文件，但是**不能创建新文件或者直接写入已经存在的文件**；如果要对该目录下的文件进行修改，请先将要修改的文件移动到其他目录。

此目录同样会被 iTunes **默认备份**。

### `Library/`

此目录用于保存非用户数据文件。`Library/` 下的子目录可以用来保存那些不希望让用户看到的数据文件。**不要使用 `Library/` 下的目录保存用户数据文件。**

`Library/` 目录下（`Caches/` 目录及其子目录除外）的内容会被 iTunes **默认备份**。

### `tmp/`

用于存放不需要在多次启动之间持久化保留的临时文件。请手动删除此路径下不再使用的临时文件；当应用未运行时，系统也可能会删除此目录下的文件。

此目录**默认不会被 iTunes 备份**。

## 应用产生的文件应该放在哪

为了避免 iOS 设备间同步和备份流程耗时太久，应该对文件归属目录的选择格外注意：

* 将用户数据保存于 `Documents/`。用户数据是指那些需要暴露给用户的文件——用户可以创建、删除、编辑的文件。例如，对于视频和音频应用，用户数据包括用户下载保存的媒体文件等。
* 将应用自身创建的数据文件保存于 `Library/Application Support/` 路径下。此目录用于保存应用自身使用、不暴露给用户的文件，包括数据文件、配置文件、模板文件以及特定版本相关的资源文件等。
* 谨记保存在 `Documents/` 和 `Library/Application Support/` 目录下的文件是**默认备份**的。可以通过 `[NSURL setResourceValue:forKey:error:]` 方法并设置 `NSURLIsExcludedFromBackupKey` 来排除备份。**任何可以被重新下载的文件，一定不要进行备份。**
* 将缓存数据保存于 `Library/Caches/` 目录下。缓存数据是指即便没有这些数据，应用依然可以正常运行、但有缓存数据就能提升性能的数据，例如数据库缓存文件、可重新下载的内容等。**注意：系统可能会删除 `Caches/` 下的文件来释放磁盘空间。**

## 参考资料

* [File System Programming Guide](https://developer.apple.com/library/ios/documentation/FileManagement/Conceptual/FileSystemProgrammingGuide/FileSystemOverview/FileSystemOverview.html)
