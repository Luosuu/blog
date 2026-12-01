import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedPosts, SITE, withBase } from '../lib/posts';

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();
  return rss({
    title: SITE.title,
    description: SITE.subtitle,
    site: new URL(withBase(''), context.site ?? 'https://luosuu.github.io'),
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: withBase(`posts/${post.id}/`),
    })),
  });
}
