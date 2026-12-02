import type { BlogPost } from './posts';

const TAG_SLUG_MAP: Record<string, string> = {
  iOS: 'ios',
  'Objective-C': 'objective-c',
  Swift: 'swift',
  'Swift 源码': 'swift-source-code',
  Combine: 'combine',
  C: 'c',
  Linux: 'linux',
  Shell: 'shell',
  Unix: 'unix',
  SQLite: 'sqlite',
  PhoneGap: 'phonegap',
  算法: 'algorithms',
  调试: 'debugging',
  工具: 'tools',
  编程思想: 'programming',
  读书笔记: 'reading',
  随笔: 'essays',
};

export function getTagSlug(tag: string): string {
  const mapped = TAG_SLUG_MAP[tag];
  if (mapped) return mapped;
  return tag
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'tag';
}

export interface TagInfo {
  name: string;
  slug: string;
  count: number;
  posts: BlogPost[];
}

export function collectTags(posts: BlogPost[]): TagInfo[] {
  const map = new Map<string, TagInfo>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const slug = getTagSlug(tag);
      const existing = map.get(slug);
      if (existing) {
        existing.count += 1;
        existing.posts.push(post);
      } else {
        map.set(slug, {
          name: tag,
          slug,
          count: 1,
          posts: [post],
        });
      }
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'),
  );
}
