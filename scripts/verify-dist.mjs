import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const SRC_DIR = path.join(ROOT, 'src');
const BLOG_SRC_DIR = path.join(SRC_DIR, 'content', 'blog');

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

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Verification failed: ${message}`);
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

function extractFrontmatterValue(content, key) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const lineRe = new RegExp(`^${key}:\\s*(.+)$`, 'm');
  const lineMatch = match[1].match(lineRe);
  if (!lineMatch) return null;
  const raw = lineMatch[1].trim();
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    return raw.slice(1, -1);
  }
  return raw;
}

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  // 1. Check required core files in dist/
  assert(await exists(DIST_DIR), 'dist/ does not exist. Run npm run build first.');
  for (const rel of ['index.html', 'projects/index.html', 'blog/index.html', 'about/index.html', '404.html', 'rss.xml', 'sitemap-index.xml', 'favicon.svg']) {
    const full = path.join(DIST_DIR, rel);
    assert(await exists(full), `Missing required output file: dist/${rel}`);
    const stat = await fs.stat(full);
    assert(stat.size > 0, `Empty output file: dist/${rel}`);
  }

  // 2. Check dynamic blog post counts derived from src/content/blog/*.md frontmatter
  const mdFiles = (await fs.readdir(BLOG_SRC_DIR)).filter((f) => f.endsWith('.md')).sort();
  assert(mdFiles.length > 0, 'Expected at least 1 markdown file in src/content/blog/');

  const publishedPosts = [];
  const draftPosts = [];
  for (const mdFile of mdFiles) {
    const slug = mdFile.replace(/\.md$/, '');
    const content = await fs.readFile(path.join(BLOG_SRC_DIR, mdFile), 'utf8');
    const isDraft = extractFrontmatterValue(content, 'draft') === 'true';
    const legacyPath = extractFrontmatterValue(content, 'legacyPath');
    (isDraft ? draftPosts : publishedPosts).push({ mdFile, slug, legacyPath });
  }

  assert(publishedPosts.length > 0, 'Expected at least 1 published post in src/content/blog/');
  assert(
    publishedPosts.length + draftPosts.length === mdFiles.length,
    `Post classification mismatch: ${publishedPosts.length} published + ${draftPosts.length} drafts !== ${mdFiles.length} total`,
  );

  const distBlogEntries = await fs.readdir(path.join(DIST_DIR, 'blog'), { withFileTypes: true });
  const distPostSlugs = distBlogEntries.filter((e) => e.isDirectory()).map((e) => e.name).sort();
  assert(
    distPostSlugs.length === publishedPosts.length,
    `Expected ${publishedPosts.length} built post directories in dist/blog/, found ${distPostSlugs.length}`,
  );
  assert(distPostSlugs.includes('four-thousand-weeks'), 'Missing recovered post dist/blog/four-thousand-weeks/');

  for (const post of publishedPosts) {
    assert(distPostSlugs.includes(post.slug), `Published post missing from dist/blog/: ${post.slug}`);
  }

  for (const draft of draftPosts) {
    assert(!distPostSlugs.includes(draft.slug), `Draft slug leaked into dist/blog/: ${draft.slug}`);
  }

  const rssBody = await fs.readFile(path.join(DIST_DIR, 'rss.xml'), 'utf8');
  const rssItemCount = (rssBody.match(/<item>/g) || []).length;
  assert(
    rssItemCount === publishedPosts.length,
    `Expected ${publishedPosts.length} <item> entries in dist/rss.xml, found ${rssItemCount}`,
  );
  for (const post of publishedPosts) {
    assert(rssBody.includes(`/blog/${post.slug}/`), `Published post /blog/${post.slug}/ missing from dist/rss.xml`);
  }

  for (const rel of ['index.html', 'blog/index.html', 'rss.xml', 'sitemap-0.xml']) {
    const body = await fs.readFile(path.join(DIST_DIR, rel), 'utf8');
    for (const draft of draftPosts) {
      assert(!body.includes(`/blog/${draft.slug}/`), `Draft URL /blog/${draft.slug}/ leaked into dist/${rel}`);
    }
  }

  // Verify QFrame 3D has Web and 3D tags
  for (const rel of ['index.html', 'projects/index.html']) {
    const html = await fs.readFile(path.join(DIST_DIR, rel), 'utf8');
    assert(
      html.includes('QFrame 3D') && html.includes('<span>Web</span>') && html.includes('<span>3D</span>'),
      `Expected QFrame 3D with Web and 3D tags in dist/${rel}`,
    );
  }

  // Verify GitHub, X, and LinkedIn social links in Hero, About, and Footer (with RSS preserved)
  const indexHtml = await fs.readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
  const heroBlock = extractBlock(indexHtml, '<section class="hero">', '</section>', 'dist/index.html');
  assertSocialLinksInBlock(heroBlock, 'dist/index.html hero');
  const indexFooterBlock = extractBlock(indexHtml, '<footer class="site-footer">', '</footer>', 'dist/index.html');
  assertSocialLinksInBlock(indexFooterBlock, 'dist/index.html footer');
  assert(indexFooterBlock.includes('href="/rss.xml"'), 'Missing RSS link in dist/index.html footer');

  const aboutHtml = await fs.readFile(path.join(DIST_DIR, 'about', 'index.html'), 'utf8');
  const aboutProseBlock = extractBlock(aboutHtml, '<div class="prose">', '</div>', 'dist/about/index.html');
  assertSocialLinksInBlock(aboutProseBlock, 'dist/about/index.html prose');
  const aboutFooterBlock = extractBlock(aboutHtml, '<footer class="site-footer">', '</footer>', 'dist/about/index.html');
  assertSocialLinksInBlock(aboutFooterBlock, 'dist/about/index.html footer');
  assert(aboutFooterBlock.includes('href="/rss.xml"'), 'Missing RSS link in dist/about/index.html footer');

  // Verify updated bio on Hero and 6 experience entries on About page
  assert(
    heroBlock.includes('微软（苏州）') && heroBlock.includes('Apple 平台'),
    'Expected updated work experience bio (微软（苏州）, Apple 平台) in dist/index.html hero',
  );
  assert(aboutProseBlock.includes('完整履历见 LinkedIn ↗'), 'Missing "完整履历见 LinkedIn ↗" link in dist/about/index.html prose');
  const requiredExperienceCompanies = [
    '微软（中国）',
    'Daimler AG',
    '滴滴（DiDi）',
    '百度（Baidu）',
    'AIA · 高德 · 微博',
    '东软（Neusoft）',
  ];
  for (const company of requiredExperienceCompanies) {
    assert(aboutProseBlock.includes(company), `Missing experience entry "${company}" in dist/about/index.html prose`);
  }

  // 3. Verify published legacy redirects -> /blog/<slug>/ and draft legacy redirects -> /blog/ + /archives/
  const expectedPublishedRedirects = publishedPosts.filter((p) => Boolean(p.legacyPath)).length;
  let verifiedPublishedRedirects = 0;
  for (const post of publishedPosts) {
    if (!post.legacyPath) continue;
    assert(
      post.legacyPath.startsWith('/') && post.legacyPath.endsWith('/'),
      `Invalid legacyPath in ${post.mdFile}: ${post.legacyPath}`,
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

  const expectedDraftRedirects = draftPosts.filter((p) => Boolean(p.legacyPath)).length;
  let verifiedDraftRedirects = 0;
  for (const draft of draftPosts) {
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
  assert(archivesHtml.includes('http-equiv="refresh"') && archivesHtml.includes('/blog/'), 'Invalid /archives/index.html redirect');

  // 4. Privacy & banned string scan across src/ and dist/
  const srcFiles = await walkFiles(SRC_DIR);
  const distFiles = await walkFiles(DIST_DIR);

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

  // 5. Internal link & local image/asset validation across all HTML files in dist/
  const htmlFiles = distFiles.filter((f) => f.endsWith('.html'));
  const brokenRefs = [];

  for (const htmlFile of htmlFiles) {
    const html = await fs.readFile(htmlFile, 'utf8');
    // Match href="/..." and src="/..."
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

  console.log(`Verification passed:`);
  console.log(`- Blog posts built: ${distPostSlugs.length}/${publishedPosts.length} published (${draftPosts.length} drafts excluded, ${mdFiles.length} total, four-thousand-weeks included)`);
  console.log(`- RSS items verified: ${rssItemCount}/${publishedPosts.length} published`);
  console.log(`- Legacy redirects verified: ${verifiedPublishedRedirects} published + ${verifiedDraftRedirects} draft -> /blog/ + /archives/`);
  console.log(`- QFrame 3D tags verified: Web, 3D`);
  console.log(`- Social links verified: GitHub, X, LinkedIn in Hero, About, and Footer (with RSS preserved)`);
  console.log(`- Bio & Experience verified: updated Hero intro + 6 experience entries on About`);
  console.log(`- Privacy & banned strings check: 0 violations across ${srcFiles.length} src + ${distFiles.length} dist files`);
  console.log(`- Internal links & assets checked across ${htmlFiles.length} HTML files: 0 broken`);
  console.log(`- Core artifacts: rss.xml, sitemap-index.xml, 404.html, favicon.svg`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
