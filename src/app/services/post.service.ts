import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, shareReplay } from 'rxjs';
import { Post, PostMeta } from '../models/post';

@Injectable({ providedIn: 'root' })
export class PostService {
  private readonly http = inject(HttpClient);
  private readonly index$ = this.http.get<PostMeta[]>('/posts/index.json').pipe(
    map((posts) => [...posts].sort((a, b) => b.date.localeCompare(a.date))),
    shareReplay({ bufferSize: 1, refCount: false }),
  );

  list() {
    return this.index$.pipe(catchError(() => of([] as PostMeta[])));
  }

  get(slug: string) {
    return this.http.get(`/posts/${encodeURIComponent(slug)}.md`, { responseType: 'text' }).pipe(
      map((content) => {
        return ({ ...this.readMeta(slug, content), content } satisfies Post);
      }),
      catchError(() => of(null)),
    );
  }

  private readMeta(slug: string, content: string): PostMeta {
    const frontMatter = content.match(/^---\s*[\r\n]+([\s\S]*?)[\r\n]+---/);
    const values: Record<string, string | string[]> = {};
    for (const line of (frontMatter?.[1] ?? '').split(/\r?\n/)) {
      const match = line.match(/^([\w-]+):\s*(.*)$/);
      if (!match) continue;
      const [, key, rawValue] = match;
      const value = rawValue.trim();
      const unquote = (item: string) => item.trim().replace(/^(\"|')([\s\S]*)\1$/, '$2');
      values[key] = value.startsWith('[')
        ? value.slice(1, -1).split(',').map(unquote).filter(Boolean)
        : unquote(value);
    }
    return {
      slug,
      title: String(values['title'] ?? slug),
      description: String(values['description'] ?? ''),
      date: String(values['date'] ?? ''),
      tags: Array.isArray(values['tags']) ? values['tags'] : [],
      readTime: String(values['readTime'] ?? '5 min read'),
      featured: values['featured'] === 'true',
    };
  }
}

