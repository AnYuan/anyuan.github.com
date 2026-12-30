import fs from 'node:fs/promises';
import path from 'node:path';
import { collectTags, getTagSlug } from '../src/i18n/tags.ts';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const SRC_DIR = path.join(ROOT, 'src');
const BLOG_SRC_DIR = path.join(SRC_DIR, 'content', 'blog');

const LOCALES = ['zh', 'en', 'de', 'nl'];
const HTML_LANG = { zh: 'zh-CN', en: 'en', de: 'de', nl: 'nl' };
const RSS_LANG = { zh: 'zh-cn', en: 'en', de: 'de', nl: 'nl' };
const NON_DEFAULT_PREFIX_SET = new Set(['en', 'de', 'nl']);

const PRIVATE_TERMS = [
  'quadro-3d',
  'zenith',
  'puyue',
  'voia',
  'synapse',
  'babylog',
  'abacus',
  'mymoney',
  'myagent',
  'lalema',
  'mybabysleepplan',
  'informationcollector',
  'anyuan/blog',
  'anyuan/notes',
];

const BANNED_STRINGS = ['yoursite.com', 'fonts.googleapis.com'];

const REQUIRED_SOCIAL_URLS = [
  'https://github.com/AnYuan',
  'https://x.com/DongAnyuan',
  'https://www.linkedin.com/in/anyuan-dong-22269635/',
];

const FIXED_2026_ZH_TAG_SLUGS = [
  'indie-dev',
  'engineering',
  'going-global',
  'product-design',
  'performance',
  'architecture',
  'interaction-design',
];

function localePrefix(locale) {
  return locale === 'zh' ? '' : `${locale}/`;
}

function localeRssRel(locale) {
  return locale === 'zh' ? 'rss.xml' : `${locale}/rss.xml`;
}

function localeRssHref(locale) {
  return `/${localeRssRel(locale)}`;
}

