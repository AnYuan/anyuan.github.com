import type { Locale } from './config';

export interface TagDefinition {
  slug: string;
  labels: Record<Locale, string>;
}

export const TAG_DEFINITIONS: readonly TagDefinition[] = [
  { slug: 'ios', labels: { zh: 'iOS', en: 'iOS', de: 'iOS', nl: 'iOS' } },
  { slug: 'objective-c', labels: { zh: 'Objective-C', en: 'Objective-C', de: 'Objective-C', nl: 'Objective-C' } },
  { slug: 'swift', labels: { zh: 'Swift', en: 'Swift', de: 'Swift', nl: 'Swift' } },
  {
    slug: 'swift-source-code',
    labels: {
      zh: 'Swift 源码',
      en: 'Swift Source Code',
      de: 'Swift-Quellcode',
      nl: 'Swift-broncode',
    },
  },
  { slug: 'combine', labels: { zh: 'Combine', en: 'Combine', de: 'Combine', nl: 'Combine' } },
  { slug: 'c', labels: { zh: 'C', en: 'C', de: 'C', nl: 'C' } },
  { slug: 'linux', labels: { zh: 'Linux', en: 'Linux', de: 'Linux', nl: 'Linux' } },
  { slug: 'shell', labels: { zh: 'Shell', en: 'Shell', de: 'Shell', nl: 'Shell' } },
  { slug: 'unix', labels: { zh: 'Unix', en: 'Unix', de: 'Unix', nl: 'Unix' } },
  { slug: 'sqlite', labels: { zh: 'SQLite', en: 'SQLite', de: 'SQLite', nl: 'SQLite' } },
  { slug: 'phonegap', labels: { zh: 'PhoneGap', en: 'PhoneGap', de: 'PhoneGap', nl: 'PhoneGap' } },
  {
    slug: 'algorithms',
    labels: { zh: '算法', en: 'Algorithms', de: 'Algorithmen', nl: 'Algoritmen' },
  },
  {
    slug: 'debugging',
    labels: { zh: '调试', en: 'Debugging', de: 'Debugging', nl: 'Debugging' },
  },
  {
    slug: 'tools',
    labels: { zh: '工具', en: 'Tools', de: 'Werkzeuge', nl: 'Tools' },
  },
  {
    slug: 'programming',
    labels: { zh: '编程思想', en: 'Programming', de: 'Programmierung', nl: 'Programmeren' },
  },
  {
    slug: 'reading',
    labels: { zh: '读书笔记', en: 'Reading Notes', de: 'Lesenotizen', nl: 'Leesnotities' },
  },
  {
    slug: 'essays',
    labels: { zh: '随笔', en: 'Essays', de: 'Notizen', nl: 'Notities' },
  },
  {
    slug: 'indie-dev',
    labels: { zh: '独立开发', en: 'Indie Dev', de: 'Indie-Entwicklung', nl: 'Indie-ontwikkeling' },
  },
  {
    slug: 'engineering',
    labels: { zh: '工程实践', en: 'Engineering', de: 'Software-Engineering', nl: 'Engineering' },
  },
  {
    slug: 'going-global',
    labels: { zh: '出海', en: 'Going Global', de: 'Internationalisierung', nl: 'Internationaal' },
  },
  {
    slug: 'product-design',
    labels: { zh: '产品设计', en: 'Product Design', de: 'Produktdesign', nl: 'Productontwerp' },
  },
  {
    slug: 'performance',
    labels: { zh: '性能优化', en: 'Performance', de: 'Performance', nl: 'Prestaties' },
  },
  {
    slug: 'architecture',
    labels: { zh: '架构设计', en: 'Architecture', de: 'Architektur', nl: 'Architectuur' },
  },
  {
    slug: 'interaction-design',
    labels: { zh: '交互设计', en: 'Interaction Design', de: 'Interaktionsdesign', nl: 'Interactieontwerp' },
  },
  { slug: 'qframe-3d', labels: { zh: 'QFrame 3D', en: 'QFrame 3D', de: 'QFrame 3D', nl: 'QFrame 3D' } },
  { slug: 'ai-agent', labels: { zh: 'AI Agent', en: 'AI Agent', de: 'AI Agent', nl: 'AI Agent' } },
  { slug: 'webgl', labels: { zh: 'WebGL', en: 'WebGL', de: 'WebGL', nl: 'WebGL' } },
  { slug: 'ipados', labels: { zh: 'iPadOS', en: 'iPadOS', de: 'iPadOS', nl: 'iPadOS' } },
  { slug: 'app-store', labels: { zh: 'App Store', en: 'App Store', de: 'App Store', nl: 'App Store' } },
  { slug: 'vision', labels: { zh: 'Vision', en: 'Vision', de: 'Vision', nl: 'Vision' } },
  { slug: 'remotion', labels: { zh: 'Remotion', en: 'Remotion', de: 'Remotion', nl: 'Remotion' } },
  { slug: 'typescript', labels: { zh: 'TypeScript', en: 'TypeScript', de: 'TypeScript', nl: 'TypeScript' } },
  { slug: 'blender', labels: { zh: 'Blender', en: 'Blender', de: 'Blender', nl: 'Blender' } },
];

