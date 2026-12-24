import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import {
  allRoutes,
  apps,
  contentRoutes,
  evidenceDir,
  expectRoute,
  type RouteEntry,
} from './helpers';

async function runAxe(page: import('@playwright/test').Page, route: RouteEntry) {
  const results = await new AxeBuilder({ page }).analyze();
  const violations = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.length,
    targets: violation.nodes.slice(0, 3).map((node) => node.target),
  }));
  const reportDir = evidenceDir('relatorios', 'axe');
  fs.writeFileSync(
    path.join(reportDir, `axe-${route.name}.json`),
    JSON.stringify(
      {
        path: route.path,
        url: page.url(),
        violations,
        passes: results.passes.length,
        incomplete: results.incomplete.map((item) => ({ id: item.id, nodes: item.nodes.length })),
      },
      null,
      2,
    ),
  );
  return violations;
}

test.describe('axe-core sem CDN', () => {
  for (const route of allRoutes) {
    test(`${route.path} não tem violações critical/serious`, async ({ page }) => {
      await page.goto(route.path, { waitUntil: 'networkidle' });
      await expectRoute(page, route);
      const violations = await runAxe(page, route);
      const blocking = violations.filter(
        (violation) => violation.impact === 'critical' || violation.impact === 'serious',
      );
      expect(blocking).toEqual([]);
    });
  }
});

test.describe('estrutura semântica e acessibilidade não sensorial', () => {
  for (const route of contentRoutes) {
    test(`${route.path} tem landmarks, um único h1 e textos alternativos`, async ({ page }) => {
      await page.goto(route.path, { waitUntil: 'networkidle' });
      await expectRoute(page, route);

      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.getByRole('main')).toHaveAttribute('id', 'conteudo');
      await expect(page.getByRole('contentinfo')).toBeVisible();
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');

      const unnamedLinks = await page.locator('a').evaluateAll((els) =>
        els
          .filter((el) => {
            const text = (el.textContent ?? '').trim();
            const aria = el.getAttribute('aria-label') ?? '';
            return text === '' && aria === '';
          })
          .map((el) => el.outerHTML.slice(0, 120)),
      );
      expect(unnamedLinks).toEqual([]);

      const duplicateIds = await page.evaluate(() => {
        const counts = new Map<string, number>();
        document.querySelectorAll('[id]').forEach((el) => {
          counts.set(el.id, (counts.get(el.id) ?? 0) + 1);
        });
        return Array.from(counts.entries())
          .filter(([, count]) => count > 1)
          .map(([id, count]) => ({ id, count }));
      });
      expect(duplicateIds).toEqual([]);

      const images = page.locator('main img');
      const imageCount = await images.count();
      if (route.path === '/') {
        expect(imageCount).toBe(apps.length);
        for (let index = 0; index < apps.length; index += 1) {
          await expect(images.nth(index)).toHaveAttribute('alt', apps[index]!.altImagem);
        }
      } else if (route.app && (route.path === `/${route.app.slug}` || route.path.endsWith('/politica-de-privacidade') || route.path.endsWith('/termos-de-uso'))) {
        if (route.path === `/${route.app!.slug}`) {
          expect(imageCount).toBe(1 + route.app!.capturas.length);
          await expect(images.first()).toHaveAttribute('alt', route.app!.altImagem);
          for (let index = 0; index < route.app!.capturas.length; index += 1) {
            await expect(images.nth(index + 1)).toHaveAttribute(
              'alt',
              route.app!.capturas[index]!.alt,
            );
          }
        } else {
          expect(imageCount).toBe(0);
        }
      }

      await expect(page.locator('img:not([alt])')).toHaveCount(0);
    });
  }

  test('404 marca o número como decorativo e mantém landmarks', async ({ page }) => {
    await page.goto('/nao-existe', { waitUntil: 'networkidle' });
    await expect(page.getByRole('main').getByText('404')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.getByRole('main')).toHaveAttribute('id', 'conteudo');
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  });

  test('marca do cabeçalho e blocos decorativos ficam ocultos para leitores de tela', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.getByRole('banner').locator('span[aria-hidden="true"]').first()).toHaveText('A');
    await expect(page.getByRole('main').locator('.hero-grid')).toHaveAttribute('aria-hidden', 'true');
  });

  test('cartões têm nome acessível único com título, badges, resumo e CTA', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const cards = page.locator('main a[data-destaque]');
    await expect(cards).toHaveCount(apps.length);
    for (let index = 0; index < apps.length; index += 1) {
      const app = apps[index]!;
      const card = cards.nth(index);
      const labelledBy = (await card.getAttribute('aria-labelledby')) ?? '';
      const ids = labelledBy.split(/\s+/).filter(Boolean);
      expect(ids.length).toBe(4);
      for (const id of ids) {
        await expect(page.locator(`[id="${id}"]`)).not.toHaveText('');
      }
      await expect(page.getByRole('link', { name: new RegExp(`${app.nome}.*${app.segmento}.*Ver app`) })).toHaveCount(1);
    }
  });

  test('links do rodapé têm nomes acessíveis explícitos', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const footer = page.getByRole('contentinfo');
    for (const app of apps) {
      await expect(footer.getByRole('link', { name: app.nome, exact: true })).toBeVisible();
      await expect(
        footer.getByRole('link', { name: `Política de Privacidade do ${app.nome}` }),
      ).toBeVisible();
      await expect(footer.getByRole('link', { name: `Termos de Uso do ${app.nome}` })).toBeVisible();
    }
  });
});