function localeSubPath(locale, subPath) {
  if (locale === 'zh') return subPath;
  return subPath === '/' ? `/${locale}/` : `/${locale}${subPath}`;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Verification failed: ${message}`);
  }
}

function extractBlock(html, openTagPrefix, closeTag, context) {
  const start = html.indexOf(openTagPrefix);
  assert(start !== -1, `Missing ${openTagPrefix} block in ${context}`);
  const end = html.indexOf(closeTag, start);
  assert(end !== -1, `Unclosed ${openTagPrefix} block in ${context}`);
  return html.slice(start, end + closeTag.length);
}

function assertSocialLinksInBlock(blockHtml, context) {
  for (const url of REQUIRED_SOCIAL_URLS) {
    const tagRe = new RegExp(`<a\\b[^>]*href="${escapeRegExp(url)}"[^>]*>`, 'g');
    const matches = [...blockHtml.matchAll(tagRe)];
    assert(matches.length > 0, `Missing social link ${url} in ${context}`);
    for (const m of matches) {
      const tag = m[0];
      assert(tag.includes('target="_blank"'), `Social link ${url} missing target="_blank" in ${context}`);
      assert(tag.includes('rel="noopener noreferrer"'), `Social link ${url} missing rel="noopener noreferrer" in ${context}`);
    }
  }
}

async function walkFiles(dir) {
  const results = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(full)));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function extractFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match ? match[1] : null;
}

function extractFrontmatterValue(content, key) {
  const fm = extractFrontmatter(content);
  if (!fm) return null;
  const lineRe = new RegExp(`^${key}:\\s*(.+)$`, 'm');
  const lineMatch = fm.match(lineRe);
  if (!lineMatch) return null;
  const raw = lineMatch[1].trim();
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    return raw.slice(1, -1);
  }
  return raw;
}

function extractFrontmatterTags(content) {
  const fm = extractFrontmatter(content);
  if (!fm) return [];
  const inlineMatch = fm.match(/^tags:\s*\[([^\]]*)\]/m);
  if (inlineMatch) {
    return inlineMatch[1]
      .split(',')
      .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
      .filter(Boolean);
  }
  const blockMatch = fm.match(/^tags:\s*\r?\n((?:\s+-\s+.+\r?\n?)+)/m);
  if (blockMatch) {
    return blockMatch[1]
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s+-\s+/, '').trim().replace(/^['"]|['"]$/g, ''))
      .filter(Boolean);
  }
  return [];
}

function parseAttributes(tagStr) {
  const attrs = {};
  const attrRe = /([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  for (const m of tagStr.matchAll(attrRe)) {
    attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
  }
  return attrs;
}

function htmlFileToUrlPath(htmlFile) {
  const rel = path.relative(DIST_DIR, htmlFile).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) {
    return `/${rel.slice(0, -'index.html'.length)}`;
  }
  return `/${rel}`;
}

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function forbiddenUrlsForDraft(draft) {
  if (draft.locale === 'zh') {
    return LOCALES.map((loc) => (loc === 'zh' ? `/blog/${draft.slug}/` : `/${loc}/blog/${draft.slug}/`));
  }
  return [`/${draft.locale}/blog/${draft.slug}/`];
}

function assertNoAutoRedirect(text, sourceLabel) {
  const lower = text.toLowerCase();
  assert(
    !lower.includes('navigator.language'),
    `Auto-redirect violation: "navigator.language" found in ${sourceLabel}`,
  );
  assert(
    !lower.includes('accept-language'),
    `Auto-redirect violation: "accept-language" found in ${sourceLabel}`,
  );
}

async function scanBlogSources() {
  const allFiles = (await walkFiles(BLOG_SRC_DIR))
    .filter((filePath) => filePath.endsWith('.md'))
    .sort();
  assert(allFiles.length > 0, 'Expected at least 1 markdown file in src/content/blog/');

  const publishedByLocale = { zh: [], en: [], de: [], nl: [] };
  const draftPosts = [];

  for (const filePath of allFiles) {
    const rel = path.relative(BLOG_SRC_DIR, filePath).split(path.sep).join('/');
    const slashIndex = rel.indexOf('/');
    let locale = 'zh';
    let slug = rel.replace(/\.md$/, '');
    if (slashIndex !== -1) {
      const dirPrefix = rel.slice(0, slashIndex);
      assert(
        NON_DEFAULT_PREFIX_SET.has(dirPrefix),
        `Unsupported blog subdirectory "${dirPrefix}/" in src/content/blog/${rel}`,
      );
      locale = dirPrefix;
      slug = rel.slice(slashIndex + 1).replace(/\.md$/, '');
    }

    const content = await fs.readFile(filePath, 'utf8');
    const fmLang = extractFrontmatterValue(content, 'lang');
    if (fmLang) {
      assert(
        fmLang === locale,
        `Frontmatter lang="${fmLang}" mismatches directory locale "${locale}" in src/content/blog/${rel}`,
      );
    }

    const isDraft = extractFrontmatterValue(content, 'draft') === 'true';
    const legacyPath = extractFrontmatterValue(content, 'legacyPath');
    if (locale !== 'zh') {
      assert(!legacyPath, `Non-default locale post src/content/blog/${rel} must not define legacyPath`);
    }
    const tags = extractFrontmatterTags(content);
    const entry = { rel, slug, locale, legacyPath, tags };

    if (isDraft) {
      draftPosts.push(entry);
    } else {
      publishedByLocale[locale].push(entry);
    }
  }

  return { allFiles, publishedByLocale, draftPosts };
}

async function main() {
  // 1. Check required global artifacts in dist/
  assert(await exists(DIST_DIR), 'dist/ does not exist. Run npm run build first.');
  for (const rel of ['404.html', 'robots.txt', 'sitemap-index.xml', 'favicon.svg']) {
    const full = path.join(DIST_DIR, rel);
    assert(await exists(full), `Missing required output file: dist/${rel}`);
    const stat = await fs.stat(full);
    assert(stat.size > 0, `Empty output file: dist/${rel}`);
  }

  const robotsTxt = await fs.readFile(path.join(DIST_DIR, 'robots.txt'), 'utf8');
  assert(robotsTxt.includes('User-agent: *'), 'robots.txt missing "User-agent: *"');
  assert(robotsTxt.includes('Allow: /'), 'robots.txt missing "Allow: /"');
  const sitemapLineMatch = robotsTxt.match(/^Sitemap:\s*(\S+)\s*$/m);
  assert(sitemapLineMatch, 'robots.txt missing Sitemap line');
  const sitemapUrl = new URL(sitemapLineMatch[1]);
  assert(
    sitemapUrl.pathname === '/sitemap-index.xml',
    `robots.txt Sitemap path should be /sitemap-index.xml, got ${sitemapUrl.pathname}`,
  );
  const siteOrigin = sitemapUrl.origin;

  // 2. Check all 4 locales' core files and <html lang>
  for (const locale of LOCALES) {
    const prefix = localePrefix(locale);
    const requiredFiles = [
      `${prefix}index.html`,
      `${prefix}projects/index.html`,
      `${prefix}blog/index.html`,
      `${prefix}about/index.html`,
      localeRssRel(locale),
    ];
    for (const rel of requiredFiles) {
      const full = path.join(DIST_DIR, rel);
      assert(await exists(full), `Missing required locale output file: dist/${rel}`);
      const stat = await fs.stat(full);
      assert(stat.size > 0, `Empty locale output file: dist/${rel}`);
    }

    for (const rel of [
      `${prefix}index.html`,
      `${prefix}projects/index.html`,
      `${prefix}blog/index.html`,
      `${prefix}about/index.html`,
    ]) {
      const html = await fs.readFile(path.join(DIST_DIR, rel), 'utf8');
      const htmlLangMatch = html.match(/<html\b[^>]*\blang="([^"]+)"/i);
      assert(htmlLangMatch, `Missing <html lang> in dist/${rel}`);
      assert(
        htmlLangMatch[1] === HTML_LANG[locale],
        `Expected <html lang="${HTML_LANG[locale]}"> in dist/${rel}, got "${htmlLangMatch[1]}"`,
      );
    }
  }

  // 3. Scan blog sources recursively & check per-locale built posts + RSS parity
  const { allFiles, publishedByLocale, draftPosts } = await scanBlogSources();
  const totalPublished = LOCALES.reduce((sum, loc) => sum + publishedByLocale[loc].length, 0);
  assert(publishedByLocale.zh.length > 0, 'Expected at least 1 published Chinese post');
  assert(
    totalPublished + draftPosts.length === allFiles.length,
    `Post classification mismatch: ${totalPublished} published + ${draftPosts.length} drafts !== ${allFiles.length} total`,
  );

  const builtCountSummary = [];
  for (const locale of LOCALES) {
    const prefix = localePrefix(locale);
    const blogDir = path.join(DIST_DIR, `${prefix}blog`);
    const blogEntries = await fs.readdir(blogDir, { withFileTypes: true });
    const distSlugs = blogEntries.filter((e) => e.isDirectory()).map((e) => e.name).sort();
    const expectedPosts = publishedByLocale[locale];

    assert(
      distSlugs.length === expectedPosts.length,
      `Locale "${locale}": expected ${expectedPosts.length} built post dirs in dist/${prefix}blog/, found ${distSlugs.length}`,
    );
    for (const post of expectedPosts) {
      assert(
        distSlugs.includes(post.slug),
        `Locale "${locale}": published post missing from dist/${prefix}blog/: ${post.slug}`,
      );
    }
    for (const draft of draftPosts) {
      if (draft.locale !== 'zh' && draft.locale !== locale) continue;
      assert(
        !distSlugs.includes(draft.slug),
        `Locale "${locale}": draft slug leaked into dist/${prefix}blog/: ${draft.slug}`,
      );
    }

    if (locale === 'zh') {
      assert(distSlugs.includes('four-thousand-weeks'), 'Missing recovered post dist/blog/four-thousand-weeks/');
    }

    const rssFile = localeRssRel(locale);
    const rssBody = await fs.readFile(path.join(DIST_DIR, rssFile), 'utf8');
    const expectedChannelLink = `${siteOrigin}${localeSubPath(locale, '/')}`;
    assert(
      rssBody.includes(`<link>${expectedChannelLink}</link>`),
      `Expected <link>${expectedChannelLink}</link> in dist/${rssFile}`,
    );
    assert(
      rssBody.includes(`<language>${RSS_LANG[locale]}</language>`),
      `Expected <language>${RSS_LANG[locale]}</language> in dist/${rssFile}`,
    );
    const rssItemCount = (rssBody.match(/<item>/g) || []).length;
    assert(
      rssItemCount === expectedPosts.length,
      `Locale "${locale}": expected ${expectedPosts.length} <item> entries in dist/${rssFile}, found ${rssItemCount}`,
    );
    for (const post of expectedPosts) {
      const expectedUrlPath = locale === 'zh' ? `/blog/${post.slug}/` : `/${locale}/blog/${post.slug}/`;
      assert(
        rssBody.includes(`<link>${siteOrigin}${expectedUrlPath}</link>`),
        `Locale "${locale}": published post <link>${siteOrigin}${expectedUrlPath}</link> missing from dist/${rssFile}`,
      );
    }

    builtCountSummary.push(`${locale}:${distSlugs.length}`);
  }

  // 4. Draft zero leakage across all 4 locales' index/blog/rss + sitemaps + all HTML href/hreflang
  const distFiles = await walkFiles(DIST_DIR);
  const sitemapFiles = distFiles.filter((f) => /sitemap.*\.xml$/i.test(path.basename(f)));
  assert(sitemapFiles.length > 0, 'Expected at least one sitemap XML file in dist/');

  for (const locale of LOCALES) {
    const prefix = localePrefix(locale);
    for (const rel of [`${prefix}index.html`, `${prefix}blog/index.html`, localeRssRel(locale)]) {
      const body = await fs.readFile(path.join(DIST_DIR, rel), 'utf8');
      for (const draft of draftPosts) {
        for (const forbidden of forbiddenUrlsForDraft(draft)) {
          assert(!body.includes(forbidden), `Draft URL ${forbidden} leaked into dist/${rel}`);
        }
      }
    }
  }

  for (const sitemapFile of sitemapFiles) {
    const body = await fs.readFile(sitemapFile, 'utf8');
    const rel = path.relative(DIST_DIR, sitemapFile);
    for (const draft of draftPosts) {
      for (const forbidden of forbiddenUrlsForDraft(draft)) {
        assert(!body.includes(forbidden), `Draft URL ${forbidden} leaked into dist/${rel}`);
      }
    }
  }

  const htmlFiles = distFiles.filter((f) => f.endsWith('.html'));
  for (const htmlFile of htmlFiles) {
    const html = await fs.readFile(htmlFile, 'utf8');
    const rel = path.relative(DIST_DIR, htmlFile);
    for (const draft of draftPosts) {
      const slugPattern =
        draft.locale === 'zh'
          ? new RegExp(`(?:href|hreflang)="[^"]*/blog/${escapeRegExp(draft.slug)}/[^"]*"`)
          : new RegExp(`(?:href|hreflang)="[^"]*/${draft.locale}/blog/${escapeRegExp(draft.slug)}/[^"]*"`);
      assert(!slugPattern.test(html), `Draft slug "${draft.slug}" leaked in href/hreflang of dist/${rel}`);
    }
    // Verify zero Accept-Language / navigator.language auto-redirect inside <script> tags
    for (const scriptMatch of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
      assertNoAutoRedirect(scriptMatch[1], `dist/${rel} <script>`);
    }
  }

  // Also scan built JS bundles and active source code directories (excluding blog prose)
  for (const jsFile of distFiles.filter((f) => f.endsWith('.js'))) {
    const jsText = await fs.readFile(jsFile, 'utf8');
    assertNoAutoRedirect(jsText, path.relative(ROOT, jsFile));
  }
  for (const dirName of ['layouts', 'components', 'views', 'pages', 'integrations']) {
    const targetDir = path.join(SRC_DIR, dirName);
    if (!(await exists(targetDir))) continue;
    for (const srcCodeFile of await walkFiles(targetDir)) {
      if (!/\.(astro|ts|tsx|js|mjs)$/i.test(srcCodeFile)) continue;
      const codeText = await fs.readFile(srcCodeFile, 'utf8');
      assertNoAutoRedirect(codeText, path.relative(ROOT, srcCodeFile));
    }
  }

  // 5. Full-site bidirectional hreflang closure & x-default -> /en/... verification
  const pageIndex = new Map();
  for (const htmlFile of htmlFiles) {
    const rel = path.relative(DIST_DIR, htmlFile).split(path.sep).join('/');
    if (rel === '404.html') continue;
    const html = await fs.readFile(htmlFile, 'utf8');
    if (/<meta\s+name="robots"\s+content="noindex"/i.test(html)) continue;

    const urlPath = htmlFileToUrlPath(htmlFile);
    const htmlLangMatch = html.match(/<html\b[^>]*\blang="([^"]+)"/i);
    assert(htmlLangMatch, `Missing <html lang> in indexable page dist/${rel}`);
    const pageLang = htmlLangMatch[1];

    const alternates = [];
    for (const linkMatch of html.matchAll(/<link\b[^>]*>/gi)) {
      const attrs = parseAttributes(linkMatch[0]);
      if (attrs.rel === 'alternate' && attrs.hreflang && attrs.href) {
        alternates.push({ hreflang: attrs.hreflang, href: attrs.href });
      }
    }

    pageIndex.set(urlPath, { rel, pageLang, alternates });
  }

  let verifiedHreflangLinks = 0;
  for (const [sourcePath, info] of pageIndex.entries()) {
    const seenHreflangs = new Set();
    const localeAlternates = info.alternates.filter((a) => a.hreflang !== 'x-default');
    const xDefaultAlternates = info.alternates.filter((a) => a.hreflang === 'x-default');

    for (const alt of info.alternates) {
      assert(
        !seenHreflangs.has(alt.hreflang),
        `Duplicate hreflang="${alt.hreflang}" in dist/${info.rel}`,
      );
      seenHreflangs.add(alt.hreflang);

      let parsed;
      try {
        parsed = new URL(alt.href);
      } catch {
        throw new Error(`Verification failed: Invalid hreflang URL "${alt.href}" in dist/${info.rel}`);
      }
      assert(
        parsed.origin === siteOrigin,
        `hreflang origin mismatch in dist/${info.rel}: expected ${siteOrigin}, got ${parsed.origin}`,
      );
      const targetInfo = pageIndex.get(parsed.pathname);
      assert(
        targetInfo,
        `hreflang target missing or noindex: dist/${info.rel} (${alt.hreflang}) -> ${parsed.pathname}`,
      );

      if (alt.hreflang !== 'x-default') {
        assert(
          targetInfo.pageLang === alt.hreflang,
          `hreflang lang mismatch: dist/${info.rel} declares ${alt.hreflang} for ${parsed.pathname}, whose <html lang> is "${targetInfo.pageLang}"`,
        );
        const reciprocal = targetInfo.alternates.some((targetAlt) => {
          if (targetAlt.hreflang !== info.pageLang) return false;
          try {
            return new URL(targetAlt.href).pathname === sourcePath;
          } catch {
            return false;
          }
        });
        assert(
          reciprocal,
          `Non-reciprocal hreflang: dist/${info.rel} (${info.pageLang} -> ${alt.hreflang} ${parsed.pathname}) is not linked back from dist/${targetInfo.rel}`,
        );
      }
      verifiedHreflangLinks += 1;
    }

    if (localeAlternates.length >= 2) {
      assert(
        xDefaultAlternates.length === 1,
        `Multi-locale page dist/${info.rel} must declare exactly one hreflang="x-default"`,
      );
      const enAlt = localeAlternates.find((a) => a.hreflang === 'en');
      if (enAlt) {
        assert(
          xDefaultAlternates[0].href === enAlt.href,
          `x-default in dist/${info.rel} must point to English URL ${enAlt.href}, got ${xDefaultAlternates[0].href}`,
        );
      }
    } else if (localeAlternates.length === 1) {
      assert(
        xDefaultAlternates.length === 0,
        `Single-locale page dist/${info.rel} must not declare x-default`,
      );
    }
  }

  // Assert all 4 core pages emit all 4 locales + x-default -> /en/...
  for (const subPath of ['/', '/projects/', '/blog/', '/about/']) {
    for (const locale of LOCALES) {
      const pagePath = localeSubPath(locale, subPath);
      const info = pageIndex.get(pagePath);
      assert(info, `Core page missing from pageIndex: ${pagePath}`);
      const expectedEnHref = `${siteOrigin}${localeSubPath('en', subPath)}`;
      assert(
        info.alternates.length === 5,
        `Core page ${pagePath} expected 5 hreflang links (4 locales + x-default), found ${info.alternates.length}`,
      );
      const xDef = info.alternates.find((a) => a.hreflang === 'x-default');
      assert(
        xDef && xDef.href === expectedEnHref,
        `Core page ${pagePath} expected x-default -> ${expectedEnHref}`,
      );
    }
  }

  // 6. Verify tag slug zero collisions via shared collectTags() + fixed 2026 Chinese tags
  let verifiedTagChecks = 0;
  for (const locale of LOCALES) {
    for (const post of publishedByLocale[locale]) {
      for (const tag of post.tags) {
        const slug = getTagSlug(tag);
        assert(slug !== 'tag', `Tag "${tag}" collapsed to fallback slug "tag" in locale "${locale}"`);
        verifiedTagChecks += 1;
      }
    }
    collectTags(
      publishedByLocale[locale].map((p) => ({ data: { tags: p.tags } })),
      locale,
    );
  }
  assert(
    !(await exists(path.join(DIST_DIR, 'tags', 'tag'))),
    'Legacy collision page dist/tags/tag/ must not exist',
  );
  for (const slug of FIXED_2026_ZH_TAG_SLUGS) {
    assert(
      await exists(path.join(DIST_DIR, 'tags', slug, 'index.html')),
      `Expected fixed Chinese tag page dist/tags/${slug}/index.html`,
    );
  }

  // 7. Verify QFrame 3D card (Web, 3D, 490+, no 530+), social links, bio/experience, and Phase 1 fallback
  for (const locale of LOCALES) {
    const prefix = localePrefix(locale);
    for (const rel of [`${prefix}index.html`, `${prefix}projects/index.html`]) {
      const html = await fs.readFile(path.join(DIST_DIR, rel), 'utf8');
      assert(
        html.includes('QFrame 3D') && html.includes('<span>Web</span>') && html.includes('<span>3D</span>'),
        `Expected QFrame 3D with Web and 3D tags in dist/${rel}`,
      );
      assert(html.includes('490+'), `Expected QFrame 3D model count "490+" in dist/${rel}`);
      assert(!html.includes('530+'), `Found stale QFrame 3D model count "530+" in dist/${rel}`);
    }

    const indexHtml = await fs.readFile(path.join(DIST_DIR, `${prefix}index.html`), 'utf8');
    const heroBlock = extractBlock(indexHtml, '<section class="hero">', '</section>', `dist/${prefix}index.html`);
    assertSocialLinksInBlock(heroBlock, `dist/${prefix}index.html hero`);
    const indexFooterBlock = extractBlock(indexHtml, '<footer class="site-footer">', '</footer>', `dist/${prefix}index.html`);
    assertSocialLinksInBlock(indexFooterBlock, `dist/${prefix}index.html footer`);
    assert(
      indexFooterBlock.includes(`href="${localeRssHref(locale)}"`),
      `Missing RSS link ${localeRssHref(locale)} in dist/${prefix}index.html footer`,
    );

    const aboutHtml = await fs.readFile(path.join(DIST_DIR, `${prefix}about/index.html`), 'utf8');
    const aboutProseBlock = extractBlock(aboutHtml, '<div class="prose">', '</div>', `dist/${prefix}about/index.html`);
    assertSocialLinksInBlock(aboutProseBlock, `dist/${prefix}about/index.html prose`);
    const aboutFooterBlock = extractBlock(aboutHtml, '<footer class="site-footer">', '</footer>', `dist/${prefix}about/index.html`);
    assertSocialLinksInBlock(aboutFooterBlock, `dist/${prefix}about/index.html footer`);
    assert(
      aboutFooterBlock.includes(`href="${localeRssHref(locale)}"`),
      `Missing RSS link ${localeRssHref(locale)} in dist/${prefix}about/index.html footer`,
    );

    const experienceRowCount = (aboutProseBlock.match(/class="experience-row"/g) || []).length;
    assert(
      experienceRowCount === 6,
      `Expected 6 experience rows in dist/${prefix}about/index.html, found ${experienceRowCount}`,
    );

    if (locale === 'zh') {
      assert(
        heroBlock.includes('微软（苏州）') && heroBlock.includes('Apple 平台'),
        'Expected updated work experience bio (微软（苏州）, Apple 平台) in dist/index.html hero',
      );
      assert(
        aboutProseBlock.includes('完整履历见 LinkedIn ↗'),
        'Missing "完整履历见 LinkedIn ↗" link in dist/about/index.html prose',
      );
      const requiredExperienceCompanies = [
        '微软（中国）',
        'Daimler AG',
        '滴滴（DiDi）',
        '百度（Baidu）',
        'AIA · 高德 · 微博',
        '东软（Neusoft）',
      ];
      for (const company of requiredExperienceCompanies) {
        assert(
          aboutProseBlock.includes(company),
          `Missing experience entry "${company}" in dist/about/index.html prose`,
        );
      }
    } else if (publishedByLocale[locale].length === 0) {
      // Phase 1 graceful fallback experience on foreign locales with 0 translated posts
      const blogHtml = await fs.readFile(path.join(DIST_DIR, `${prefix}blog/index.html`), 'utf8');
      for (const [label, html] of [
        [`dist/${prefix}index.html`, indexHtml],
        [`dist/${prefix}blog/index.html`, blogHtml],
      ]) {
        assert(html.includes('locale-archive-note'), `Missing fallback notice (.locale-archive-note) in ${label}`);
        assert(html.includes('post-row-lang') && html.includes('>ZH<'), `Missing ZH badge (.post-row-lang) in ${label}`);
        assert(html.includes('href="/blog/'), `Missing real /blog/<slug>/ link in ${label}`);
      }
    }
  }

  // 8. Verify published legacy redirects -> /blog/<slug>/ and draft legacy redirects -> /blog/ + /archives/
  const zhPublished = publishedByLocale.zh;
  const expectedPublishedRedirects = zhPublished.filter((p) => Boolean(p.legacyPath)).length;
  let verifiedPublishedRedirects = 0;
  for (const post of zhPublished) {
    if (!post.legacyPath) continue;
    assert(
      post.legacyPath.startsWith('/') && post.legacyPath.endsWith('/'),
      `Invalid legacyPath in ${post.rel}: ${post.legacyPath}`,
    );
    const redirectHtmlPath = path.join(DIST_DIR, post.legacyPath.replace(/^\/+|\/+$/g, ''), 'index.html');
    assert(await exists(redirectHtmlPath), `Missing legacy redirect in dist: ${redirectHtmlPath}`);
    const redirectHtml = await fs.readFile(redirectHtmlPath, 'utf8');
    assert(redirectHtml.includes('http-equiv="refresh"'), `Redirect missing meta refresh: ${redirectHtmlPath}`);
    assert(redirectHtml.includes(`/blog/${post.slug}/`), `Redirect target mismatch in ${redirectHtmlPath}`);
    verifiedPublishedRedirects += 1;
  }
  assert(
    verifiedPublishedRedirects === expectedPublishedRedirects,
    `Expected ${expectedPublishedRedirects} published legacy redirects verified, got ${verifiedPublishedRedirects}`,
  );

  const zhDrafts = draftPosts.filter((p) => p.locale === 'zh');
  const expectedDraftRedirects = zhDrafts.filter((p) => Boolean(p.legacyPath)).length;
  let verifiedDraftRedirects = 0;
  for (const draft of zhDrafts) {
    if (!draft.legacyPath) continue;
    const redirectHtmlPath = path.join(DIST_DIR, draft.legacyPath.replace(/^\/+|\/+$/g, ''), 'index.html');
    assert(await exists(redirectHtmlPath), `Missing draft legacy redirect in dist: ${redirectHtmlPath}`);
    const redirectHtml = await fs.readFile(redirectHtmlPath, 'utf8');
    assert(redirectHtml.includes('http-equiv="refresh"'), `Draft redirect missing meta refresh: ${redirectHtmlPath}`);
    assert(
      redirectHtml.includes('url=/blog/"') && !redirectHtml.includes(`/blog/${draft.slug}/`),
      `Draft redirect must target /blog/ without exposing draft slug: ${redirectHtmlPath}`,
    );
    verifiedDraftRedirects += 1;
  }
  assert(
    verifiedDraftRedirects === expectedDraftRedirects,
    `Expected ${expectedDraftRedirects} draft legacy redirects verified, got ${verifiedDraftRedirects}`,
  );

  const archivesRedirect = path.join(DIST_DIR, 'archives', 'index.html');
  assert(await exists(archivesRedirect), 'Missing /archives/index.html redirect');
  const archivesHtml = await fs.readFile(archivesRedirect, 'utf8');
  assert(
    archivesHtml.includes('http-equiv="refresh"') && archivesHtml.includes('/blog/'),
    'Invalid /archives/index.html redirect',
  );

  // 9. Privacy & banned string scan across src/ and dist/
  const srcFiles = await walkFiles(SRC_DIR);
  for (const filePath of [...srcFiles, ...distFiles]) {
    if (!/\.(html|xml|txt|md|astro|ts|tsx|js|mjs|css|svg)$/i.test(filePath)) continue;
    const text = await fs.readFile(filePath, 'utf8');
    const lower = text.toLowerCase();

    for (const term of PRIVATE_TERMS) {
      assert(!lower.includes(term), `Privacy guard tripped: "${term}" found in ${path.relative(ROOT, filePath)}`);
    }

    if (filePath.startsWith(DIST_DIR)) {
      for (const banned of BANNED_STRINGS) {
        assert(!lower.includes(banned), `Banned string "${banned}" found in ${path.relative(ROOT, filePath)}`);
      }
    }
  }

  // 10. Internal link & local image/asset validation across all HTML files in dist/
  const brokenRefs = [];
  for (const htmlFile of htmlFiles) {
    const html = await fs.readFile(htmlFile, 'utf8');
    const attrMatches = html.matchAll(/\b(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g);
    for (const match of attrMatches) {
      const rawRef = match[1];
      const decodedRef = decodeURIComponent(rawRef);
      if (decodedRef === '/') {
        if (!(await exists(path.join(DIST_DIR, 'index.html')))) {
          brokenRefs.push(`${path.relative(DIST_DIR, htmlFile)} -> ${rawRef}`);
        }
        continue;
      }

      const rel = decodedRef.replace(/^\/+/, '');
      const directPath = path.join(DIST_DIR, rel);
      const indexPath = path.join(DIST_DIR, rel, 'index.html');
      const ok = (await exists(directPath)) || (await exists(indexPath));
      if (!ok) {
        brokenRefs.push(`${path.relative(DIST_DIR, htmlFile)} -> ${rawRef}`);
      }
    }
  }
  assert(brokenRefs.length === 0, `Broken internal links/assets found:\n${brokenRefs.join('\n')}`);

  console.log('Verification passed:');
  console.log(`- Site origin (from robots.txt): ${siteOrigin}`);
  console.log(`- Blog posts built (${builtCountSummary.join(', ')}): ${totalPublished} published (${draftPosts.length} drafts excluded, ${allFiles.length} total)`);
  console.log(`- RSS feeds verified: ${LOCALES.map(localeRssHref).join(', ')} (counts match published posts)`);
  console.log(`- Bidirectional hreflang links verified: ${verifiedHreflangLinks} across ${pageIndex.size} indexable pages (x-default -> /en/...)`);
  console.log(`- Tag slugs verified: ${verifiedTagChecks} tag occurrences checked, 0 collisions, 7 fixed 2026 Chinese tag pages present`);
  console.log(`- Legacy redirects verified: ${verifiedPublishedRedirects} published + ${verifiedDraftRedirects} draft -> /blog/ + /archives/`);
  console.log('- QFrame 3D verified across all 4 locales: Web, 3D, 490+ (no stale 530+)');
  console.log('- Social links, bio & 6 experience rows verified across all 4 locales');
  console.log(`- Privacy & banned strings check: 0 violations across ${srcFiles.length} src + ${distFiles.length} dist files`);
  console.log(`- Internal links & assets checked across ${htmlFiles.length} HTML files: 0 broken`);
  console.log('- Core artifacts: robots.txt, sitemap-index.xml, 404.html, favicon.svg');
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
