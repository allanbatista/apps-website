import { expect, test } from '@playwright/test';

test('Corre, Pudim! leva do catálogo às políticas sem link de teste', async ({ page }) => {
  await page.goto('/');

  const main = page.getByRole('main');
  const games = main.getByRole('region', { name: 'Jogos' });
  const card = games.getByRole('link', { name: /^Corre, Pudim!/ });
  await expect(card).toContainText('Em desenvolvimento');
  await expect(card).toContainText(/Cacau.*Caramelo/);
  await expect(card).not.toContainText(/bolha|proteção/i);
  await expect(card).not.toContainText(/\d+ a \d+ anos/);
  await card.click();

  await expect(page).toHaveURL(/\/corre-pudim$/);
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Corre, Pudim!');
  await expect(main.getByText('Versão 0.3.1 · Em desenvolvimento')).toBeVisible();
  await expect(main.locator('a[href*="play.google.com"]')).toHaveCount(0);
  await expect(main).toContainText(/Jogar.*corrida 3D.*parque sem fim.*Encoste o dedo sobre o personagem/);
  await expect(main).toContainText(/personagem acelera aos poucos.*Caramelo.*mantém o passo/);
  await expect(main).toContainText(/perder estrelas.*desacelera e recua.*abraço/);
  await expect(main.getByText(/Estrelas mais espaçadas.*salto/)).toBeVisible();
  await expect(main.getByText(/Rampas, troncos e fardos de feno/)).toBeVisible();
  await expect(main.getByText(/Cacau, a capivara, atrai estrelas/)).toBeVisible();
  await expect(main.getByText(/coelha, pode dar um segundo salto/)).toBeVisible();
  await expect(main.getByText(/pintinho, plana enquanto/)).toBeVisible();
  await expect(main.getByText('Música e efeitos sonoros')).toBeVisible();
  await expect(main).not.toContainText(/bolha|três proteções/i);
  await expect(main.getByRole('region', { name: 'Conceito das telas' })).toHaveCount(0);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /corrida 3D.*Cacau.*Caramelo/);
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', /Cacau, a capivara/);

  await main.getByRole('link', { name: 'Ler a Política de Privacidade' }).click();
  await expect(page).toHaveURL(/\/corre-pudim\/politica-de-privacidade$/);
  await expect(main.getByText(/não coleta, transmite ou compartilha dados pessoais/)).toBeVisible();
  await expect(main.getByText(/não exige cadastro, conta ou login/)).toBeVisible();
  const email = main.getByRole('link', { name: 'allan@allanbatista.com.br' });
  await expect(email).toHaveAttribute('href', 'mailto:allan@allanbatista.com.br');

  await main.getByRole('link', { name: /Termos de Uso do Corre, Pudim!/ }).click();
  await expect(page).toHaveURL(/\/corre-pudim\/termos-de-uso$/);
  await expect(main.getByText(/funciona offline. Não há anúncios nem compras/)).toBeVisible();
  await expect(email).toHaveAttribute('href', 'mailto:allan@allanbatista.com.br');

  await main.getByRole('link', { name: /Política de Privacidade do Corre, Pudim!/ }).first().click();
  await expect(page).toHaveURL(/\/corre-pudim\/politica-de-privacidade$/);
  await main.getByRole('link', { name: 'Corre, Pudim!', exact: true }).click();
  await expect(page).toHaveURL(/\/corre-pudim$/);
});

test('Corre, Pudim! exibe as quatro capturas do jogo e permite navegar no celular', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/corre-pudim');

  const main = page.getByRole('main');
  const gallery = main.getByRole('region', { name: 'Capturas de tela' });
  await expect(gallery.getByText('Capturas da versão 0.3.1 em execução no Godot para desktop.')).toBeVisible();
  const instructions = gallery.getByText('Deslize com o dedo ou use as setas.');
  const previous = gallery.getByRole('button', { name: 'Captura anterior' });
  const next = gallery.getByRole('button', { name: 'Próxima captura' });
  await expect(instructions).toHaveCount(0);
  await expect(previous).toHaveCount(0);
  await expect(next).toHaveCount(0);

  const images = gallery.getByRole('img');
  await expect(images).toHaveCount(4);
  expect(await images.evaluateAll((items) => items.map((item) => item.getAttribute('src')))).toEqual([
    '/apps/corre-pudim/captura-inicio.webp',
    '/apps/corre-pudim/captura-corrida.webp',
    '/apps/corre-pudim/captura-rampa.webp',
    '/apps/corre-pudim/captura-resultado.webp',
  ]);
  await expect.poll(() => images.evaluateAll((items: HTMLImageElement[]) =>
    items.every((image) => image.complete && image.naturalWidth === 432 && image.naturalHeight === 960),
  )).toBe(true);

  const list = gallery.getByRole('list');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(instructions).toBeVisible();
  await expect(previous).toBeDisabled();
  await next.click();
  await expect.poll(() => list.evaluate((element) => element.scrollLeft)).toBeGreaterThan(4);
  await expect(previous).toBeEnabled();
  await previous.click();
  await expect(previous).toBeDisabled();
  await expect.poll(() => list.evaluate((element) => element.scrollLeft)).toBeLessThanOrEqual(4);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(instructions).toHaveCount(0);
  await expect(previous).toHaveCount(0);
  await expect(next).toHaveCount(0);

  await expect(images.first()).toHaveAccessibleName(/Cacau está selecionada.*atrair estrelas/);
  await expect(images.nth(1)).toHaveAccessibleName(/tronco, uma rampa e um fardo de feno/);
  await expect(images.nth(2)).toHaveAccessibleName(/Cacau salta de uma rampa.*estrela no ar/);
  await expect(images.last()).toHaveAccessibleName(/Caramelo e Cacau.*resultado/);
  await expect(main.getByRole('region', { name: 'Conceito das telas' })).toHaveCount(0);
});
