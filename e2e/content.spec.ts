import { expect, test } from '@playwright/test';
import {
  PERSONAL_URL,
  SITE_EMAIL,
  appRoutes,
  apps,
  contentRoutes,
  expectRoute,
  homeRoute,
  privacyRoutes,
  termsRoutes,
} from './helpers';

const privacyHeadings = [
  'Resumo',
  'Dados coletados',
  'Dados armazenados no aparelho',
  'Crianças',
  'Permissões e anúncios',
  'Alterações nesta política',
  'Contato',
];

const termsHeadings = [
  'Uso do aplicativo',
  'Gratuidade e ausência de anúncios e compras',
  'Dados e privacidade',
  'Propriedade intelectual',
  'Isenções e limitação de responsabilidade',
  'Alterações',
  'Contato',
];

test.describe('home', () => {
  test('lista os apps agrupados em Jogos e Utilitários com dados do catálogo', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expectRoute(page, homeRoute);

    const hero = page.locator('main section').first();
    await expect(hero.getByRole('heading', { level: 1, name: 'Apps' })).toBeVisible();
    await expect(hero).toContainText('apps.allanbatista.com.br');
    await expect(hero).toContainText(
      'Jogos e utilitários para Android feitos por Allan Batista. Conheça cada app, participe do teste e leia as políticas.',
    );
    await expect(hero.getByRole('link', { name: 'Ver jogos' })).toHaveAttribute('href', '/#jogos');
    await expect(hero.getByRole('link', { name: 'Ver utilitários' })).toHaveAttribute(
      'href',
      '/#utilitarios',
    );

    await expect(page.getByRole('heading', { level: 2, name: 'Jogos' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Utilitários' })).toBeVisible();
    const jogos = page.getByRole('region', { name: 'Jogos' });
    const utilitarios = page.getByRole('region', { name: 'Utilitários' });
    expect(
      await jogos.locator('li a[data-destaque]').evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
    ).toEqual(['/mata-barata', '/melodia-do-sorriso', '/super-worms', '/corre-pudim']);
    expect(
      await utilitarios
        .locator('li a[data-destaque]')
        .evaluateAll((els) => els.map((el) => el.getAttribute('href'))),
    ).toEqual(['/para-de-me-ligar']);

    const cards = page.locator('main a[data-destaque]');
    await expect(cards).toHaveCount(apps.length);
    expect(await cards.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
      '/mata-barata',
      '/melodia-do-sorriso',
      '/super-worms',
      '/corre-pudim',
      '/para-de-me-ligar',
    ]);

    for (let index = 0; index < apps.length; index += 1) {
      const app = apps[index]!;
      const card = cards.filter({ has: page.getByRole('heading', { level: 3, name: app.nome }) });
      await expect(card).toHaveAttribute('href', `/${app.slug}`);
      await expect(card).toHaveAttribute('data-destaque', app.destaque);
      await expect(card.getByRole('heading', { level: 3 })).toHaveText(app.nome);
      await expect(card).toContainText(app.resumo);
      await expect(card).toContainText(app.segmento);
      await expect(card).toContainText(app.plataforma);
      if (app.faixaEtaria) {
        await expect(card).toContainText(app.faixaEtaria);
      }
      await expect(card).toContainText('Ver app');

      const badges = card.locator('[data-slot="badge"]');
      const expectedBadges = [
        app.segmento,
        app.plataforma,
        app.faixaEtaria,
        app.inDevelopment ? 'Em desenvolvimento' : 'Em teste',
      ].filter((value): value is string => Boolean(value));
      expect(await badges.allTextContents()).toEqual(expectedBadges);

      const image = card.locator('img');
      await expect(image).toHaveAttribute('alt', app.altImagem);
      await expect(image).toHaveAttribute('width', '512');
      await expect(image).toHaveAttribute('height', '512');
      await expect.poll(() => image.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0)).toBe(true);
    }

    const mainText = (await page.getByRole('main').innerText()).toLowerCase();
    expect(mainText).not.toContain('funciona offline');
    expect(mainText).not.toContain('sem cadastro');
    expect(mainText).not.toContain('sem anúncios');
  });
});

