import type { Locale } from '../i18n/config';

export type PostCategory = '技术' | '读书' | '随笔';

export interface PostEntryLike {
  id: string;
  data: {
    date: Date;
    draft: boolean;
    tags: string[];
    lang?: Locale;
    translationKey?: string;
  };
}

const NON_DEFAULT_PREFIX_SET = new Set<string>(['en', 'de', 'nl']);
const ALL_LOCALES: readonly Locale[] = ['zh', 'en', 'de', 'nl'];

function fallbackBlogIndex(locale: Locale): string {
  return locale === 'zh' ? '/blog/' : `/${locale}/blog/`;
}

export function getPostLocale(post: Pick<PostEntryLike, 'id' | 'data'>): Locale {
  const slashIndex = post.id.indexOf('/');
  let inferred: Locale = 'zh';

  if (slashIndex !== -1) {
    const prefix = post.id.slice(0, slashIndex);
    if (!NON_DEFAULT_PREFIX_SET.has(prefix)) {
      throw new Error(
        `Unsupported locale directory prefix "${prefix}/" for post "${post.id}". Expected one of: en/, de/, nl/.`,
      );
    }
    inferred = prefix as Locale;
  }

  if (post.data.lang && post.data.lang !== inferred) {
    throw new Error(
      `Locale mismatch for post "${post.id}": frontmatter lang="${post.data.lang}" does not match directory locale "${inferred}".`,
    );
  }

  return inferred;
}

export function getPostSlug(post: Pick<PostEntryLike, 'id'>): string {
  return post.id.replace(/^(?:en|de|nl)\//, '');
}

export function getPostTranslationKey(post: Pick<PostEntryLike, 'id' | 'data'>): string {
  return post.data.translationKey ?? getPostSlug(post);
}

export function getPostUrl(post: Pick<PostEntryLike, 'id' | 'data'>): string {
  const locale = getPostLocale(post);
  const slug = getPostSlug(post);
  return locale === 'zh' ? `/blog/${slug}/` : `/${locale}/blog/${slug}/`;
}

export function filterPublishedPosts<T extends PostEntryLike>(
  posts: readonly T[],
  locale?: Locale,
): T[] {
  return posts
    .filter((post) => !post.data.draft && (locale === undefined || getPostLocale(post) === locale))
    .slice()
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function getTranslationMap<T extends PostEntryLike>(
  posts: readonly T[],
): Map<string, Partial<Record<Locale, T>>> {
  const map = new Map<string, Partial<Record<Locale, T>>>();

  for (const post of posts) {
    if (post.data.draft) continue;
    const locale = getPostLocale(post);
    const key = getPostTranslationKey(post);
    const entry = map.get(key) ?? {};
    if (entry[locale]) {
      throw new Error(
        `Duplicate published translation for key "${key}" in locale "${locale}": "${entry[locale]!.id}" and "${post.id}".`,
      );
    }
    entry[locale] = post;
    map.set(key, entry);
  }

  return map;
}

export function getPostAlternatePaths<T extends PostEntryLike>(
  post: T,
  translationMap: Map<string, Partial<Record<Locale, T>>>,
): Partial<Record<Locale, string>> {
  const key = getPostTranslationKey(post);
  const group = translationMap.get(key);
  const paths: Partial<Record<Locale, string>> = {};

  if (group) {
    for (const loc of ALL_LOCALES) {
      const target = group[loc];
      if (target) {
        paths[loc] = getPostUrl(target);
      }
    }
  } else if (!post.data.draft) {
    paths[getPostLocale(post)] = getPostUrl(post);
  }

  return paths;
}

export function resolvePostLanguageLinks<T extends PostEntryLike>(
  post: T,
  translationMap: Map<string, Partial<Record<Locale, T>>>,
): Record<Locale, string> {
  const altPaths = getPostAlternatePaths(post, translationMap);
  return {
    zh: altPaths.zh ?? fallbackBlogIndex('zh'),
    en: altPaths.en ?? fallbackBlogIndex('en'),
    de: altPaths.de ?? fallbackBlogIndex('de'),
    nl: altPaths.nl ?? fallbackBlogIndex('nl'),
  };
}

export function getTagLocalePaths<T extends PostEntryLike>(
  slug: string,
  allPublishedPosts: readonly T[],
  getSlugFn: (tag: string) => string,
): Partial<Record<Locale, string>> {
  const result: Partial<Record<Locale, string>> = {};

  for (const post of allPublishedPosts) {
    if (post.data.draft) continue;
    const locale = getPostLocale(post);
    if (result[locale]) continue;
    if (post.data.tags.some((tag) => getSlugFn(tag) === slug)) {
      result[locale] = locale === 'zh' ? `/tags/${slug}/` : `/${locale}/tags/${slug}/`;
    }
  }

  return result;
}

export function resolveTagLanguageLinks(
  _slug: string,
  tagLocalePaths: Partial<Record<Locale, string>>,
): Record<Locale, string> {
  return {
    zh: tagLocalePaths.zh ?? fallbackBlogIndex('zh'),
    en: tagLocalePaths.en ?? fallbackBlogIndex('en'),
    de: tagLocalePaths.de ?? fallbackBlogIndex('de'),
    nl: tagLocalePaths.nl ?? fallbackBlogIndex('nl'),
  };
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
  const wordMatches = nonCjk.match(/[\p{L}\p{N}_]+/gu);
  const wordCount = wordMatches ? wordMatches.length : 0;

  const minutes = Math.ceil(cjkCount / 350 + wordCount / 200);
  return Math.max(1, minutes);
}

export interface YearGroup<T = PostEntryLike> {
  year: number;
  posts: T[];
}

export function groupPostsByYear<T extends Pick<PostEntryLike, 'data'>>(
  posts: readonly T[],
): YearGroup<T>[] {
  const map = new Map<number, T[]>();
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
