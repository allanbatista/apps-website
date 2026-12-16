import type { App } from '@/data/apps';
import { SITE } from '@/data/site';

export function playTestUrl(app: Pick<App, 'pacote'>): string {
  return `https://play.google.com/apps/testing/${app.pacote}`;
}

export function absoluteUrl(path: string): string {
  return `${SITE.url}${path}`;
}
