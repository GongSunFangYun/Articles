export interface PostMeta {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  readTime: string;
  featured?: boolean;
}

export interface Post extends PostMeta {
  content: string;
}
