import type { APIRoute } from 'astro';
import { buildLocaleRss } from '../utils/rss';

export const GET: APIRoute = (context) => {
  return buildLocaleRss(context, 'zh');
};