test.describe('páginas de app', () => {
  test('Mata Barata mostra apenas dados verificados e recursos do catálogo', async ({ page }) => {
    const app = apps[0]!;
    await page.goto('/mata-barata', { waitUntil: 'networkidle' });
    await expectRoute(page, appRoutes[0]);

    const main = page.getByRole('main');
    const text = await main.innerText();
    for (const phrase of [
      '6 a 12 anos',
      'Cozinha',
      'Banheiro',
      'Quarto',
      'Porão',
      'Quintal/Rua',
      'multi-toque',
      'Android',
      'Mata Barata',
    ]) {
      expect(text).toContain(phrase);
    }
    expect(text.toLowerCase()).toContain('funciona offline');
    expect(main.getByText('6 a 12 anos', { exact: true })).toBeVisible();
    expect(main.getByText('Jogo arcade', { exact: true })).toBeVisible();
    expect(main.getByText('Android', { exact: true })).toBeVisible();
    expect(text).not.toContain('Melodia do Sorriso');
    expect(text).not.toMatch(/anúncio|compra|assinatura/i);
    expect(text).not.toMatch(/downloads?|avaliaç|depoimento|estrelas|milhões|usuários/i);
    expect(text).not.toMatch(/10 fases|19 etapas|30 alvos/i);

    const items = main.locator('section[aria-labelledby="recursos"] li');
    expect(await items.allTextContents()).toEqual(app.recursos.map((item) => item.trim()));
    for (const item of app.recursos) {
      await expect(main.getByText(item, { exact: true })).toBeVisible();
    }
    const image = main.locator('img').first();
    await expect(image).toHaveAttribute('alt', app.altImagem);
    await expect.poll(() => image.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0)).toBe(true);

    const testCta = main.getByRole('link', { name: 'Participar do teste' });
    await expect(testCta).toHaveAttribute(
      'href',
      `https://play.google.com/apps/testing/${app.pacote}`,
    );
    await expect(testCta).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(main.getByText('Em fase de teste na Google Play')).toBeVisible();

    await expect(main.getByRole('heading', { level: 2, name: 'Capturas de tela' })).toBeVisible();
    const shots = main.locator('#galeria-capturas img');
    await expect(shots).toHaveCount(app.capturas.length);
    for (let index = 0; index < app.capturas.length; index += 1) {
      const shot = shots.nth(index);
      await expect(shot).toHaveAttribute('src', app.capturas[index]!.src);
      await expect(shot).toHaveAttribute('alt', app.capturas[index]!.alt);
      await expect.poll(() => shot.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0)).toBe(true);
    }
  });

  test('Melodia do Sorriso mostra apenas dados verificados e recursos do catálogo', async ({ page }) => {
    const app = apps[1]!;
    await page.goto('/melodia-do-sorriso', { waitUntil: 'networkidle' });
    await expectRoute(page, appRoutes[1]);

    const main = page.getByRole('main');
    const text = await main.innerText();
    for (const phrase of [
      '2 a 5 anos',
      '10 fases',
      '19 etapas',
      '30 alvos',
      'toques de um dedo',
      'ajuda adaptativa',
      'Android',
      'Melodia do Sorriso',
    ]) {
      expect(text).toContain(phrase);
    }
    expect(text.toLowerCase()).toContain('funciona offline');
    expect(main.getByText('2 a 5 anos', { exact: true })).toBeVisible();
    expect(main.getByText('Jogo infantil', { exact: true })).toBeVisible();
    expect(main.getByText('Android', { exact: true })).toBeVisible();
    expect(text).not.toContain('Mata Barata');
    expect(text).not.toMatch(/anúncio|compra|assinatura/i);
    expect(text).not.toMatch(/downloads?|avaliaç|depoimento|estrelas|milhões|usuários/i);
    expect(text).not.toMatch(/multi-toque|raquete/i);

    const items = main.locator('section[aria-labelledby="recursos"] li');
    expect(await items.allTextContents()).toEqual(app.recursos.map((item) => item.trim()));
    for (const item of app.recursos) {
      await expect(main.getByText(item, { exact: true })).toBeVisible();
    }
    const image = main.locator('img').first();
    await expect(image).toHaveAttribute('alt', app.altImagem);
    await expect.poll(() => image.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0)).toBe(true);

    const testCta = main.getByRole('link', { name: 'Participar do teste' });
    await expect(testCta).toHaveAttribute(
      'href',
      `https://play.google.com/apps/testing/${app.pacote}`,
    );
    await expect(testCta).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(main.getByText('Em fase de teste na Google Play')).toBeVisible();

    await expect(main.getByRole('heading', { level: 2, name: 'Capturas de tela' })).toBeVisible();
    const shots = main.locator('#galeria-capturas img');
    await expect(shots).toHaveCount(app.capturas.length);
    for (let index = 0; index < app.capturas.length; index += 1) {
      const shot = shots.nth(index);
      await expect(shot).toHaveAttribute('src', app.capturas[index]!.src);
      await expect(shot).toHaveAttribute('alt', app.capturas[index]!.alt);
      await expect.poll(() => shot.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0)).toBe(true);
    }
  });

  test('Super Worms mostra apenas dados verificados e recursos do catálogo', async ({ page }) => {
    const app = apps[2]!;
    await page.goto('/super-worms', { waitUntil: 'networkidle' });
    await expectRoute(page, appRoutes[2]);

    const main = page.getByRole('main');
    const text = await main.innerText();
    for (const phrase of [
      '200x200',
      'picareta',
      'corda ninja',
      'Recruta',
      'Veterano',
      'Android',
      'Super Worms',
    ]) {
      expect(text).toContain(phrase);
    }
    expect(main.getByText('Jogo de ação', { exact: true })).toBeVisible();
    expect(main.getByText('Android', { exact: true })).toBeVisible();
    expect(text).not.toContain('Mata Barata');
    expect(text).not.toContain('Melodia do Sorriso');
    expect(text).not.toMatch(/anúncio|compra|assinatura/i);

    const items = main.locator('section[aria-labelledby="recursos"] li');
    expect(await items.allTextContents()).toEqual(app.recursos.map((item) => item.trim()));
    for (const item of app.recursos) {
      await expect(main.getByText(item, { exact: true })).toBeVisible();
    }
    const testCta = main.getByRole('link', { name: 'Participar do teste' });
    await expect(testCta).toHaveAttribute(
      'href',
      `https://play.google.com/apps/testing/${app.pacote}`,
    );
    const shots = main.locator('#galeria-capturas img');
    await expect(shots).toHaveCount(app.capturas.length);
  });

  test('Para de me Ligar! mostra apenas dados verificados e recursos do catálogo', async ({ page }) => {
    const app = apps[3]!;
    await page.goto('/para-de-me-ligar', { waitUntil: 'networkidle' });
    await expectRoute(page, appRoutes[3]);

    const main = page.getByRole('main');
    const text = await main.innerText();
    for (const phrase of [
      'CallScreeningService',
      'Android 10',
      'fora da agenda',
      'não pede permissão para ler contatos',
      'offline',
      'Utilitário',
      'Android',
      'Para de me Ligar!',
    ]) {
      expect(text).toContain(phrase);
    }
    expect(main.getByText('Utilitário', { exact: true })).toBeVisible();
    expect(main.getByText('Android', { exact: true })).toBeVisible();
    expect(text).not.toContain('Mata Barata');
    expect(text).not.toContain('Melodia do Sorriso');
    expect(text).not.toMatch(/anúncio|compra|assinatura/i);
    expect(text).not.toMatch(/downloads?|avaliaç|depoimento|estrelas|milhões|usuários/i);

    const items = main.locator('section[aria-labelledby="recursos"] li');
    expect(await items.allTextContents()).toEqual(app.recursos.map((item) => item.trim()));
    for (const item of app.recursos) {
      await expect(main.getByText(item, { exact: true })).toBeVisible();
    }
    const image = main.locator('img').first();
    await expect(image).toHaveAttribute('alt', app.altImagem);
    await expect.poll(() => image.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0)).toBe(true);

    const testCta = main.getByRole('link', { name: 'Participar do teste' });
    await expect(testCta).toHaveAttribute(
      'href',
      `https://play.google.com/apps/testing/${app.pacote}`,
    );
    await expect(testCta).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(main.getByText('Em fase de teste na Google Play')).toBeVisible();

    await expect(main.getByRole('heading', { level: 2, name: 'Capturas de tela' })).toBeVisible();
    const shots = main.locator('#galeria-capturas img');
    await expect(shots).toHaveCount(app.capturas.length);
    for (let index = 0; index < app.capturas.length; index += 1) {
      const shot = shots.nth(index);
      await expect(shot).toHaveAttribute('src', app.capturas[index]!.src);
      await expect(shot).toHaveAttribute('alt', app.capturas[index]!.alt);
      await expect.poll(() => shot.evaluate((el) => el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0)).toBe(true);
    }
  });
});

