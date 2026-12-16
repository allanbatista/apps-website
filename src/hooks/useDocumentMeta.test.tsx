import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { apps } from '@/data/apps';
import { META, type RouteMeta } from '@/lib/meta';
import { useDocumentMeta } from './useDocumentMeta';

const SITE_URL = 'https://apps.allanbatista.com.br';

function metaContent(selector: string): string | null {
  return document.head.querySelector(selector)?.getAttribute('content') ?? null;
}

afterEach(() => {
  document.head
    .querySelectorAll(
      'meta[name="description"], meta[name="robots"], meta[name^="twitter:"], meta[property^="og:"], link[rel="canonical"]',
    )
    .forEach((el) => el.remove());
  document.title = '';
});

describe('useDocumentMeta', () => {
  it('applies title, description, canonical, Open Graph and Twitter for the home', () => {
    renderHook(() => useDocumentMeta(META.home));

    expect(document.title).toBe(META.home.title);
    expect(metaContent('meta[name="description"]')).toBe(META.home.description);
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${SITE_URL}/`,
    );
    expect(metaContent('meta[property="og:url"]')).toBe(`${SITE_URL}/`);
    expect(metaContent('meta[property="og:image"]')).toBe(`${SITE_URL}/og/home.png`);
    expect(metaContent('meta[property="og:title"]')).toBe(META.home.title);
    expect(metaContent('meta[property="og:description"]')).toBe(META.home.description);
    expect(metaContent('meta[property="og:type"]')).toBe('website');
    expect(metaContent('meta[name="twitter:card"]')).toBe('summary_large_image');
    expect(metaContent('meta[name="twitter:image"]')).toBe(`${SITE_URL}/og/home.png`);
    expect(metaContent('meta[name="robots"]')).toBeNull();
  });

  it('updates canonical and social metadata when navigating to an app page', () => {
    const app = apps[0]!;
    const { rerender } = renderHook(
      ({ meta }: { meta: RouteMeta }) => useDocumentMeta(meta),
      { initialProps: { meta: META.home as RouteMeta } },
    );

    rerender({ meta: META.app(app) });

    expect(document.title).toBe(`${app.nome} — Apps`);
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${SITE_URL}/${app.slug}`,
    );
    expect(metaContent('meta[property="og:url"]')).toBe(`${SITE_URL}/${app.slug}`);
    expect(metaContent('meta[property="og:image"]')).toBe(`${SITE_URL}/og/${app.slug}.png`);
    expect(metaContent('meta[property="og:image:alt"]')).toBe(`Capa de ${app.nome} no portal Apps`);
    expect(metaContent('meta[property="og:type"]')).toBe('website');
  });

  it('removes canonical and og:url on 404 while keeping noindex', () => {
    const { rerender } = renderHook(
      ({ meta }: { meta: RouteMeta }) => useDocumentMeta(meta),
      { initialProps: { meta: META.home as RouteMeta } },
    );

    rerender({ meta: META.naoEncontrada });

    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelector('meta[property="og:url"]')).toBeNull();
    expect(metaContent('meta[name="robots"]')).toBe('noindex');
    expect(metaContent('meta[property="og:image"]')).toBe(`${SITE_URL}/og/home.png`);
  });

  it('drops robots when leaving the 404 for a normal route', () => {
    const { rerender } = renderHook(
      ({ meta }: { meta: RouteMeta }) => useDocumentMeta(meta),
      { initialProps: { meta: META.naoEncontrada as RouteMeta } },
    );

    rerender({ meta: META.home });

    expect(metaContent('meta[name="robots"]')).toBeNull();
    expect(document.head.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `${SITE_URL}/`,
    );
  });
});
