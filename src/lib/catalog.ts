import { apps, type App } from '@/data/apps';

export const appSlugs: readonly string[] = apps.map((app) => app.slug);

export function findApp(slug: string | undefined | null): App | null {
  if (!slug) {
    return null;
  }
  const normalized = slug.trim().toLowerCase();
  return apps.find((app) => app.slug === normalized) ?? null;
}
