export const LOCALES = ['zh', 'en', 'de', 'nl'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'zh';
export const NON_DEFAULT_LOCALES = ['en', 'de', 'nl'] as const;
export type NonDefaultLocale = (typeof NON_DEFAULT_LOCALES)[number];
export const X_DEFAULT_LOCALE: Locale = 'en';

export const HTML_LANG: Record<Locale, string> = {
  zh: 'zh-CN',
  en: 'en',
  de: 'de',
  nl: 'nl',
};

export const OG_LOCALE: Record<Locale, string> = {
  zh: 'zh_CN',
  en: 'en_US',
  de: 'de_DE',
  nl: 'nl_NL',
};

export const RSS_LANG: Record<Locale, string> = {
  zh: 'zh-cn',
  en: 'en',
  de: 'de',
  nl: 'nl',
};

export const LOCALE_SHORT_LABELS: Record<Locale, string> = {
  zh: 'ZH',
  en: 'EN',
  de: 'DE',
  nl: 'NL',
};

export const LOCALE_NATIVE_NAMES: Record<Locale, string> = {
  zh: '简体中文',
  en: 'English',
  de: 'Deutsch',
  nl: 'Nederlands',
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

function normalizeSubPath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed || trimmed === '/') return '/';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  const lastSegment = withLeading.split('/').pop() ?? '';
  const hasFileExtension = /\.[a-z0-9]+$/i.test(lastSegment);
  if (hasFileExtension) {
    return withLeading.replace(/\/+$/, '');
  }
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export function localePath(locale: Locale, path = '/'): string {
  const normalized = normalizeSubPath(path);
  if (locale === DEFAULT_LOCALE) {
    return normalized;
  }
  if (normalized === '/') {
    return `/${locale}/`;
  }
  return `/${locale}${normalized}`;
}

export function rssPath(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? '/rss.xml' : `/${locale}/rss.xml`;
}

export function stripLocalePrefix(pathname: string): { locale: Locale; path: string } {
  const normalized = normalizeSubPath(pathname);
  for (const loc of NON_DEFAULT_LOCALES) {
    const exactPrefix = `/${loc}/`;
    if (normalized === exactPrefix) {
      return { locale: loc, path: '/' };
    }
    if (normalized.startsWith(exactPrefix)) {
      return { locale: loc, path: normalizeSubPath(normalized.slice(loc.length + 1)) };
    }
  }
  return { locale: DEFAULT_LOCALE, path: normalized };
}

export interface AlternateLink {
  hreflang: string;
  path: string;
  locale?: Locale;
}

export function buildAlternateLinks(
  availablePaths: Partial<Record<Locale, string>>,
): AlternateLink[] {
  const presentLocales: Locale[] = [];
  const links: AlternateLink[] = [];

  for (const loc of LOCALES) {
    const path = availablePaths[loc];
    if (path) {
      presentLocales.push(loc);
      links.push({
        hreflang: HTML_LANG[loc],
        path: normalizeSubPath(path),
        locale: loc,
      });
    }
  }

  if (presentLocales.length > 1) {
    const fallbackLocale = availablePaths[X_DEFAULT_LOCALE]
      ? X_DEFAULT_LOCALE
      : presentLocales[0];
    links.push({
      hreflang: 'x-default',
      path: normalizeSubPath(availablePaths[fallbackLocale]!),
    });
  }

  return links;
}

export function buildAllLocaleAlternates(subPath: string): AlternateLink[] {
  return buildAlternateLinks(buildAllLocaleLinks(subPath));
}

export function buildAllLocaleLinks(subPath: string): Record<Locale, string> {
  return {
    zh: localePath('zh', subPath),
    en: localePath('en', subPath),
    de: localePath('de', subPath),
    nl: localePath('nl', subPath),
  };
}
