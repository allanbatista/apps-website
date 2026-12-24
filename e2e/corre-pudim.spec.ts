import { expect, test } from '@playwright/test';

test('Corre, Pudim! leva do catálogo às políticas sem link de teste', async ({ page }) => {
  await page.goto('/');

  const main = page.getByRole('main');
  const games = main.getByRole('region', { name: 'Jogos' });
  const card = games.getByRole('link', { name: /^Corre, Pudim!/ });
  await expect(card).toContainText('Em desenvolvimento');
  await expect(card).not.toContainText(/\d+ a \d+ anos/);
  await card.click();

  await expect(page).toHaveURL(/\/corre-pudim$/);
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Corre, Pudim!');
  await expect(main.getByText('Versão 0.1.0 · Em desenvolvimento')).toBeVisible();
  await expect(main.locator('a[href*="play.google.com"]')).toHaveCount(0);
  const concept = main.getByRole('region', { name: 'Conceito das telas' });
  const mockup = concept.getByRole('img', { name: /Conceito de quatro telas/ });
  await mockup.scrollIntoViewIfNeeded();
  await expect.poll(() => mockup.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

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
