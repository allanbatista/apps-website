import { expect, test } from '@playwright/test';
import { allRoutes, expectRoute } from './helpers';

test.describe('rede estritamente same-origin', () => {
  for (const route of allRoutes) {
    test(`${route.path} não faz requisições a terceiros`, async ({ page }) => {
      const requests: string[] = [];
      const failed: string[] = [];
      const badResponses: string[] = [];

      page.on('request', (request) => requests.push(request.url()));
      page.on('requestfailed', (request) => failed.push(request.url()));
      page.on('response', (response) => {
        if (response.status() >= 400) {
          badResponses.push(`${response.status()} ${response.url()}`);
        }
      });

      await page.goto(route.path, { waitUntil: 'networkidle' });
      await expectRoute(page, route);

      const origin = new URL(page.url()).origin;
      expect(requests.length).toBeGreaterThan(0);
      const external = requests.filter((url) => {
        const parsed = new URL(url);
        return parsed.origin !== origin;
      });
      expect(external).toEqual([]);
      expect(failed).toEqual([]);
      expect(badResponses).toEqual([]);

      expect(await page.context().cookies()).toEqual([]);
      const storage = await page.evaluate(() => ({
        local: window.localStorage.length,
        session: window.sessionStorage.length,
      }));
      expect(storage).toEqual({ local: 0, session: 0 });
      await expect(page.locator('form')).toHaveCount(0);
    });
  }
});

test.describe('fontes e recursos self-hosted', () => {
  test('carrega Plus Jakarta Sans e Inter do próprio host', async ({ page }) => {
    const fontUrls: string[] = [];
    page.on('response', (response) => {
      if (response.url().endsWith('.woff2')) {
        fontUrls.push(response.url());
      }
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    const origin = new URL(page.url()).origin;
    expect(fontUrls.length).toBeGreaterThanOrEqual(2);
    for (const url of fontUrls) {
      expect(new URL(url).origin).toBe(origin);
    }

    const fonts = await page.evaluate(() => {
      const loaded: string[] = [];
      document.fonts.forEach((face) => {
        if (face.status === 'loaded') loaded.push(face.family);
      });
      return {
        display: document.fonts.check('16px "Plus Jakarta Sans Variable"'),
        sans: document.fonts.check('16px "Inter Variable"'),
        loaded,
        h1: getComputedStyle(document.querySelector('h1')!).fontFamily,
        body: getComputedStyle(document.body).fontFamily,
      };
    });
    expect(fonts.display).toBe(true);
    expect(fonts.sans).toBe(true);
    expect(fonts.loaded.join(' ')).toContain('Plus Jakarta Sans Variable');
    expect(fonts.loaded.join(' ')).toContain('Inter Variable');
    expect(fonts.h1).toContain('Plus Jakarta Sans Variable');
    expect(fonts.body).toContain('Inter Variable');
  });

  test('não referencia CDN, analytics ou scripts de terceiros no HTML/CSS/JS', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const origin = new URL(page.url()).origin;
    const html = await (await page.request.get(`${origin}/`)).text();
    expect(html).not.toMatch(/cloudflareinsights|googleapis|gstatic|cdn\.|unpkg|jsdelivr/i);
    const assets = await page.evaluate(() =>
      Array.from(document.querySelectorAll('link[href], script[src], img[src]'))
        .filter((el) => el.getAttribute('rel') !== 'canonical')
        .map((el) => el.getAttribute('href') ?? el.getAttribute('src') ?? ''),
    );
    for (const asset of assets) {
      expect(asset.startsWith('http://') || asset.startsWith('https://')).toBe(false);
      expect(asset).not.toMatch(/googleapis|gstatic|cdn\.|unpkg|jsdelivr/i);
    }
  });
});
