import { expect, test } from '@playwright/test';
import {
  FOOTER_HREFS,
  SITE_EMAIL,
  PERSONAL_URL,
  appRoutes,
  contentRoutes,
  expectRoute,
  homeRoute,
  notFoundRoute,
  privacyRoutes,
  termsRoutes,
} from './helpers';

const SITE_URL = 'https://apps.allanbatista.com.br';

async function expectRouteMetadata(page: import('@playwright/test').Page, route: (typeof contentRoutes)[number]) {
  const canonical = `${SITE_URL}${route.meta.path}`;
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', canonical);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', route.meta.title);
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', route.meta.description);
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', route.meta.type);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    `${SITE_URL}${route.meta.image}`,
  );
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', route.meta.imageAlt);
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
  await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', route.meta.title);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    'content',
    `${SITE_URL}${route.meta.image}`,
  );
}

test.describe('rotas diretas e metadados', () => {
  for (const route of contentRoutes) {
    test(`carrega ${route.path} com título, descrição e H1 únicos`, async ({ page }) => {
      const response = await page.goto(route.path, { waitUntil: 'networkidle' });
      expect(response?.status()).toBe(200);
      await expectRoute(page, route);
      await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
      await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
        'content',
        'width=device-width, initial-scale=1',
      );
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expectRouteMetadata(page, route);
    });
  }

  test('expõe a trilha com aria-current e o item atual no rodapé', async ({ page }) => {
    for (const route of [...appRoutes, ...privacyRoutes, ...termsRoutes]) {
      await page.goto(route.path, { waitUntil: 'networkidle' });
      await expectRoute(page, route);
      const breadcrumb = page.getByRole('main').getByRole('navigation', { name: 'Trilha de navegação' });
      await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText(route.current!);
      await expect(breadcrumb.locator('[aria-current="page"]')).toHaveAttribute('aria-disabled', 'true');

      const footer = page.getByRole('contentinfo');
      await expect(footer.locator(`a[href="${route.footerCurrent}"][aria-current="page"]`)).toHaveCount(1);
      await expect(footer.locator('a[aria-current="page"]')).toHaveCount(1);
    }
  });

  test('não marca item atual no rodapé da home', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expectRoute(page, homeRoute);
    await expect(page.getByRole('contentinfo').locator('[aria-current]')).toHaveCount(0);
  });

  test('canonicaliza URL com barra final, caixa alta e barras duplicadas via replaceState', async ({ page }) => {
    const cases: Array<[string, string, string]> = [
      ['/mata-barata/', '/mata-barata', 'Mata Barata — Apps'],
      ['/Mata-Barata/', '/mata-barata', 'Mata Barata — Apps'],
      ['/mata-barata//', '/mata-barata', 'Mata Barata — Apps'],
      ['/melodia-do-sorriso/', '/melodia-do-sorriso', 'Melodia do Sorriso — Apps'],
      [
        '/melodia-do-sorriso/politica-de-privacidade/',
        '/melodia-do-sorriso/politica-de-privacidade',
        'Política de Privacidade — Melodia do Sorriso · Apps',
      ],
      [
        '/Melodia-Do-Sorriso/Termos-De-Uso/',
        '/melodia-do-sorriso/termos-de-uso',
        'Termos de Uso — Melodia do Sorriso · Apps',
      ],
    ];
    for (const [input, expectedPath, expectedTitle] of cases) {
      const response = await page.goto(input, { waitUntil: 'networkidle' });
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(expectedTitle);
      expect(new URL(page.url()).pathname).toBe(expectedPath);
    }
  });
});

