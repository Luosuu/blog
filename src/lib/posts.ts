import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export const SITE = {
  brand: 'TIANLE ZHONG',
  title: 'Notes & Systems',
  subtitle: 'Technical notes on ML systems, distributed training, and performance engineering.',
  author: 'Tianle Zhong',
  homepageUrl: 'https://luosuu.github.io/',
  githubUrl: 'https://github.com/Luosuu',
  scholarUrl: 'https://scholar.google.com/citations?user=rVOVVp0AAAAJ&hl=en&oi=ao',
  linkedinUrl: 'https://www.linkedin.com/in/tianle-zhong-luosuu/',
};

/** Prefix an internal path cleanly with Astro's configured base (`/blog`). */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = path.replace(/^\/+/, '');
  return clean ? `${base}/${clean}` : `${base}/`;
}

export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) =>
    import.meta.env.PROD ? !data.draft : true
  );
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function estimateReadingTime(body: string | undefined): string {
  if (!body) return '1 min read';
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 220));
  return `${minutes} min read`;
}

export function slugifyTag(tag: string): string {
  return tag.toLowerCase().trim().replace(/\s+/g, '-');
}
