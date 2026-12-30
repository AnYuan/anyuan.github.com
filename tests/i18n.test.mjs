import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import {
  buildAllLocaleAlternates,
  buildAlternateLinks,
  localePath,
  rssPath,
  stripLocalePrefix,
} from '../src/i18n/config.ts';
import { collectTags, getTagDisplayName, getTagSlug } from '../src/i18n/tags.ts';
import {
  estimateReadingTime,
  filterPublishedPosts,
  getPostLocale,
  getPostSlug,
  getPostUrl,
  getTranslationMap,
  resolvePostLanguageLinks,
} from '../src/utils/post-helpers.ts';

test('localePath preserves trailing slashes and file extensions', () => {
  assert.equal(localePath('zh', '/'), '/');
  assert.equal(localePath('zh', '/projects'), '/projects/');
  assert.equal(localePath('zh', '/rss.xml'), '/rss.xml');
  assert.equal(localePath('en', '/'), '/en/');
  assert.equal(localePath('en', '/projects'), '/en/projects/');
  assert.equal(localePath('de', '/blog/'), '/de/blog/');
  assert.equal(localePath('nl', '/tags/ios'), '/nl/tags/ios/');
  assert.equal(localePath('en', '/rss.xml'), '/en/rss.xml');
});

test('rssPath and stripLocalePrefix behave consistently', () => {
  assert.equal(rssPath('zh'), '/rss.xml');
  assert.equal(rssPath('en'), '/en/rss.xml');
  assert.equal(rssPath('de'), '/de/rss.xml');
  assert.equal(rssPath('nl'), '/nl/rss.xml');

  assert.deepEqual(stripLocalePrefix('/'), { locale: 'zh', path: '/' });
  assert.deepEqual(stripLocalePrefix('/projects/'), { locale: 'zh', path: '/projects/' });
  assert.deepEqual(stripLocalePrefix('/en'), { locale: 'en', path: '/' });
  assert.deepEqual(stripLocalePrefix('/de/blog/'), { locale: 'de', path: '/blog/' });
  assert.deepEqual(stripLocalePrefix('/nl/tags/ios'), { locale: 'nl', path: '/tags/ios/' });
});

test('buildAlternateLinks sets x-default to English on multi-locale pages and omits it for single-locale', () => {
  const single = buildAlternateLinks({ zh: '/blog/only-zh/' });
  assert.deepEqual(single, [{ hreflang: 'zh-CN', path: '/blog/only-zh/', locale: 'zh' }]);

  const multiNoEn = buildAlternateLinks({ zh: '/blog/a/', de: '/de/blog/a/' });
  assert.deepEqual(multiNoEn, [
    { hreflang: 'zh-CN', path: '/blog/a/', locale: 'zh' },
    { hreflang: 'de', path: '/de/blog/a/', locale: 'de' },
    { hreflang: 'x-default', path: '/blog/a/' },
  ]);

  const all = buildAllLocaleAlternates('/projects/');
  assert.deepEqual(all, [
    { hreflang: 'zh-CN', path: '/projects/', locale: 'zh' },
    { hreflang: 'en', path: '/en/projects/', locale: 'en' },
    { hreflang: 'de', path: '/de/projects/', locale: 'de' },
    { hreflang: 'nl', path: '/nl/projects/', locale: 'nl' },
    { hreflang: 'x-default', path: '/en/projects/' },
  ]);
});

test('getPostLocale, getPostSlug, and getPostUrl validate directory and frontmatter', () => {
  const zhPost = { id: 'hello-world', data: { date: new Date('2026-01-01'), draft: false, tags: [] } };
  const enPost = {
    id: 'en/hello-world',
    data: { date: new Date('2026-01-01'), draft: false, tags: [], lang: 'en' },
  };

  assert.equal(getPostLocale(zhPost), 'zh');
  assert.equal(getPostSlug(zhPost), 'hello-world');
  assert.equal(getPostUrl(zhPost), '/blog/hello-world/');

  assert.equal(getPostLocale(enPost), 'en');
  assert.equal(getPostSlug(enPost), 'hello-world');
  assert.equal(getPostUrl(enPost), '/en/blog/hello-world/');

  assert.throws(() =>
    getPostLocale({
      id: 'fr/hello-world',
      data: { date: new Date('2026-01-01'), draft: false, tags: [] },
    }),
  );
  assert.throws(() =>
    getPostLocale({
      id: 'de/hello-world',
      data: { date: new Date('2026-01-01'), draft: false, tags: [], lang: 'en' },
    }),
  );
});

test('filterPublishedPosts excludes drafts and preserves future-dated posts', () => {
  const posts = [
    { id: 'future-post', data: { date: new Date('2099-05-01T00:00:00Z'), draft: false, tags: [] } },
    { id: 'draft-post', data: { date: new Date('2026-12-30T00:00:00Z'), draft: true, tags: [] } },
    { id: 'en/english-post', data: { date: new Date('2026-12-20T00:00:00Z'), draft: false, tags: [] } },
    { id: 'older-zh', data: { date: new Date('2020-01-01T00:00:00Z'), draft: false, tags: [] } },
  ];

  const zh = filterPublishedPosts(posts, 'zh');
  assert.deepEqual(
    zh.map((p) => p.id),
    ['future-post', 'older-zh'],
  );

  const en = filterPublishedPosts(posts, 'en');
  assert.deepEqual(
    en.map((p) => p.id),
    ['en/english-post'],
  );
});

