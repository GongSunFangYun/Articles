# lite.blog

一个只需要维护 Markdown 文件的 Angular 博客。

## 开始写作

文章放在 `content/posts` 目录中。每篇文章使用 front matter 描述标题、摘要、日期、标签和阅读时长，正文直接使用 Markdown。

```md
---
title: "文章标题"
description: "文章摘要"
date: 2026-12-29
tags: [Angular, Notes]
readTime: 5 min read
---

## 开始写正文
```

运行 `npm start` 后，构建脚本会自动扫描 Markdown，生成文章索引。新增文章不需要手动修改路由或 JSON 文件。

## Giscus 配置

Giscus 配置位于 `src/app/config/blog.config.ts`，当前已绑定到 `GongSunFangYun/Articles` 的 `Announcements` 分类。

```ts
export const BLOG_CONFIG = {
  giscus: {
    repo: 'GongSunFangYun/Articles',
    repoId: 'R_kgDOWl2Msw',
    category: 'Announcements',
    categoryId: 'DIC_kwDOWl2Ms84DOo-D',
    mapping: 'pathname',
    strict: '0',
    reactionsEnabled: '1',
    emitMetadata: '0',
    inputPosition: 'bottom',
    lang: 'zh-CN',
  },
} as const;
```

仓库需要开启 Discussions，并安装 Giscus App。评论区使用页面 `pathname` 映射，因此每个文章地址会自动关联自己的 Discussion；主题会跟随站点当前的亮色或暗色模式。

## 生产构建

```bash
npm run build
```

构建前会自动同步 `content/posts` 到 `public/posts`，最终产物位于 `dist/lite-blog`。

