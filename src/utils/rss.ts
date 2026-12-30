import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { RSS_LANG, localePath, type Locale } from '../i18n/config';
import { getSiteLocale } from '../data/site';
import { getPostUrl, getPublishedPosts } from './posts';

export async function buildLocaleRss(context: APIContext, locale: Locale) {
  if (!context.site) {
    throw new Error('RSS generation requires "site" to be configured in astro.config.mjs');
  }
  const posts = await getPublishedPosts(locale);
  const localeSite = getSiteLocale(locale);

  return rss({
    title: localeSite.siteTitle,
    description: localeSite.description,
    site: new URL(localePath(locale, '/'), context.site),
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description,
      link: getPostUrl(post),
    })),
    customData: `<language>${RSS_LANG[locale]}</language>`,
  });
}
