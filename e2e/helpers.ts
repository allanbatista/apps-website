import fs from 'node:fs';
import path from 'node:path';
import { expect, type Page } from '@playwright/test';
import { apps, type App } from '../src/data/apps';
import { META, type RouteMeta } from '../src/lib/meta';
import { appPath, privacyPath, termsPath } from '../src/lib/paths';

export { apps };
export type { App };

export const SITE_EMAIL = 'allan.souza.batista.1991@gmail.com';
export const PERSONAL_URL = 'https://allanbatista.com.br';

export const FOOTER_HREFS = [
  '/mata-barata',
  '/mata-barata/politica-de-privacidade',
  '/mata-barata/termos-de-uso',
  '/melodia-do-sorriso',
  '/melodia-do-sorriso/politica-de-privacidade',
  '/melodia-do-sorriso/termos-de-uso',
  '/super-worms',
  '/super-worms/politica-de-privacidade',
  '/super-worms/termos-de-uso',
  '/para-de-me-ligar',
  '/para-de-me-ligar/politica-de-privacidade',
  '/para-de-me-ligar/termos-de-uso',
  '/corre-pudim',
  '/corre-pudim/politica-de-privacidade',
  '/corre-pudim/termos-de-uso',
  `mailto:${SITE_EMAIL}`,
  PERSONAL_URL,
];

export interface RouteEntry {
  name: string;
  path: string;
  h1: string;
  meta: RouteMeta;
  app?: App;
  current?: string;
  footerCurrent?: string;
}

export const homeRoute: RouteEntry = {
  name: 'home',
  path: '/',
  h1: 'Apps',
  meta: META.home,
};

export const appRoutes: RouteEntry[] = apps.map((app) => ({
  name: app.slug,
  path: appPath(app.slug),
  h1: app.nome,
  meta: META.app(app),
  app,
  current: app.nome,
  footerCurrent: appPath(app.slug),
}));

export const privacyRoutes: RouteEntry[] = apps.map((app) => ({
  name: `${app.slug}_politica-de-privacidade`,
  path: privacyPath(app.slug),
  h1: 'Política de Privacidade',
  meta: META.privacidade(app),
  app,
  current: 'Política de Privacidade',
  footerCurrent: privacyPath(app.slug),
}));

export const termsRoutes: RouteEntry[] = apps.map((app) => ({
  name: `${app.slug}_termos-de-uso`,
  path: termsPath(app.slug),
  h1: 'Termos de Uso',
  meta: META.termos(app),
  app,
  current: 'Termos de Uso',
  footerCurrent: termsPath(app.slug),
}));

export const contentRoutes: RouteEntry[] = [
  homeRoute,
  ...appRoutes,
  ...privacyRoutes,
  ...termsRoutes,
];

export const notFoundRoute: RouteEntry = {
  name: 'nao-existe',
  path: '/nao-existe',
  h1: 'Página não encontrada',
  meta: META.naoEncontrada,
};

export const allRoutes: RouteEntry[] = [...contentRoutes, notFoundRoute];

export const evidenceRoot =
  process.env.EVIDENCE_DIR ?? path.join(process.cwd(), 'test-results', 'evidence');

export function evidenceDir(...parts: string[]): string {
  const dir = path.join(evidenceRoot, ...parts);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export async function expectRoute(page: Page, route: RouteEntry): Promise<void> {
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(route.h1);
  await expect(page).toHaveTitle(route.meta.title);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    route.meta.description,
  );
}

export async function visibleSmallTargets(page: Page) {
  return page.evaluate(() => {
    const selector = 'a[href], button, summary, [role="button"], input, select, textarea';
    const elements = Array.from(document.querySelectorAll<HTMLElement>(selector));
    return elements
      .filter(
        (el) =>
          !el.classList.contains('sr-only') &&
          el.getAttribute('href') !== '#conteudo' &&
          !el.closest('[hidden]') &&
          !el.closest('.sr-only'),
      )
      .filter((el) => {
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        return (
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          rect.width > 0 &&
          rect.height > 0
        );
      })
      .filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width < 44 || rect.height < 44;
      })
      .map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          tag: el.tagName,
          text: (el.textContent ?? '').trim().slice(0, 48),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        };
      });
  });
}

export async function overflowReport(page: Page) {
  return page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    innerWidth: window.innerWidth,
    ok: document.documentElement.scrollWidth <= window.innerWidth,
  }));
}
