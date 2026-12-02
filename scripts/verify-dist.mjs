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

  // 2. Check exact blog post count === 47 including four-thousand-weeks
  const mdFiles = (await fs.readdir(BLOG_SRC_DIR)).filter((f) => f.endsWith('.md')).sort();
  assert(mdFiles.length === 47, `Expected 47 markdown posts in src/content/blog/, found ${mdFiles.length}`);

  const distBlogEntries = await fs.readdir(path.join(DIST_DIR, 'blog'), { withFileTypes: true });
  const distPostSlugs = distBlogEntries.filter((e) => e.isDirectory()).map((e) => e.name).sort();
  assert(distPostSlugs.length === 47, `Expected 47 built post directories in dist/blog/, found ${distPostSlugs.length}`);
  assert(distPostSlugs.includes('four-thousand-weeks'), 'Missing recovered post dist/blog/four-thousand-weeks/');

  // 3. Verify all 47 legacy redirects + /archives/
  let verifiedRedirects = 0;
  for (const mdFile of mdFiles) {
    const slug = mdFile.replace(/\.md$/, '');
    const content = await fs.readFile(path.join(BLOG_SRC_DIR, mdFile), 'utf8');
    const legacyPath = extractFrontmatterValue(content, 'legacyPath');
    if (!legacyPath) continue;
    assert(legacyPath.startsWith('/') && legacyPath.endsWith('/'), `Invalid legacyPath in ${mdFile}: ${legacyPath}`);

    const redirectHtmlPath = path.join(DIST_DIR, legacyPath.replace(/^\/+|\/+$/g, ''), 'index.html');
    assert(await exists(redirectHtmlPath), `Missing legacy redirect in dist: ${redirectHtmlPath}`);
    const redirectHtml = await fs.readFile(redirectHtmlPath, 'utf8');
    assert(redirectHtml.includes('http-equiv="refresh"'), `Redirect missing meta refresh: ${redirectHtmlPath}`);
    assert(redirectHtml.includes(`/blog/${slug}/`), `Redirect target mismatch in ${redirectHtmlPath}`);
    verifiedRedirects += 1;
  }
  assert(verifiedRedirects === 47, `Expected 47 legacy redirects verified, got ${verifiedRedirects}`);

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
  console.log(`- Blog posts built: ${distPostSlugs.length}/47 (including four-thousand-weeks)`);
  console.log(`- Legacy redirects verified: 47 + /archives/`);
  console.log(`- Privacy & banned strings check: 0 violations across ${srcFiles.length} src + ${distFiles.length} dist files`);
  console.log(`- Internal links & assets checked across ${htmlFiles.length} HTML files: 0 broken`);
  console.log(`- Core artifacts: rss.xml, sitemap-index.xml, 404.html, favicon.svg`);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
