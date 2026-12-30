import type { APIRoute } from 'astro';
import { NON_DEFAULT_LOCALES, isLocale } from '../../i18n/config';
import { buildLocaleRss } from '../../utils/rss';

export function getStaticPaths() {
  return NON_DEFAULT_LOCALES.map((lang) => ({
    params: { lang },
  }));
}

export const GET: APIRoute = (context) => {
  const lang = context.params.lang;
  if (!lang || !isLocale(lang) || lang === 'zh') {
    return new Response('Not found', { status: 404 });
  }
  return buildLocaleRss(context, lang);
};
