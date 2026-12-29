import { Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly storageKey = 'lite-blog-theme';
  readonly theme = signal<Theme>(this.readTheme());

  constructor() {
    this.apply(this.theme());
  }

  toggle() {
    this.set(this.theme() === 'light' ? 'dark' : 'light');
  }

  set(theme: Theme) {
    this.theme.set(theme);
    this.apply(theme);
  }

  private readTheme(): Theme {
    const saved = globalThis.localStorage?.getItem(this.storageKey);
    if (saved === 'dark' || saved === 'light') return saved;
    return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  private apply(theme: Theme) {
    document.documentElement.dataset['theme'] = theme;
    globalThis.localStorage?.setItem(this.storageKey, theme);
  }
}

