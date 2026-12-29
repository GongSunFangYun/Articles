import { Injectable } from '@angular/core';
import { marked, Renderer } from 'marked';
import { createHighlighter, type Highlighter } from 'shiki';

@Injectable({ providedIn: 'root' })
export class MarkdownService {
  private highlighter?: Promise<Highlighter>;
  private readonly languages = new Set(['typescript', 'javascript', 'html', 'css', 'json', 'bash', 'markdown', 'text']);

  render(markdown: string) {
    return this.getHighlighter().then((highlighter) => {
      const highlighted = new Map<string, string>();
      const fence = /^```([^\n]*)\n([\s\S]*?)^```/gm;
      let match: RegExpExecArray | null;
      while ((match = fence.exec(markdown))) {
        const language = (match[1].trim().split(/\s+/)[0] || 'text').toLowerCase();
        const lang = this.languages.has(language) ? language : 'text';
        const key = `${language}\u0000${match[2]}`;
        highlighted.set(key, highlighter.codeToHtml(match[2], { lang, theme: 'github-dark' }));
      }

      const renderer = new Renderer();
      renderer.code = ({ text, lang }) => {
        const language = (lang?.trim().split(/\s+/)[0] || 'text').toLowerCase();
        const codeHtml = highlighted.get(`${language}\u0000${text}`) ?? highlighter.codeToHtml(text, {
          lang: this.languages.has(language) ? language : 'text',
          theme: 'github-dark',
        });
        const label = this.escapeHtml(language);
        return `<div class="code-block" data-language="${label}"><div class="code-toolbar"><span class="code-language">${label}</span><button class="copy-code-button" type="button" aria-label="复制代码" title="复制代码"><svg class="copy-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg><svg class="done-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg></button></div>${codeHtml}</div>`;
      };

      return marked.parse(markdown, {
        renderer,
        gfm: true,
        breaks: false,
      }) as string;
    });
  }

  private getHighlighter() {
    this.highlighter ??= createHighlighter({
      themes: ['github-dark'],
      langs: ['typescript', 'javascript', 'html', 'css', 'json', 'bash', 'markdown', 'text'],
    });
    return this.highlighter;
  }

  private escapeHtml(value: string) {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return value.replace(/[&<>"']/g, (character) => entities[character] ?? character);
  }}


