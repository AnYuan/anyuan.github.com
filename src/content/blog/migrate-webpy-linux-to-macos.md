---
title: "Linux Web.py 网站迁移至 Mac OS X"
date: 2014-08-23T08:25:35Z
description: "记录将基于 web.py 与 MySQL 的站点从 Linux 迁移至 Mac OS X 的完整步骤，包括数据库导出与导入、web.py 与 mod_wsgi 编译安装、Apache 配置及 MySQL_python 安装。"
category: "技术"
tags: ["Linux", "工具"]
legacyPath: "/2014/08/23/Linux-Web-py网站迁移Mac-OS-X/"
draft: false
---

> 注：本文写于 2014 年，文中涉及的系统环境（Mac OS X）、Python 2 生态（`web.py`、`MySQL_python`）及 Apache 2.2 配置语法已较早期，内容经整理润色后归档保留。

## 1. 数据库导出

先在原 Linux 服务器上导出 MySQL 数据库：

```bash
mysqldump --opt -u name -p dbname > backupfile.sql
```

## 2. 在 Mac OS X 上安装 web.py 环境

### 2.1 安装 web.py

```bash
sudo pip install web.py
```

### 2.2 安装 mod_wsgi

先前往 [mod_wsgi 下载页面](http://code.google.com/p/modwsgi/wiki/DownloadTheSoftware?tm=2) 下载 `mod_wsgi` 源码包，解压后进入目录编译安装：

```bash
./configure
make
sudo make install
```

### 2.3 配置 Apache（`httpd.conf`）

```apache
# Load mod_wsgi module:
LoadModule wsgi_module libexec/apache2/mod_wsgi.so

WSGIScriptAlias /ota /Users/iosteam/ota_all/website.py/

AddType text/html .py

Alias /ota/static "/Users/iosteam/ota_all/static"

<Directory "/Users/iosteam/ota_all">
    Order deny,allow
    Allow from all
</Directory>
```

### 2.4 修改 web.py 启动文件

如果配置后仍无法访问，修改对应的 `web.py` 启动脚本以暴露 WSGI 入口：

```python
# for mod_wsgi
app = web.application(urls, globals())
application = app.wsgifunc()
```

## 3. 导入数据库数据

在目标机器上导入先前备份的 SQL 文件：

```bash
mysql -u root -p < database.sql
```

## 4. 安装 Python 连接数据库包

```bash
sudo pip search MySQL_python
sudo pip install MySQL_python
```