test.describe('políticas de privacidade', () => {
  test('Mata Barata preserva o texto publicado (AC5.1)', async ({ page }) => {
    await page.goto('/mata-barata/politica-de-privacidade', { waitUntil: 'networkidle' });
    await expectRoute(page, privacyRoutes[0]);

    const main = page.getByRole('main');
    for (const heading of privacyHeadings) {
      await expect(main.getByRole('heading', { level: 2, name: heading })).toHaveCount(1);
    }
    const text = await main.evaluate((el) => el.textContent ?? '');
    for (const phrase of [
      'O jogo funciona offline e não coleta, não transmite e não compartilha dados pessoais',
      'Não há cadastro, conta, login, anúncios, compras ou ferramentas de análise.',
      'Nenhum dado pessoal é coletado.',
      'O jogo não pede permissões de câmera, microfone, localização, contatos ou armazenamento externo.',
      'O jogo não se conecta à internet nem envia informações para servidores.',
      'Pontuação, moedas, skins, upgrades, recordes e preferências de som',
      'apagados quando o aplicativo é desinstalado',
      'O backup automático em nuvem fica desativado',
      'O jogo não exibe anúncios e não usa identificador de publicidade.',
      'Não há compras dentro do aplicativo nem assinaturas.',
      'Versão 1.0',
      'dezembro de 2026',
      SITE_EMAIL,
    ]) {
      expect(text).toContain(phrase);
    }
    expect(text).not.toContain('Melodia do Sorriso');
    await expect(main.getByRole('link', { name: SITE_EMAIL })).toHaveAttribute(
      'href',
      `mailto:${SITE_EMAIL}`,
    );
    await expect(main.getByRole('link', { name: /Termos de Uso do Mata Barata/ })).toHaveAttribute(
      'href',
      '/mata-barata/termos-de-uso',
    );
  });

  test('Melodia do Sorriso preserva o texto publicado (AC5.2)', async ({ page }) => {
    await page.goto('/melodia-do-sorriso/politica-de-privacidade', { waitUntil: 'networkidle' });
    await expectRoute(page, privacyRoutes[1]);

    const main = page.getByRole('main');
    for (const heading of privacyHeadings) {
      await expect(main.getByRole('heading', { level: 2, name: heading })).toHaveCount(1);
    }
    const text = await main.evaluate((el) => el.textContent ?? '');
    for (const phrase of [
      'O aplicativo funciona totalmente offline e não coleta, não transmite e não compartilha dados pessoais',
      'Nenhum dado pessoal é coletado.',
      'O aplicativo não pede permissões de câmera, microfone, localização, contatos ou armazenamento externo.',
      'O aplicativo não se conecta à internet nem envia informações para servidores.',
      'progresso da campanha, as figurinhas conquistadas e as preferências de som, movimento reduzido e áreas de toque ampliadas',
      'apagados quando o aplicativo é desinstalado',
      'O backup automático em nuvem fica desativado',
      'planejado para crianças de 2 a 5 anos',
      'O aplicativo não exibe anúncios e não usa identificador de publicidade.',
      'Não há compras dentro do aplicativo nem assinaturas.',
      'Versão 1.0',
      'dezembro de 2026',
      SITE_EMAIL,
    ]) {
      expect(text).toContain(phrase);
    }
    expect(text).not.toContain('Mata Barata');
    await expect(main.getByRole('link', { name: SITE_EMAIL })).toHaveAttribute(
      'href',
      `mailto:${SITE_EMAIL}`,
    );
    await expect(
      main.getByRole('link', { name: /Termos de Uso do Melodia do Sorriso/ }),
    ).toHaveAttribute('href', '/melodia-do-sorriso/termos-de-uso');
  });

  test('Super Worms preserva a política publicada', async ({ page }) => {
    await page.goto('/super-worms/politica-de-privacidade', { waitUntil: 'networkidle' });
    await expectRoute(page, privacyRoutes[2]);

    const main = page.getByRole('main');
    for (const heading of privacyHeadings) {
      await expect(main.getByRole('heading', { level: 2, name: heading })).toHaveCount(1);
    }
    const text = await main.evaluate((el) => el.textContent ?? '');
    expect(text).toContain('offline nos modos solo e contra bots');
    expect(text).toContain('rede local (LAN)');
    expect(text).toContain('Nenhum dado pessoal é coletado.');
    expect(text).toContain(SITE_EMAIL);
  });

  test('Para de me Ligar! preserva a política publicada', async ({ page }) => {
    await page.goto('/para-de-me-ligar/politica-de-privacidade', { waitUntil: 'networkidle' });
    await expectRoute(page, privacyRoutes[3]);

    const main = page.getByRole('main');
    for (const heading of privacyHeadings) {
      await expect(main.getByRole('heading', { level: 2, name: heading })).toHaveCount(1);
    }
    const text = await main.evaluate((el) => el.textContent ?? '');
    for (const phrase of [
      'O aplicativo funciona offline e não coleta, não transmite e não compartilha dados pessoais',
      'Nenhum dado pessoal é coletado.',
      'O aplicativo não solicita permissão para ler contatos',
      'O aplicativo não pede permissões de câmera, microfone, localização ou armazenamento externo.',
      'Nenhuma gravação, histórico ou registro de ligação é salvo, transmitido ou processado fora do aparelho.',
      'O aplicativo não se conecta à internet nem envia informações para servidores.',
      'apagada quando o aplicativo é desinstalado',
      'O backup automático em nuvem fica desativado',
      'O aplicativo não exibe anúncios e não usa identificador de publicidade.',
      'Não há compras dentro do aplicativo nem assinaturas.',
      'Versão 1.0',
      'dezembro de 2026',
      SITE_EMAIL,
    ]) {
      expect(text).toContain(phrase);
    }
    expect(text).not.toContain('Mata Barata');
    await expect(main.getByRole('link', { name: SITE_EMAIL })).toHaveAttribute(
      'href',
      `mailto:${SITE_EMAIL}`,
    );
    await expect(
      main.getByRole('link', { name: /Termos de Uso do Para de me Ligar!/ }),
    ).toHaveAttribute('href', '/para-de-me-ligar/termos-de-uso');
  });
});

