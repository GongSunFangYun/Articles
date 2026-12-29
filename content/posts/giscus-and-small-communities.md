---
title: "把讨论留在文章旁边"
description: "评论区不是附属功能，它是文章继续生长的地方。"
date: 2026-12-21
tags: [Giscus, Open Source]
readTime: 5 min read
featured: false
---

## 为什么选 Giscus

博客不需要再维护一套账号系统。Giscus 把讨论放进 GitHub Discussions，读者可以用熟悉的 GitHub 账号参与，文章和讨论也有清晰的关联。

## 每篇文章一个讨论主题

评论组件使用文章 slug 作为 term。只要文章地址稳定，讨论就会稳定地跟着文章走。

```html
<giscus-widget
  mapping="specific"
  term="giscus-and-small-communities"
  reactionsEnabled="1">
</giscus-widget>
```

第一次部署时，只需要在 `post-page.component.ts` 里填入仓库和分类的 ID。之后写文章、发布文章、收集讨论，都回到同一套 Markdown 工作流里。
