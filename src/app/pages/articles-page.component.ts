import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PostService } from '../services/post.service';

@Component({
  selector: 'app-articles-page',
  imports: [AsyncPipe, DatePipe, RouterLink],
  templateUrl: './articles-page.component.html',
  styleUrl: './articles-page.component.css',
})
export class ArticlesPageComponent {
  private readonly postService = inject(PostService);
  readonly posts$ = this.postService.list();
}
