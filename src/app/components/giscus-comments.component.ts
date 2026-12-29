import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
  ViewChild,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import 'giscus';
import { BLOG_CONFIG } from '../config/blog.config';
import { ThemeService } from '../services/theme.service';

type CommentState = 'loading' | 'ready' | 'error';

interface GiscusDiscussion {
  url?: string;
  totalCount?: number;
  totalCommentCount?: number;
  totalReplyCount?: number;
  reactionCount?: number;
  reactions?: Record<string, number>;
}

interface GiscusPayload {
  resizeHeight?: number;
  error?: string;
  discussion?: GiscusDiscussion | null;
}

interface GiscusEventData {
  giscus?: GiscusPayload;
}

@Component({
  selector: 'app-giscus-comments',
  imports: [],
  templateUrl: './giscus-comments.component.html',
  styleUrl: './giscus-comments.component.css',
})
export class GiscusCommentsComponent implements OnInit, OnChanges, OnDestroy {
  @Input({ required: true }) pageKey!: string;
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLElement>;

  private readonly themeService = inject(ThemeService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private widget?: HTMLElement;
  private iframe?: HTMLIFrameElement;
  private loadTimer?: ReturnType<typeof setTimeout>;
  private mountTimer?: ReturnType<typeof setTimeout>;

  readonly state = signal<CommentState>('loading');
  readonly discussion = signal<GiscusDiscussion | null>(null);
  readonly errorText = signal('');
  readonly commentCount = computed(() => {
    const discussion = this.discussion();
    if (!discussion) return null;
    return discussion.totalCount ?? (discussion.totalCommentCount ?? 0) + (discussion.totalReplyCount ?? 0);
  });
  readonly reactionCount = computed(() => {
    const discussion = this.discussion();
    if (!discussion) return 0;
    return discussion.reactionCount ?? Object.values(discussion.reactions ?? {}).reduce((sum, count) => sum + count, 0);
  });

  private readonly onWindowMessage = (event: MessageEvent) => this.handleMessage(event);
  private readonly onFrameLoad = () => this.markReady();
  private readonly syncTheme = effect(() => {
    const theme = this.themeService.theme();
    if (!this.widget) return;
    this.widget.setAttribute('theme', theme);
    const iframe = this.widget.shadowRoot?.querySelector('iframe');
    iframe?.contentWindow?.postMessage({ giscus: { setConfig: { theme } } }, 'https://giscus.app');
  });

  constructor() {
    window.addEventListener('message', this.onWindowMessage);
  }

  ngOnInit() {
    this.mountWidget();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['pageKey'] && !changes['pageKey'].firstChange && this.widget) {
      this.mountWidget();
    }
  }

  ngOnDestroy() {
    this.clearTimers();
    window.removeEventListener('message', this.onWindowMessage);
    this.iframe?.removeEventListener('load', this.onFrameLoad);
    this.host.nativeElement.replaceChildren();
    this.widget = undefined;
  }

  retry() {
    this.mountWidget();
  }

  private mountWidget() {
    const host = this.host.nativeElement;
    const giscus = BLOG_CONFIG.giscus;
    this.clearTimers();
    this.iframe?.removeEventListener('load', this.onFrameLoad);
    host.replaceChildren();
    this.widget = undefined;
    this.iframe = undefined;
    this.discussion.set(null);
    this.errorText.set('');
    this.state.set('loading');

    if (giscus.repo.includes('YOUR_') || giscus.repoId.includes('YOUR_')) {
      this.state.set('error');
      this.errorText.set('Giscus 仓库配置不完整。');
      this.changeDetector.detectChanges();
      return;
    }

    const widget = document.createElement('giscus-widget');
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
      loading: 'eager',
    };

    for (const [name, value] of Object.entries(attributes)) {
      widget.setAttribute(name, value);
    }

    host.classList.add('giscus');
    host.appendChild(widget);
    this.widget = widget;

    requestAnimationFrame(() => this.attachFrameLoad(widget));
    this.loadTimer = setTimeout(() => {
      if (this.state() === 'loading') {
        this.state.set('error');
        this.errorText.set('评论加载时间较长，请检查网络后重试。');
        this.changeDetector.detectChanges();
      }
    }, 15000);
    this.changeDetector.detectChanges();
  }

  private attachFrameLoad(widget: HTMLElement, attempt = 0) {
    if (this.widget !== widget) return;
    const iframe = widget.shadowRoot?.querySelector('iframe');
    if (iframe) {
      this.iframe = iframe;
      iframe.addEventListener('load', this.onFrameLoad, { once: true });
      return;
    }
    if (attempt < 24) {
      this.mountTimer = setTimeout(() => this.attachFrameLoad(widget, attempt + 1), 50);
    }
  }

  private handleMessage(event: MessageEvent<GiscusEventData>) {
    if (event.origin !== 'https://giscus.app') return;
    const payload = event.data?.giscus;
    if (!payload) return;

    if (payload.discussion) {
      this.discussion.set(payload.discussion);
    }

    if (payload.error && !payload.error.includes('Discussion not found')) {
      this.clearTimers();
      this.state.set('error');
      this.errorText.set('评论服务暂时不可用，请稍后重试。');
      this.changeDetector.detectChanges();
      return;
    }

    if (payload.discussion !== undefined || (payload.resizeHeight ?? 0) > 0) {
      this.markReady();
    }
  }

  private markReady() {
    if (this.state() === 'ready') return;
    this.clearTimers();
    this.errorText.set('');
    this.state.set('ready');
    this.changeDetector.detectChanges();
  }

  private clearTimers() {
    if (this.loadTimer) clearTimeout(this.loadTimer);
    if (this.mountTimer) clearTimeout(this.mountTimer);
    this.loadTimer = undefined;
    this.mountTimer = undefined;
  }
}

