import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '../i18n/config';
import { filterPublishedPosts } from './post-helpers';

export type BlogPost = CollectionEntry<'blog'>;

export {
  getPostLocale,
  getPostSlug,
  getPostTranslationKey,
  getPostUrl,
  filterPublishedPosts,
  getTranslationMap,
  getPostAlternatePaths,
  resolvePostLanguageLinks,
  getTagLocalePaths,
  resolveTagLanguageLinks,
  formatDate,
  estimateReadingTime,
  groupPostsByYear,
  type PostCategory,
  type PostEntryLike,
  type YearGroup,
} from './post-helpers';

export async function getAllPublishedPosts(): Promise<BlogPost[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return filterPublishedPosts(posts);
}

export async function getPublishedPosts(locale: Locale = 'zh'): Promise<BlogPost[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return filterPublishedPosts(posts, locale);
}
