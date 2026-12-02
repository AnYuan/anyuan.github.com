import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogPost = CollectionEntry<'blog'>;

export async function getPublishedPosts(): Promise<BlogPost[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function formatDate(date: Date, style: 'full' | 'short' = 'full'): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return style === 'short' ? `${month}-${day}` : `${year}-${month}-${day}`;
}

export function estimateReadingTime(body: string): number {
  const plain = body
    .replace(/```[\s\S]*?```/g, (match) => {
      // Count code tokens lightly at half rate
      const words = match.trim().split(/\s+/).length;
      return ' word '.repeat(Math.ceil(words * 0.4));
    })
    .replace(/`[^`]*`/g, ' code ')
    .replace(/<[^>]+>/g, ' ');

  const cjkMatches = plain.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g);
  const cjkCount = cjkMatches ? cjkMatches.length : 0;
  const nonCjk = plain.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ');
  const wordMatches = nonCjk.match(/[A-Za-z0-9_]+/g);
  const wordCount = wordMatches ? wordMatches.length : 0;

  const minutes = Math.ceil(cjkCount / 350 + wordCount / 200);
  return Math.max(1, minutes);
}

export interface YearGroup {
  year: number;
  posts: BlogPost[];
}

export function groupPostsByYear(posts: BlogPost[]): YearGroup[] {
  const map = new Map<number, BlogPost[]>();
  for (const post of posts) {
    const year = post.data.date.getUTCFullYear();
    const list = map.get(year) ?? [];
    list.push(post);
    map.set(year, list);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([year, yearPosts]) => ({ year, posts: yearPosts }));
}
