# AGENTS.md

Guidelines for Google Jules and other automated coding agents working on `AnYuan/anyuan.github.com`.

## 1. Tech Stack & Runtime

- **Runtime**: Node.js 24 (`npm ci` for deterministic installs)
- **Framework**: Astro 7.4 (`astro`), TypeScript 5.8
- **Deployment**: Static site deployed to GitHub Pages from `master` via `.github/workflows/deploy.yml`

## 2. Mandatory Local Verification

Run all verification commands locally before opening or updating any pull request:

```bash
npm run check
npm run build
npm run verify
```

- `npm run check` runs `astro check`.
- `npm run build` runs `astro build` to generate `dist/`.
- `npm run verify` runs `node scripts/verify-dist.mjs`, which enforces privacy terms, banned strings, RSS/sitemap/redirect parity, and zero broken internal links or assets.
- If unit tests exist under `tests/`, also run:

```bash
node --test tests/*.test.*
```

## 3. Allowed Scope for Asynchronous / Automated Tasks (Jules)

- Keep each PR tightly scoped to **at most 5 modified files** matching the explicit task whitelist (for example: pure utility unit tests under `tests/`, low-risk `devDependencies` or patch updates, or targeted static metadata, accessibility, and script fixes).
- Do **not** add new npm dependencies unless explicitly approved by the repository owner.
- Do **not** make outbound network calls in tests or verification scripts.

## 4. Protected Paths (Zero-Diff Redlines)

Automated agents must **never** modify, rename, or delete files in these paths:

- `src/content/blog/**` — never alter original blog articles, frontmatter, or publish drafts
- `.github/workflows/**` — never modify CI or GitHub Pages deploy workflows
- `scripts/verify-dist.mjs` — never relax privacy, content, or link-verification checks
- `src/data/site.ts`
- `src/data/projects.ts`
- `astro.config.mjs`
- `AGENTS.md`

PRs from Jules that touch any protected path will fail the `jules-path-guard` CI check.

## 5. Branch, PR & Merge Discipline

- **Branch naming**: `jules/<type>-<short-slug>` (for example, `jules/test-date-helpers`)
- **PR title prefix**: `[Jules] `
- **Optional PR label**: `jules-async`
- Never push directly to `master` and never auto-merge.
- Every PR must pass `PR CI` (`verify` and `jules-path-guard`) and receive human review before merge.
