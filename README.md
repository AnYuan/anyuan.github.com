# anyuan.github.io

个人主页与博客静态站点，基于 [Astro](https://astro.build/) 构建，部署于 GitHub Pages。

## 本地开发与预览

```bash
npm install
npm run dev       # 启动本地开发服务器（http://localhost:4321）
```

常用构建与校验命令：

```bash
npm run check     # Astro / TypeScript 类型检查
npm run build     # 生成静态站点到 dist/
npm run preview   # 本地预览构建产物
npm run verify    # 校验文章数量、旧链接重定向、站内链接与隐私守卫
```

## 内容与配置编辑

- **个人简介、标语与导航链接**：编辑 [src/data/site.ts](src/data/site.ts)
- **作品集与开源项目列表**：编辑 [src/data/projects.ts](src/data/projects.ts)
- **文章正文与归档**：位于 [src/content/blog/](src/content/blog/)

新增文章时，在 `src/content/blog/` 下创建 `<slug>.md` 文件（`legacyPath` 仅用于兼容历史 Hexo 链接重定向，新增文章无需填写）：

```yaml
---
title: "文章标题"
date: 2026-01-01T12:00:00Z
description: "一到两句话的简洁摘要。"
category: "技术" # 可选：技术 | 读书 | 随笔
tags: ["Swift"]
draft: false
---
```

## GitHub Pages 部署设置

仓库合并到 `master` 分支后，在 GitHub 仓库页面完成以下 1 步设置即可自动部署：

1. 打开仓库的 **Settings → Pages → Build and deployment**
2. 将 **Source** 切换为 **GitHub Actions**

此后每次推送至 `master`，[.github/workflows/deploy.yml](.github/workflows/deploy.yml) 会自动执行 `npm ci`、`npm run build` 并发布构建产物。