test.describe('termos de uso', () => {
  for (const route of termsRoutes) {
    test(`${route.app!.nome} traz as 7 seções, é gratuito/offline e aponta a política (AC6)`, async ({
      page,
    }) => {
      await page.goto(route.path, { waitUntil: 'networkidle' });
      await expectRoute(page, route);

      const main = page.getByRole('main');
      for (const heading of termsHeadings) {
        await expect(main.getByRole('heading', { level: 2, name: heading })).toHaveCount(1);
      }
      const text = await main.evaluate((el) => el.textContent ?? '');
      expect(text).toContain(route.app!.nome);
      expect(text).toContain('gratuito');
      expect(text.toLowerCase()).toContain('funciona offline');
      expect(text).toContain('Não há anúncios nem compras');
      expect(text).toContain('dezembro de 2026');
      const contact = route.app!.slug === 'corre-pudim' ? 'allan@allanbatista.com.br' : SITE_EMAIL;
      expect(text).toContain(contact);
      expect(text).not.toContain('Versão');
      expect(text).not.toMatch(/foro|legisla|coleta de dados/i);
      for (const otherApp of apps.filter((app) => app.slug !== route.app!.slug)) {
        expect(text).not.toContain(otherApp.nome);
      }

      const privacyHref = `/${route.app!.slug}/politica-de-privacidade`;
      const privacyLinks = main.locator(`a[href="${privacyHref}"]`);
      expect(await privacyLinks.count()).toBeGreaterThanOrEqual(2);
      await expect(
        main.getByRole('link', { name: new RegExp(`Política de Privacidade do ${route.app!.nome}`) }).first(),
      ).toHaveAttribute('href', privacyHref);
      await expect(main.getByRole('link', { name: contact })).toHaveAttribute(
        'href',
        `mailto:${contact}`,
      );
    });
  }
});

