import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild, effect, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import 'giscus';
import { BLOG_CONFIG } from '../config/blog.config';
import { Post } from '../models/post';
import { MarkdownService } from '../services/markdown.service';
import { PostService } from '../services/post.service';
import { ThemeService } from '../services/theme.service';

@Component({
  selector: 'app-post-page',
  imports: [DatePipe, RouterLink],
  templateUrl: './post-page.component.html',
  styleUrl: './post-page.component.css',
})
export class PostPageComponent implements OnInit, OnDestroy {
  @ViewChild('comments', { static: false }) comments?: ElementRef<HTMLElement>;
  @ViewChild('articleBody', { static: false }) articleBody?: ElementRef<HTMLElement>;
  private readonly route = inject(ActivatedRoute);
  private readonly postService = inject(PostService);
  private readonly markdown = inject(MarkdownService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly themeService = inject(ThemeService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private subscription?: Subscription;
  private post?: Post;
  html?: SafeHtml;
  loading = true;
  error = false;
  private readonly syncCommentTheme = effect(() => {
    const theme = this.themeService.theme();
    const widget = this.comments?.nativeElement.querySelector('giscus-widget');
    if (widget) widget.setAttribute('theme', theme);
  });

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (!slug) {
      this.loading = false;
      this.error = true;
      return;
    }

    this.subscription = this.postService.get(slug).subscribe({
      next: async (post) => {
        this.loading = false;
        this.error = !post;
        this.post = post ?? undefined;
        this.changeDetector.detectChanges();
        if (!post) return;
        try {
          const content = this.stripFrontMatter(post.content);
          this.html = this.sanitizer.bypassSecurityTrustHtml(await this.markdown.render(content));
          this.changeDetector.detectChanges();
          setTimeout(() => {
            this.bindCopyButtons();
            this.mountComments();
          }, 0);
        } catch {
          this.error = true;
          this.changeDetector.detectChanges();
        }
      },
      error: () => {
        this.loading = false;
        this.error = true;
        this.changeDetector.detectChanges();
      },
    });
  }

  private bindCopyButtons() {
    const buttons = this.articleBody?.nativeElement.querySelectorAll<HTMLButtonElement>('.copy-code-button');
    buttons?.forEach((button) => {
      if (button.dataset['bound'] === 'true') return;
      button.dataset['bound'] = 'true';
      button.addEventListener('click', () => void this.copyCodeFromButton(button));
    });
  }

  private async copyCodeFromButton(button: HTMLButtonElement) {
    const code = button.closest('.code-block')?.querySelector('pre')?.textContent ?? '';
    if (!code) return;

    let copied = false;
    try {
      await Promise.race([
        navigator.clipboard.writeText(code),
        new Promise((_, reject) => setTimeout(() => reject(new Error('clipboard timeout')), 800)),
      ]);
      copied = true;
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        textarea.remove();
      } catch {
        copied = false;
      }
    }

    button.classList.toggle('copied', copied);
    button.classList.toggle('copy-failed', !copied);
    button.setAttribute('aria-label', copied ? '已复制' : '复制失败');
    button.setAttribute('title', copied ? '已复制' : '复制失败');
    setTimeout(() => {
      button.classList.remove('copied', 'copy-failed');
      button.setAttribute('aria-label', '复制代码');
      button.setAttribute('title', '复制代码');
    }, 3000);
  }
  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  get currentPost() {
    return this.post;
  }

  private stripFrontMatter(content: string) {
    return content.replace(/^---\s*[\r\n]+[\s\S]*?[\r\n]+---\s*[\s\r\n]*/, '');
  }

  private mountComments() {
    const host = this.comments?.nativeElement;
    if (!host || host.childElementCount) return;

    const widget = document.createElement('giscus-widget');
    const giscus = BLOG_CONFIG.giscus;
    const attributes: Record<string, string> = {
      repo: giscus.repo,
      repoId: giscus.repoId,
      category: giscus.category,
      categoryId: giscus.categoryId,
      mapping: giscus.mapping,
      strict: giscus.strict,
      reactionsEnabled: giscus.reactionsEnabled,
      emitMetadata: giscus.emitMetadata,
      inputPosition: giscus.inputPosition,
      theme: this.themeService.theme(),
      lang: giscus.lang,
    };

    for (const [name, value] of Object.entries(attributes)) {
      widget.setAttribute(name, value);
    }

    host.classList.add('giscus');
    host.appendChild(widget);
  }
}

















