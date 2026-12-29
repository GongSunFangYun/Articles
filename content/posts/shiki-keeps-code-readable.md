---
title: "让代码保持可读：Shiki 的一点记录"
description: "语法高亮不是装饰，它决定了一段代码能不能被快速读懂。"
date: 2026-12-26
tags: [Shiki, Frontend]
readTime: 6 min read
featured: false
---

## 好的高亮应该退后一步

文章里的代码不是 IDE 截图。它需要有足够的对比度，也需要和正文保持同一种节奏。这个博客选择 Shiki，是因为它基于真实的 TextMate 语法，输出的结果稳定、清晰，而且不需要运行时再解析一遍代码。

## 在 Markdown 渲染时完成

文章加载后，Markdown 服务会找到 fenced code block，根据语言交给 Shiki，再把高亮后的 HTML 交给 `marked` 的 renderer。

```javascript
const html = highlighter.codeToHtml(source, {
  lang: 'javascript',
  theme: 'github-dark',
});
```

这样文章组件只负责展示结果。代码高亮的细节被留在一个独立服务里，后续替换主题或增加语言时，不会影响文章页面。

## 写作体验优先

我更在意的是下一次写文章时还能不能快速进入状态。工具应该把重复劳动收起来，让内容本身留在视线中央。
