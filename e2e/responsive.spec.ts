import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import {
  allRoutes,
  apps,
  evidenceDir,
  expectRoute,
  overflowReport,
  visibleSmallTargets,
} from './helpers';

const viewports = [
  { label: '1440x900', width: 1440, height: 900 },
  { label: '375x812', width: 375, height: 812 },
] as const;

test.describe('capturas e overflow em 1440×900 e 375×812', () => {
  for (const viewport of viewports) {
    for (const route of allRoutes) {
      test(`${viewport.label} ${route.path} sem rolagem horizontal, alvos ≥44 px e captura`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto(route.path, { waitUntil: 'networkidle' });
        await expectRoute(page, route);

        const overflow = await overflowReport(page);
        expect(overflow.ok, `scrollWidth=${overflow.scrollWidth} innerWidth=${overflow.innerWidth}`).toBe(
          true,
        );

        const small = await visibleSmallTargets(page);
        expect(small).toEqual([]);

        const screenshotPath = path.join(
          evidenceDir('capturas', viewport.label),
          `${route.name}.png`,
        );
        await page.screenshot({ path: screenshotPath, fullPage: true });
      });
    }
  }
});

test.describe('layouts responsivos', () => {
  test('home em 1440: cabeçalho 72 px e cartões lado a lado', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    const headerHeight = await page.locator('header > .container-page').evaluate((el) => el.getBoundingClientRect().height);
    expect(Math.round(headerHeight)).toBe(72);

    const boxes = await page.locator('main a[data-destaque]').evaluateAll((els) =>
      els.map((el) => {
        const rect = el.getBoundingClientRect();
        return { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width) };
      }),
    );
    expect(boxes).toHaveLength(4);
    expect(Math.abs(boxes[0]!.y - boxes[1]!.y)).toBeLessThanOrEqual(2);
    expect(boxes[1]!.x).toBeGreaterThan(boxes[0]!.x);
    expect(boxes[0]!.width).toBeGreaterThan(400);
    expect(boxes[1]!.width).toBeGreaterThan(400);
    expect(boxes[2]!.y).toBeGreaterThan(boxes[0]!.y + 100);
    expect(boxes[3]!.y).toBeGreaterThan(boxes[2]!.y + 100);
  });

  test('home em 375: cabeçalho 64 px e cartões empilhados sem overflow', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/', { waitUntil: 'networkidle' });
    const headerHeight = await page.locator('header > .container-page').evaluate((el) => el.getBoundingClientRect().height);
    expect(Math.round(headerHeight)).toBe(64);

    const boxes = await page.locator('main a[data-destaque]').evaluateAll((els) =>
      els.map((el) => {
        const rect = el.getBoundingClientRect();
        return { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width) };
      }),
    );
    expect(boxes).toHaveLength(4);
    expect(Math.abs(boxes[0]!.x - boxes[1]!.x)).toBeLessThanOrEqual(2);
    expect(boxes[1]!.y).toBeGreaterThan(boxes[0]!.y + 100);
    expect(boxes[2]!.y).toBeGreaterThan(boxes[1]!.y + 100);
    expect(boxes[3]!.y).toBeGreaterThan(boxes[2]!.y + 100);
    expect(boxes[0]!.width).toBeLessThanOrEqual(375);
  });

  test('política em 1440 mostra sumário lateral fixo e oculta o acordeão', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/mata-barata/politica-de-privacidade', { waitUntil: 'networkidle' });

    const sideNav = page.locator('nav[aria-label="Nesta página"]');
    await expect(sideNav).toBeVisible();
    await expect(sideNav.locator('a')).toHaveCount(7);
    await expect(sideNav.locator('a').first()).toHaveText('Resumo');
    await expect(page.getByRole('button', { name: 'Nesta página' })).toBeHidden();
  });

  test('política em 375 usa acordeão "Nesta página" com âncoras e alvos ≥44 px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/melodia-do-sorriso/termos-de-uso', { waitUntil: 'networkidle' });

    await expect(page.locator('nav[aria-label="Nesta página"]')).toBeHidden();

    const trigger = page.getByRole('button', { name: 'Nesta página' });
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const visibleAnchors = page.locator('aside a[href^="#"]').filter({ visible: true });
    await expect(visibleAnchors).toHaveCount(7);
    const hrefs = await visibleAnchors.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(hrefs).toEqual([
      '#uso-do-aplicativo',
      '#gratuidade-e-ausencia-de-anuncios-e-compras',
      '#dados-e-privacidade',
      '#propriedade-intelectual',
      '#isencoes-e-limitacao-de-responsabilidade',
      '#alteracoes',
      '#contato',
    ]);

    const small = await visibleSmallTargets(page);
    expect(small).toEqual([]);

    await page.screenshot({
      path: path.join(evidenceDir('capturas', '375x812'), 'melodia-do-sorriso_termos-de-uso-sumario-aberto.png'),
      fullPage: true,
    });

    await visibleAnchors.last().click();
    await expect(page).toHaveURL(/#contato$/);
    await expect(page.locator('h2#contato')).toBeInViewport();
  });
});