test.describe('navegação por clique', () => {
  test('home → app → política → termos → início pelo cabeçalho', async ({ page }) => {
    const [mataBarata, melodia] = appRoutes;

    await page.goto('/', { waitUntil: 'networkidle' });
    await expectRoute(page, homeRoute);

    await page.locator('main a[data-destaque="verde"]').click();
    await expectRoute(page, mataBarata);
    expect(new URL(page.url()).pathname).toBe('/mata-barata');

    await page.getByRole('link', { name: 'Ler a Política de Privacidade' }).click();
    await expectRoute(page, privacyRoutes[0]);
    expect(new URL(page.url()).pathname).toBe('/mata-barata/politica-de-privacidade');

    await page.getByRole('main').getByRole('link', { name: /Termos de Uso do Mata Barata/ }).click();
    await expectRoute(page, termsRoutes[0]);
    expect(new URL(page.url()).pathname).toBe('/mata-barata/termos-de-uso');

    await page.getByRole('banner').getByRole('link', { name: 'Apps' }).click();
    await expectRoute(page, homeRoute);
    expect(new URL(page.url()).pathname).toBe('/');

    await page.getByRole('main').getByRole('link', { name: /^Melodia do Sorriso/ }).click();
    await expectRoute(page, melodia);
    await page.getByRole('main').getByRole('link', { name: /Voltar para todos os apps/ }).click();
    await expectRoute(page, homeRoute);
  });

  test('política → termos pela trilha e pelo cartão cruzado, e termos → política', async ({ page }) => {
    const [mataBarata, melodia] = appRoutes;

    await page.goto('/melodia-do-sorriso/politica-de-privacidade', { waitUntil: 'networkidle' });
    const breadcrumb = page.getByRole('main').getByRole('navigation', { name: 'Trilha de navegação' });
    await breadcrumb.getByRole('link', { name: 'Melodia do Sorriso' }).click();
    await expectRoute(page, melodia);

    await page.getByRole('link', { name: 'Ler os Termos de Uso' }).click();
    await expectRoute(page, termsRoutes[1]);

    await page.getByRole('main').getByRole('link', { name: /Política de Privacidade do Melodia do Sorriso/ }).first().click();
    await expectRoute(page, privacyRoutes[1]);

    await page.goto('/mata-barata', { waitUntil: 'networkidle' });
    await page.getByRole('link', { name: 'Ler os Termos de Uso' }).click();
    await expectRoute(page, termsRoutes[0]);

    await page.getByRole('contentinfo').getByRole('link', { name: 'Mata Barata', exact: true }).click();
    await expectRoute(page, mataBarata);
  });
});

test.describe('navegação por teclado', () => {
  test('skip link é o primeiro foco e leva o foco ao main', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => ({
      text: document.activeElement?.textContent?.trim(),
      tag: document.activeElement?.tagName,
    }));
    expect(focused).toEqual({ text: 'Pular para o conteúdo', tag: 'A' });

    await page.keyboard.press('Enter');
    await expect(page.locator('#conteudo')).toBeFocused();
    await expect(page.getByRole('heading', { level: 1, name: 'Apps' })).toBeVisible();
  });

  test('Tab alcança os cartões na ordem do catálogo e Enter abre o app', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.keyboard.press('Tab'); // skip link
    await page.keyboard.press('Tab'); // marca no cabeçalho
    for (const label of ['Jogos', 'Utilitários', 'Contato']) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => document.activeElement?.textContent?.trim())).toBe(label);
    }
    for (const label of ['Ver jogos', 'Ver utilitários']) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => document.activeElement?.textContent?.trim())).toBe(label);
    }
    await page.keyboard.press('Tab'); // primeiro cartão
    expect(await page.evaluate(() => document.activeElement?.getAttribute('href'))).toBe('/mata-barata');

    await page.keyboard.press('Tab'); // segundo cartão
    expect(await page.evaluate(() => document.activeElement?.getAttribute('href'))).toBe(
      '/melodia-do-sorriso',
    );
    const outline = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement!);
      return { style: style.outlineStyle, width: style.outlineWidth };
    });
    expect(outline).toEqual({ style: 'solid', width: '2px' });

    await page.keyboard.press('Enter');
    await expectRoute(page, appRoutes[1]);
    expect(new URL(page.url()).pathname).toBe('/melodia-do-sorriso');

    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    let reachedCta = false;
    for (let step = 0; step < 12; step += 1) {
      await page.keyboard.press('Tab');
      const activeText = await page.evaluate(() => document.activeElement?.textContent?.trim());
      if (activeText === 'Ler a Política de Privacidade') {
        reachedCta = true;
        break;
      }
    }
    expect(reachedCta).toBe(true);
    await page.keyboard.press('Enter');
    await expectRoute(page, privacyRoutes[1]);
    expect(new URL(page.url()).pathname).toBe('/melodia-do-sorriso/politica-de-privacidade');
  });
});