test.describe('foco por teclado e skip link', () => {
  test('skip link é o primeiro foco, aparece ao focar e leva ao main', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.keyboard.press('Tab');
    const skip = page.locator('a[href="#conteudo"]');
    await expect(skip).toBeFocused();
    await expect(skip).toHaveText('Pular para o conteúdo');
    const box = await skip.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    await page.screenshot({
      path: path.join(evidenceDir('capturas', 'foco'), 'foco-skip-link-1440x900.png'),
      fullPage: false,
    });

    await page.keyboard.press('Enter');
    await expect(page.locator('#conteudo')).toBeFocused();
    await expect(page.getByRole('heading', { level: 1, name: 'Apps' })).toBeVisible();
  });

  test('foco visível no primeiro cartão da home', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    for (let step = 0; step < 8; step += 1) {
      await page.keyboard.press('Tab');
    }
    const card = page.locator('main a[data-destaque="verde"]');
    await expect(card).toBeFocused();
    await expect
      .poll(() =>
        card.evaluate((el) => {
          const style = getComputedStyle(el);
          return `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`;
        }),
      )
      .toBe('solid 2px rgb(255, 255, 255)');
    const outlineOffset = await card.evaluate((el) => parseFloat(getComputedStyle(el).outlineOffset));
    expect(outlineOffset).toBeGreaterThanOrEqual(2);
    await page.screenshot({
      path: path.join(evidenceDir('capturas', 'foco'), 'foco-primeiro-cartao-1440x900.png'),
      fullPage: false,
    });
  });

  test('foco visível no botão primário do app', async ({ page }) => {
    await page.goto('/mata-barata', { waitUntil: 'networkidle' });
    let reached = false;
    for (let step = 0; step < 12; step += 1) {
      await page.keyboard.press('Tab');
      const text = await page.evaluate(() => document.activeElement?.textContent?.trim());
      if (text === 'Participar do teste') {
        reached = true;
        break;
      }
    }
    expect(reached).toBe(true);
    const focused = page.getByRole('link', { name: 'Participar do teste' });
    await expect(focused).toBeFocused();
    await expect
      .poll(() =>
        focused.evaluate((el) => {
          const style = getComputedStyle(el);
          return `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor} ${style.outlineOffset}`;
        }),
      )
      .toBe('solid 2px rgb(255, 255, 255) 2px');
    await page.screenshot({
      path: path.join(evidenceDir('capturas', 'foco'), 'foco-botao-primario-1440x900.png'),
      fullPage: false,
    });
  });
});
