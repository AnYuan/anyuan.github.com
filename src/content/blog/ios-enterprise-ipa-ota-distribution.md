---
title: "iOS 企业证书签名包 IPA 无线安装服务器搭建注意事项"
date: 2014-08-26T08:26:34Z
description: "记录在 Mac OS X Apache 环境下搭建 iOS 企业签名 IPA 无线分发（OTA）服务器时的配置要点，包括 iOS 7.1+ 所需的 HTTPS 与 SSL 证书 Common Name、ServerName 一致性以及 IPA MIME 类型设置。"
category: "技术"
tags: ["iOS"]
legacyPath: "/2014/08/26/iOS-企业证书签名包ipa无线安装服务器搭建注意事项/"
draft: false
---

> 注：本文写于 2014 年，文中涉及的 iOS 7.1 OTA 安装方式及自签名 SSL 证书要求在后续 iOS 版本中已大幅收紧（例如要求受信任 CA 签发及 SAN 扩展），内容经整理润色后归档保留。

## 1. 开启 HTTPS 并正确设置 SSL 证书 Common Name

因为 iOS 7.1 以后要求无线安装（OTA）的 manifest 链接地址必须使用 HTTPS（例如 `itms-services://?action=download-manifest&url=https://10.208.99.199/ota/ios/plist/8239`），所以 Apache 服务器需要开启 HTTPS。具体开启步骤可参考：[Apache 开启 HTTPS 配置参考（博客园）](http://www.cnblogs.com/y500/p/3596473.html)。

在生成 SSL 证书时需要注意，输入的 **Common Name** 要与服务器地址名称保持一致，例如填写 `10.208.99.199`、域名，或者使用如下通配符形式：

```text
10.*.*.*
```

## 2. 保持 Apache 配置中的 ServerName 一致

Apache 配置文件 `httpd.conf`、`httpd-ssl.conf`、`httpd-vhosts.conf` 三个文件中的 `ServerName` 都要配置成与证书适配的名称（例如 `10.208.99.199`），此处一定要保持一致。

## 3. 添加 IPA 的 MIME 类型

在 Apache 的 `httpd.conf` 配置文件中添加如下配置：

```apache
AddType application/octet-stream ipa
```

以上是 Mac OS X 上的 Apache 配置方式，其他系统环境可另行查阅对应配置。

## 4. 启动 Apache 服务器

```bash
sudo apachectl -D SSL -k restart
```

通过以上配置，就可以完成无线安装 `.ipa` 的服务器搭建了。