test.describe('rodapé', () => {
  test('tem as âncoras com rótulos e atributos esperados', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const footer = page.getByRole('contentinfo');
    const anchors = footer.getByRole('link');
    await expect(anchors).toHaveCount(FOOTER_HREFS.length);
    const hrefs = await anchors.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(hrefs).toEqual(FOOTER_HREFS);

    await expect(footer.getByRole('link', { name: 'Mata Barata', exact: true })).toHaveAttribute(
      'href',
      '/mata-barata',
    );
    await expect(
      footer.getByRole('link', { name: 'Política de Privacidade do Mata Barata' }),
    ).toHaveAttribute('href', '/mata-barata/politica-de-privacidade');
    await expect(footer.getByRole('link', { name: 'Termos de Uso do Mata Barata' })).toHaveAttribute(
      'href',
      '/mata-barata/termos-de-uso',
    );
    await expect(footer.getByRole('link', { name: 'Melodia do Sorriso', exact: true })).toHaveAttribute(
      'href',
      '/melodia-do-sorriso',
    );
    await expect(
      footer.getByRole('link', { name: 'Política de Privacidade do Melodia do Sorriso' }),
    ).toHaveAttribute('href', '/melodia-do-sorriso/politica-de-privacidade');
    await expect(
      footer.getByRole('link', { name: 'Termos de Uso do Melodia do Sorriso' }),
    ).toHaveAttribute('href', '/melodia-do-sorriso/termos-de-uso');

    const emailLink = footer.getByRole('link', { name: SITE_EMAIL });
    await expect(emailLink).toHaveAttribute('href', `mailto:${SITE_EMAIL}`);
    const personalLink = footer.getByRole('link', { name: 'allanbatista.com.br' });
    await expect(personalLink).toHaveAttribute('href', PERSONAL_URL);
    await expect(personalLink).toHaveAttribute('rel', 'noopener noreferrer');

    const appsNav = footer.getByRole('navigation', { name: 'Apps e políticas' });
    await expect(appsNav.getByRole('link')).toHaveCount(15);
    await expect(footer.getByRole('link', { name: 'Para de me Ligar!', exact: true })).toHaveAttribute(
      'href',
      '/para-de-me-ligar',
    );
    await expect(
      footer.getByRole('link', { name: 'Política de Privacidade do Para de me Ligar!' }),
    ).toHaveAttribute('href', '/para-de-me-ligar/politica-de-privacidade');
    await expect(
      footer.getByRole('link', { name: 'Termos de Uso do Para de me Ligar!' }),
    ).toHaveAttribute('href', '/para-de-me-ligar/termos-de-uso');
    const contactNav = footer.getByRole('navigation', { name: 'Contato' });
    await expect(contactNav.getByRole('link')).toHaveCount(2);
    await expect(footer).toContainText('apps.allanbatista.com.br');
  });
});

test.describe('estado 404', () => {
  const notFoundPaths = [
    '/nao-existe',
    '/app-inexistente',
    '/mata-barata/pagina-inexistente',
    '/melodia-do-sorriso/termos-de-uso/extra',
  ];

  for (const path of notFoundPaths) {
    test(`${path} mostra 404 com noindex, sem conteúdo de app e volta à home`, async ({ page }) => {
      const response = await page.goto(path, { waitUntil: 'networkidle' });
      expect(response?.status()).toBe(200);
      await expectRoute(page, notFoundRoute);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
      await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        `${SITE_URL}/og/home.png`,
      );
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');

      const main = page.getByRole('main');
      await expect(main.getByText('404')).toHaveAttribute('aria-hidden', 'true');
      await expect(main).toContainText('O endereço que você abriu não existe neste portal.');
      await expect(main).not.toContainText('Mata Barata é um jogo arcade');
      await expect(main).not.toContainText('Melodia do Sorriso é um jogo infantil');
      await expect(main).not.toContainText('Baratas surgem das bordas');
      await expect(main).not.toContainText('Dez bichinhos para escovar os dentes');
      await expect(main.getByRole('heading', { level: 2 })).toHaveCount(0);

      const homeLink = main.getByRole('link', { name: 'Ir para o início' });
      await expect(homeLink).toHaveAttribute('href', '/');

      await homeLink.click();
      await expectRoute(page, homeRoute);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      expect(new URL(page.url()).pathname).toBe('/');
    });
  }
});