test.describe('invariantes entre todas as páginas de conteúdo', () => {
  for (const route of contentRoutes) {
    test(`${route.path} usa apenas o link de teste oficial, sem repositório, download ou vocabulário proibido`, async ({
      page,
    }) => {
      await page.goto(route.path, { waitUntil: 'networkidle' });
      await expectRoute(page, route);

      const content = page.getByRole('main');
      const contentText = await content.innerText();
      expect(contentText).not.toMatch(
        /play\.google\.com|github\.com\/allanbatista|\bBaixar\b|\bDownload\b|\bInstalar\b|grátis/i,
      );
      expect(contentText).not.toMatch(/store\/apps|details\?id=/i);

      const interactiveNames = await page
        .locator('a, button')
        .evaluateAll((els) => els.map((el) => (el.textContent ?? '').trim()));
      for (const name of interactiveNames) {
        expect(name).not.toMatch(/baixar|download|instalar/i);
      }

      const playLinks = await page
        .locator('a[href*="play.google.com"]')
        .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
      const hasTestLink = Boolean(route.app && !route.app.inDevelopment && route.path === `/${route.app.slug}`);
      if (hasTestLink) {
        expect(playLinks).toEqual([`https://play.google.com/apps/testing/${route.app!.pacote}`]);
      } else {
        expect(playLinks).toEqual([]);
      }
      await expect(page.locator('a[href*="github.com"]')).toHaveCount(0);

      const externalHrefs = await page
        .locator('a[href^="http"]')
        .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
      const expectedExternal = hasTestLink
        ? [`https://play.google.com/apps/testing/${route.app!.pacote}`, PERSONAL_URL]
        : [PERSONAL_URL];
      expect(externalHrefs).toEqual(expectedExternal);

      const formCount = await page.locator('form').count();
      expect(formCount).toBe(0);
    });
  }
});
