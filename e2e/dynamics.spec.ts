import { expect, test } from '@playwright/test';
import { apps, appRoutes, expectRoute, homeRoute } from './helpers';

test.describe('navegação por hash', () => {
  test('cabeçalho aponta para as seções e rola até elas na home e nas páginas de app', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expectRoute(page, homeRoute);

    const nav = page.getByRole('banner').getByRole('navigation', { name: 'Navegação principal' });
    const links = nav.getByRole('link');
    await expect(links).toHaveCount(3);
    await expect(links.nth(0)).toHaveAttribute('href', '/#jogos');
    await expect(links.nth(1)).toHaveAttribute('href', '/#utilitarios');
    await expect(links.nth(2)).toHaveAttribute('href', '/#contato-footer');

    await links.nth(2).click();
    await expect.poll(() => new URL(page.url()).hash).toBe('#contato-footer');
    expect(new URL(page.url()).pathname).toBe('/');
    const contatoFooter = page.locator('#contato-footer');
    await expect(contatoFooter).toBeVisible();
    await expect(contatoFooter).toHaveAttribute('aria-labelledby', 'footer-contato-title');
    await expect
      .poll(() =>
        contatoFooter.evaluate((el) => {
          const rect = el.getBoundingClientRect();
          return rect.top < window.innerHeight && rect.bottom > 0;
        }),
      )
      .toBe(true);

    await page.goto('/mata-barata', { waitUntil: 'networkidle' });
    await expectRoute(page, appRoutes[0]);
    await page.getByRole('banner').getByRole('link', { name: 'Contato' }).click();
    await expect.poll(() => new URL(page.url()).hash).toBe('#contato-footer');
    expect(new URL(page.url()).pathname).toBe('/');
    await expect(page.locator('#contato-footer')).toBeVisible();
    await expect
      .poll(() =>
        page.locator('#contato-footer').evaluate((el) => {
          const rect = el.getBoundingClientRect();
          return rect.top < window.innerHeight && rect.bottom > 0;
        }),
      )
      .toBe(true);
  });

  test('hash malformado não derruba a página', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/#%', { waitUntil: 'networkidle' });
    await expectRoute(page, homeRoute);
    expect(errors).toEqual([]);
  });
});

test.describe('revelação progressiva', () => {
  test('revela só com transform, sem esconder conteúdo', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 400 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const reveal = page.locator('#utilitarios .reveal');
    await expect(reveal).toHaveClass(/reveal/);
    const before = await reveal.evaluate((el) => {
      const style = getComputedStyle(el);
      return { opacity: style.opacity, transform: style.transform, visible: el.classList.contains('is-visible') };
    });
    expect(before.opacity).toBe('1');
    expect(before.visible).toBe(false);
    expect(before.transform).not.toBe('none');

    await reveal.scrollIntoViewIfNeeded();
    await expect(reveal).toHaveClass(/is-visible/);
    await expect
      .poll(() => reveal.evaluate((el) => getComputedStyle(el).transform))
      .toBe('none');
  });

  test('prefers-reduced-motion mostra tudo imediatamente sem transição', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 400 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const reveals = page.locator('.reveal');
    const total = await reveals.count();
    expect(total).toBe(apps.length);
    for (let index = 0; index < total; index += 1) {
      const style = await reveals.nth(index).evaluate((el) => {
        const computed = getComputedStyle(el);
        return {
          opacity: computed.opacity,
          transform: computed.transform,
          transitionProperty: computed.transitionProperty,
          transitionDuration: computed.transitionDuration,
          visible: el.classList.contains('is-visible'),
        };
      });
      expect(style).toMatchObject({
        opacity: '1',
        transform: 'none',
        visible: true,
      });
      expect(style.transitionDuration === '0s' || style.transitionProperty === 'none').toBe(true);
    }
  });
});

test.describe('cartão horizontal e galeria', () => {
  test('home em 1440 usa cartão horizontal no grupo com um app e empilha em 375', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const utility = page.getByRole('main').getByRole('link', { name: /^Para de me Ligar!/ });
    const desktop = await utility.evaluate((el) => {
      const columns = getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean);
      const img = el.querySelector('img')!.getBoundingClientRect();
      const title = el.querySelector('h3')!.getBoundingClientRect();
      return { columns: columns.length, titleLeft: title.left, imgRight: img.right };
    });
    expect(desktop.columns).toBe(2);
    expect(desktop.titleLeft).toBeGreaterThan(desktop.imgRight);

    await page.setViewportSize({ width: 375, height: 812 });
    const mobile = await utility.evaluate((el) => {
      const columns = getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean);
      const rect = el.getBoundingClientRect();
      return { columns: columns.length, width: rect.width };
    });
    expect(mobile.columns).toBe(1);
    expect(mobile.width).toBeLessThanOrEqual(375);
  });

  test('páginas de app em teste exibem versão, capturas WebP e controles da galeria', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    for (const app of apps.filter((app) => !app.inDevelopment)) {
      await page.goto(`/${app.slug}`, { waitUntil: 'networkidle' });
      const main = page.getByRole('main');
      await expect(
        main.getByText(`Versão ${app.versao} · Em fase de teste na Google Play`, { exact: true }),
      ).toBeVisible();
      const cta = main.getByRole('link', { name: 'Participar do teste' });
      await expect(cta).toHaveAttribute('href', `https://play.google.com/apps/testing/${app.pacote}`);
      await expect(cta).toHaveAttribute('rel', 'noopener noreferrer');

      const scroller = page.locator('#galeria-capturas');
      await expect(scroller).toHaveAttribute('tabindex', '0');
      await expect(scroller).toHaveAttribute('aria-labelledby', 'capturas');
      const snap = await scroller.evaluate((el) => getComputedStyle(el).scrollSnapType);
      expect(snap).toBe('x mandatory');

      const shots = scroller.locator('img');
      await expect(shots).toHaveCount(app.capturas.length);
      for (let index = 0; index < app.capturas.length; index += 1) {
        await expect(shots.nth(index)).toHaveAttribute('src', app.capturas[index]!.src);
        expect(app.capturas[index]!.src).toMatch(/\.webp$/);
      }

      const prev = main.getByRole('button', { name: 'Captura anterior' });
      const next = main.getByRole('button', { name: 'Próxima captura' });
      await expect(prev).toHaveAttribute('aria-controls', 'galeria-capturas');
      await expect(next).toHaveAttribute('aria-controls', 'galeria-capturas');
      await expect(prev).toBeDisabled();
      await scroller.focus();
      expect(await scroller.evaluate((el) => document.activeElement === el)).toBe(true);
      await expect(next).toBeVisible();
    }
  });

  test('setas rolam a galeria e atualizam o estado dos controles', async ({ page }) => {
    await page.goto('/mata-barata', { waitUntil: 'networkidle' });
    const main = page.getByRole('main');
    const scroller = page.locator('#galeria-capturas');
    const prev = main.getByRole('button', { name: 'Captura anterior' });
    const next = main.getByRole('button', { name: 'Próxima captura' });

    const scrollable = await scroller.evaluate((el) => el.scrollWidth > el.clientWidth + 4);
    expect(scrollable).toBe(true);
    await expect(prev).toBeDisabled();
    await expect(next).toBeEnabled();

    await next.click();
    await expect.poll(() => scroller.evaluate((el) => el.scrollLeft)).toBeGreaterThan(4);
    await expect(prev).toBeEnabled();

    await prev.click();
    await expect.poll(() => scroller.evaluate((el) => el.scrollLeft)).toBeLessThanOrEqual(4);
    await expect(prev).toBeDisabled();
  });
});
