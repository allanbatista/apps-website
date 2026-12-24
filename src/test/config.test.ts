import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { META } from '@/lib/meta';

const repoRoot = process.cwd();

function read(file: string): string {
  return readFileSync(path.join(repoRoot, file), 'utf8');
}

function pngSize(file: string): { width: number; height: number } {
  const buffer = readFileSync(path.join(repoRoot, file));
  expect(buffer.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  expect(buffer.subarray(12, 16).toString('ascii')).toBe('IHDR');
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

describe('project configuration', () => {
  it('keeps package scripts and pinned tool versions', () => {
    const pkg = JSON.parse(read('package.json')) as {
      scripts: Record<string, string>;
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    expect(pkg.scripts).toMatchObject({
      dev: 'vite',
      build: 'tsc -b && vite build',
      preview: 'vite preview --port 4173 --strictPort',
      lint: 'eslint .',
      typecheck: 'tsc -b',
      test: 'vitest run',
      'test:e2e': 'playwright test',
      deploy: 'wrangler deploy',
    });
    expect(pkg.scripts.build).not.toContain('deploy');
    expect(pkg.scripts.preview).toContain('--strictPort');
    expect(pkg.scripts.preview).toContain('4173');
    expect(pkg.devDependencies.wrangler).toBe('4.173.1');
    expect(pkg.devDependencies['@playwright/test']).toBe('1.62.1');
    expect(pkg.devDependencies['@axe-core/playwright']).toBeDefined();
    expect(pkg.dependencies.react).toMatch(/^\^?19\./);
  });

  it('keeps wrangler config assets-only with SPA fallback and custom domain', () => {
    const wrangler = JSON.parse(read('wrangler.jsonc')) as {
      name: string;
      main?: string;
      account_id?: string;
      assets: { directory: string; html_handling: string; not_found_handling: string };
      routes: Array<{ pattern: string; custom_domain: boolean }>;
      workers_dev: boolean;
      preview_urls: boolean;
    };
    expect(wrangler.name).toBe('apps-website');
    expect(wrangler.main).toBeUndefined();
    expect(wrangler.account_id).toBeUndefined();
    expect(wrangler.assets).toEqual({
      directory: './dist',
      html_handling: 'auto-trailing-slash',
      not_found_handling: 'single-page-application',
    });
    expect(wrangler.routes).toEqual([
      { pattern: 'apps.allanbatista.com.br', custom_domain: true },
    ]);
    expect(wrangler.workers_dev).toBe(false);
    expect(wrangler.preview_urls).toBe(false);
  });

  it('keeps index.html literals aligned with META.home', () => {
    const html = read('index.html');
    expect(html).toContain('<html lang="pt-BR">');
    expect(html).toContain('<meta name="viewport" content="width=device-width, initial-scale=1" />');
    expect(html).toContain(`<title>${META.home.title}</title>`);
    expect(html).toContain(`content="${META.home.description}"`);
    expect(html).toContain('<link rel="icon" type="image/svg+xml" href="/favicon.svg" />');
    expect(existsSync(path.join(repoRoot, 'public/favicon.svg'))).toBe(true);
  });

  it('ships the CSP and security headers from arch.md Q13', () => {
    const headers = read('public/_headers');
    expect(headers).toContain(
      "Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'self'; frame-ancestors 'none'; form-action 'none'",
    );
    expect(headers).toContain('X-Content-Type-Options: nosniff');
    expect(headers).toContain('X-Frame-Options: DENY');
    expect(headers).toContain('Referrer-Policy: strict-origin-when-cross-origin');
    expect(headers).toContain('Permissions-Policy: camera=(), geolocation=(), microphone=()');
    expect(headers).toContain('Cache-Control: public, max-age=31536000, immutable');
    expect(headers).toContain('Cache-Control: public, max-age=0, must-revalidate');
    expect(headers).not.toMatch(/cloudflareinsights/i);
  });

  it('self-hosts variable fonts and canonicalizes routes in main.tsx', () => {
    const main = read('src/main.tsx');
    expect(main).toContain("import '@fontsource-variable/plus-jakarta-sans';");
    expect(main).toContain("import '@fontsource-variable/inter';");
    expect(main).toContain('canonicalizePathname');
    expect(main).toContain('window.history.replaceState');
  });

  it('keeps real image assets with verified dimensions', () => {
    expect(pngSize('public/apps/melodia-do-sorriso.png')).toEqual({ width: 1024, height: 1024 });
    expect(pngSize('public/apps/para-de-me-ligar.png')).toEqual({ width: 512, height: 512 });
    const mataBarata = pngSize('public/apps/mata-barata.png');
    expect(mataBarata.width).toBe(447);
    expect(mataBarata.height).toBe(442);
  });

  it('publica SEO estático: robots, sitemap e imagens Open Graph 1200×630', () => {
    const robots = read('public/robots.txt');
    expect(robots).toContain('Sitemap: https://apps.allanbatista.com.br/sitemap.xml');

    const sitemap = read('public/sitemap.xml');
    for (const path of [
      '/',
      '/mata-barata',
      '/mata-barata/politica-de-privacidade',
      '/mata-barata/termos-de-uso',
      '/melodia-do-sorriso',
      '/melodia-do-sorriso/politica-de-privacidade',
      '/melodia-do-sorriso/termos-de-uso',
      '/para-de-me-ligar',
      '/para-de-me-ligar/politica-de-privacidade',
      '/para-de-me-ligar/termos-de-uso',
      '/corre-pudim',
      '/corre-pudim/politica-de-privacidade',
      '/corre-pudim/termos-de-uso',
    ]) {
      expect(sitemap).toContain(`<loc>https://apps.allanbatista.com.br${path}</loc>`);
    }

    expect(pngSize('public/og/home.png')).toEqual({ width: 1200, height: 630 });
    for (const slug of ['mata-barata', 'melodia-do-sorriso', 'para-de-me-ligar', 'corre-pudim']) {
      expect(pngSize(`public/og/${slug}.png`)).toEqual({ width: 1200, height: 630 });
    }

    const html = read('index.html');
    expect(html).toContain('<link rel="canonical" href="https://apps.allanbatista.com.br/" />');
    expect(html).toContain('property="og:image" content="https://apps.allanbatista.com.br/og/home.png"');
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
  });

  it('never creates local secret files', () => {
    expect(existsSync(path.join(repoRoot, '.env'))).toBe(false);
    expect(existsSync(path.join(repoRoot, '.dev.vars'))).toBe(false);
  });

  it('keeps the E2E harness offline-friendly and focused on port 4173', () => {
    const config = read('playwright.config.ts');
    expect(config).toContain('http://localhost:4173');
    expect(config).toContain('pnpm preview');
    expect(config).toContain('reuseExistingServer');
  });
});
