import type { AstroIntegration } from 'astro';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function extractFrontmatterValue(content: string, key: string): string | null {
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

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderRedirectHtml(siteUrl: string, targetPath: string, title?: string): string {
  const canonical = new URL(targetPath, siteUrl).href;
  const safeTarget = escapeHtml(targetPath);
  const safeCanonical = escapeHtml(canonical);
  const safeTitle = title ? escapeHtml(title) : safeTarget;

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>已迁移：${safeTitle}</title>
  <link rel="canonical" href="${safeCanonical}">
  <meta http-equiv="refresh" content="0; url=${safeTarget}">
  <script>window.location.replace(${JSON.stringify(targetPath)});</script>
</head>
<body style="font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Noto Sans SC',sans-serif;max-width:600px;margin:4rem auto;padding:0 1.25rem;line-height:1.7;color:#1a1a1a;">
  <p>文章链接已更新，正在前往 <a href="${safeTarget}">${safeTarget}</a> …</p>
</body>
</html>
`;
}

export default function legacyRedirects(): AstroIntegration {
  let rootDir = process.cwd();
  let siteUrl = '';

  return {
    name: 'legacy-redirects',
    hooks: {
      'astro:config:done': ({ config }) => {
        rootDir = fileURLToPath(config.root);
        if (!config.site) {
          throw new Error('legacy-redirects requires "site" to be configured in astro.config.mjs');
        }
        siteUrl = config.site;
      },
      'astro:build:done': async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const blogDir = path.join(rootDir, 'src', 'content', 'blog');
        const entries = await fs.readdir(blogDir, { withFileTypes: true });
        const mdFiles = entries
          .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
          .map((entry) => entry.name)
          .sort();

        const seenLegacyPaths = new Set<string>();
        let publishedRedirects = 0;
        let draftRedirects = 0;

        for (const fileName of mdFiles) {
          const filePath = path.join(blogDir, fileName);
          const content = await fs.readFile(filePath, 'utf8');
          const isDraft = extractFrontmatterValue(content, 'draft') === 'true';
          const legacyPath = extractFrontmatterValue(content, 'legacyPath');
          const title = extractFrontmatterValue(content, 'title') ?? undefined;

          if (!legacyPath) continue;
          if (!legacyPath.startsWith('/') || !legacyPath.endsWith('/')) {
            throw new Error(`Invalid "legacyPath" (${legacyPath}) in ${fileName}: must start and end with "/"`);
          }
          if (seenLegacyPaths.has(legacyPath)) {
            throw new Error(`Duplicate "legacyPath" (${legacyPath}) found in ${fileName}`);
          }
          seenLegacyPaths.add(legacyPath);

          const slug = fileName.replace(/\.md$/, '');
          const targetPath = isDraft ? '/blog/' : `/blog/${slug}/`;
          const redirectTitle = isDraft ? '文章归档' : title;
          const relativeDir = legacyPath.replace(/^\/+|\/+$/g, '');
          const redirectDir = path.join(outDir, relativeDir);
          await fs.mkdir(redirectDir, { recursive: true });
          await fs.writeFile(
            path.join(redirectDir, 'index.html'),
            renderRedirectHtml(siteUrl, targetPath, redirectTitle),
            'utf8',
          );
          if (isDraft) {
            draftRedirects += 1;
          } else {
            publishedRedirects += 1;
          }
        }

        // Also preserve legacy /archives/ route
        const archivesDir = path.join(outDir, 'archives');
        await fs.mkdir(archivesDir, { recursive: true });
        await fs.writeFile(
          path.join(archivesDir, 'index.html'),
          renderRedirectHtml(siteUrl, '/blog/', '文章归档'),
          'utf8',
        );

        logger.info(
          `Generated ${publishedRedirects} published post redirects + ${draftRedirects} draft redirects -> /blog/ + /archives/ redirect.`,
        );
      },
    },
  };
}