export const TAG_SLUG_MAP: Record<string, string> = {};
const TAG_LABELS_BY_SLUG: Record<string, Record<Locale, string>> = {};
const REGISTERED_ALIASES_BY_SLUG = new Map<string, Set<string>>();

for (const def of TAG_DEFINITIONS) {
  TAG_LABELS_BY_SLUG[def.slug] = def.labels;
  const aliases = new Set<string>([def.slug.toLowerCase()]);
  TAG_SLUG_MAP[def.slug] = def.slug;

  for (const label of Object.values(def.labels)) {
    const trimmed = label.trim();
    const lowered = trimmed.toLowerCase();
    aliases.add(lowered);
    TAG_SLUG_MAP[trimmed] = def.slug;
    TAG_SLUG_MAP[lowered] = def.slug;
  }

  REGISTERED_ALIASES_BY_SLUG.set(def.slug, aliases);
}

export function getTagSlug(tag: string): string {
  const trimmed = tag.trim();
  const exact = TAG_SLUG_MAP[trimmed];
  if (exact) return exact;

  const lower = trimmed.toLowerCase();
  const mappedLower = TAG_SLUG_MAP[lower];
  if (mappedLower) return mappedLower;

  const ascii = lower
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!ascii) {
    throw new Error(
      `Unmapped non-ASCII tag "${tag}". Register its slug and translations in src/i18n/tags.ts.`,
    );
  }
  return ascii;
}

export function getTagDisplayName(tagOrSlug: string, locale: Locale): string {
  const slug = getTagSlug(tagOrSlug);
  return TAG_LABELS_BY_SLUG[slug]?.[locale] ?? tagOrSlug;
}

export interface TagInfo<T = unknown> {
  name: string;
  slug: string;
  count: number;
  posts: T[];
}

export function collectTags<T extends { data: { tags: string[] } }>(
  posts: readonly T[],
  locale: Locale = 'zh',
): TagInfo<T>[] {
  const map = new Map<string, TagInfo<T>>();
  const rawBySlug = new Map<string, Set<string>>();

  for (const post of posts) {
    for (const tag of post.data.tags) {
      const normalizedRaw = tag.trim().toLowerCase();
      const slug = getTagSlug(tag);
      const registeredAliases = REGISTERED_ALIASES_BY_SLUG.get(slug);
      const seenRaw = rawBySlug.get(slug) ?? new Set<string>();

      if (seenRaw.size > 0 && !seenRaw.has(normalizedRaw)) {
        const bothRegistered =
          Boolean(registeredAliases?.has(normalizedRaw)) &&
          [...seenRaw].every((prev) => Boolean(registeredAliases?.has(prev)));
        if (!bothRegistered) {
          throw new Error(
            `Tag slug collision for "${slug}": distinct tags [${[...seenRaw, normalizedRaw].join(', ')}] map to the same slug.`,
          );
        }
      }
      seenRaw.add(normalizedRaw);
      rawBySlug.set(slug, seenRaw);

      const existing = map.get(slug);
      if (existing) {
        existing.count += 1;
        existing.posts.push(post);
      } else {
        map.set(slug, {
          name: getTagDisplayName(tag, locale),
          slug,
          count: 1,
          posts: [post],
        });
      }
    }
  }

  const sortLocale = locale === 'zh' ? 'zh-CN' : locale;
  return Array.from(map.values()).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name, sortLocale),
  );
}