test('getTranslationMap excludes drafts, rejects duplicates, and resolves language switcher fallbacks', () => {
  const zh = { id: 'sample-post', data: { date: new Date('2026-01-01'), draft: false, tags: [] } };
  const en = { id: 'en/sample-post', data: { date: new Date('2026-01-01'), draft: false, tags: [] } };
  const deDraft = { id: 'de/sample-post', data: { date: new Date('2026-01-01'), draft: true, tags: [] } };

  const map = getTranslationMap([zh, en, deDraft]);
  assert.deepEqual(resolvePostLanguageLinks(zh, map), {
    zh: '/blog/sample-post/',
    en: '/en/blog/sample-post/',
    de: '/de/blog/',
    nl: '/nl/blog/',
  });

  const duplicateZh = {
    id: 'sample-post-copy',
    data: { date: new Date('2026-01-02'), draft: false, tags: [], translationKey: 'sample-post' },
  };
  assert.throws(() => getTranslationMap([zh, duplicateZh]));
});

test('getTagSlug fixes all 7 2026 Chinese tags, maps aliases, and rejects unmapped non-ASCII', () => {
  const expected = [
    ['独立开发', 'indie-dev'],
    ['工程实践', 'engineering'],
    ['出海', 'going-global'],
    ['产品设计', 'product-design'],
    ['性能优化', 'performance'],
    ['架构设计', 'architecture'],
    ['交互设计', 'interaction-design'],
  ];

  for (const [label, slug] of expected) {
    assert.equal(getTagSlug(label), slug);
  }

  assert.equal(getTagSlug('Swift 源码'), 'swift-source-code');
  assert.equal(getTagSlug('Swift Source Code'), 'swift-source-code');
  assert.equal(getTagDisplayName('独立开发', 'en'), 'Indie Dev');
  assert.equal(getTagDisplayName('indie-dev', 'de'), 'Indie-Entwicklung');
  assert.equal(getTagDisplayName('indie-dev', 'nl'), 'Indie-ontwikkeling');
  assert.throws(() => getTagSlug('未知中文标签'));
});

test('all published blog posts produce zero tag slug collisions', async () => {
  const blogDir = path.join(process.cwd(), 'src', 'content', 'blog');
  const files = (await fs.readdir(blogDir)).filter((f) => f.endsWith('.md')).sort();
  const entries = [];

  for (const file of files) {
    const content = await fs.readFile(path.join(blogDir, file), 'utf8');
    const fm = content.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
    if (/^draft:\s*true/m.test(fm)) continue;

    let tags = [];
    const inlineMatch = fm.match(/^tags:\s*\[([^\]]*)\]/m);
    if (inlineMatch) {
      tags = inlineMatch[1]
        .split(',')
        .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean);
    } else {
      const blockMatch = fm.match(/^tags:\s*\r?\n((?:\s+-\s+.+\r?\n?)+)/m);
      if (blockMatch) {
        tags = blockMatch[1]
          .split(/\r?\n/)
          .map((line) => line.replace(/^\s+-\s+/, '').trim().replace(/^['"]|['"]$/g, ''))
          .filter(Boolean);
      }
    }
    entries.push({ data: { tags } });
  }

  const collected = collectTags(entries, 'zh');
  assert.ok(collected.length >= 25);
  assert.equal(
    collected.some((tag) => tag.slug === 'tag'),
    false,
  );
  const uniqueSlugs = new Set(collected.map((tag) => tag.slug));
  assert.equal(uniqueSlugs.size, collected.length);
});

test('estimateReadingTime preserves German and Dutch diacritic words and mixes CJK + Latin', () => {
  const germanWords = ['Übersetzung', 'Größe', 'für', 'Möglichkeit', 'Prüfung', 'geïnspireerd', 'coördinatie'];
  const text180 = Array.from({ length: 180 }, (_, i) => germanWords[i % germanWords.length]).join(' ');
  assert.equal(estimateReadingTime(text180), 1);

  const text250 = Array.from({ length: 250 }, (_, i) => germanWords[i % germanWords.length]).join(' ');
  assert.equal(estimateReadingTime(text250), 2);

  // 200 CJK chars (~0.57 min) + 120 Latin accented words (0.60 min) => ceil(1.17) = 2 min
  const mixed = `${'文'.repeat(200)} ${Array.from({ length: 120 }, () => 'Übersetzung').join(' ')}`;
  assert.equal(estimateReadingTime(mixed), 2);
});

test('collectTags allows registered multilingual aliases and mixed case while rejecting unexpected collisions', () => {
  const aliased = collectTags(
    [
      { data: { tags: ['独立开发', 'WebGL'] } },
      { data: { tags: ['Indie Dev', 'webgl'] } },
      { data: { tags: ['indie-dev'] } },
    ],
    'en',
  );

  const indie = aliased.find((tag) => tag.slug === 'indie-dev');
  const webgl = aliased.find((tag) => tag.slug === 'webgl');
  assert.ok(indie);
  assert.equal(indie.name, 'Indie Dev');
  assert.equal(indie.count, 3);
  assert.ok(webgl);
  assert.equal(webgl.name, 'WebGL');
  assert.equal(webgl.count, 2);

  assert.throws(() =>
    collectTags(
      [
        { data: { tags: ['foo!'] } },
        { data: { tags: ['foo?'] } },
      ],
      'en',
    ),
  );
});