test.describe('overflow em 360×640', () => {
  test('nenhuma das 11 páginas tem rolagem horizontal e gera relatório', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    const results: Array<{
      name: string;
      path: string;
      scrollWidth: number;
      clientWidth: number;
      innerWidth: number;
      ok: boolean;
    }> = [];

    for (const route of allRoutes) {
      await page.goto(route.path, { waitUntil: 'networkidle' });
      await expectRoute(page, route);
      const metrics = await overflowReport(page);
      const small = await visibleSmallTargets(page);
      expect(small, `${route.path} small targets`).toEqual([]);
      results.push({ name: route.name, path: route.path, ...metrics });
    }

    const reportPath = path.join(
      evidenceDir('overflow-360x640'),
      'overflow-360x640.json',
    );
    fs.writeFileSync(
      reportPath,
      JSON.stringify(
        {
          viewport: '360x640',
          generatedAt: new Date().toISOString(),
          routes: results,
        },
        null,
        2,
      ),
    );

    for (const entry of results) {
      expect(
        entry.ok,
        `${entry.path} scrollWidth=${entry.scrollWidth} innerWidth=${entry.innerWidth}`,
      ).toBe(true);
    }
  });
});

test.describe('identidade visual por app', () => {
  test('cartões, botões e acentos usam os tokens de cada app', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const cards = page.locator('main a[data-destaque]');
    expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute('data-destaque')))).toEqual([
      'verde',
      'coral',
      'ciano',
      'roxo',
    ]);

    const homeTokens = await cards.evaluateAll((els) =>
      els.map((el) => {
        const style = getComputedStyle(el);
        return {
          accent: style.getPropertyValue('--accent').trim(),
          alt: style.getPropertyValue('--accent-alt').trim(),
        };
      }),
    );
    expect(homeTokens).toEqual([
      { accent: '#83c32f', alt: '#83c32f' },
      { accent: '#e85d4a', alt: '#0e9f90' },
      { accent: '#26c6da', alt: '#f5c542' },
      { accent: '#a78bfa', alt: '#a78bfa' },
    ]);

    for (const index of [0, 1, 2, 3]) {
      const app = apps[index]!;
      await page.goto(`/${app.slug}`, { waitUntil: 'networkidle' });
      const container = page.locator(`main [data-destaque="${app.destaque}"]`).first();
      const accent = await container.evaluate((el) => getComputedStyle(el).getPropertyValue('--accent').trim());
      expect(accent).toBe(homeTokens[index]!.accent);
      const badge = page.getByRole('main').locator('[data-slot="badge"]').first();
      const badgeColor = await badge.evaluate((el) => getComputedStyle(el).color);
      const expectedRgb =
        index === 0
          ? 'rgb(131, 195, 47)'
          : index === 1
            ? 'rgb(232, 93, 74)'
            : index === 2
              ? 'rgb(38, 198, 218)'
              : 'rgb(167, 139, 250)';
      expect(badgeColor).toBe(expectedRgb);
    }
  });
});
