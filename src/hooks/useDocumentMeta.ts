import { useEffect } from 'react';
import { SITE } from '@/data/site';
import { absoluteUrl } from '@/lib/links';
import type { RouteMeta } from '@/lib/meta';

function ensureMeta(name: string): HTMLMetaElement {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('name', name);
    document.head.appendChild(element);
  }
  return element;
}

function ensureProperty(property: string): HTMLMetaElement {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('property', property);
    document.head.appendChild(element);
  }
  return element;
}

function setOptionalLink(rel: string, href: string | undefined): void {
  const existing = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!href) {
    existing?.remove();
    return;
  }
  const link = existing ?? document.createElement('link');
  link.setAttribute('rel', rel);
  link.setAttribute('href', href);
  if (!existing) {
    document.head.appendChild(link);
  }
}

export function useDocumentMeta(meta: RouteMeta): void {
  useEffect(() => {
    document.title = meta.title;

    const description = ensureMeta('description');
    description.setAttribute('content', meta.description);

    const existingRobots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (meta.robots) {
      const robots = existingRobots ?? ensureMeta('robots');
      robots.setAttribute('content', meta.robots);
    } else if (existingRobots) {
      existingRobots.remove();
    }

    const imageUrl = absoluteUrl(meta.image);
    const pageUrl = meta.path ? absoluteUrl(meta.path) : undefined;
    setOptionalLink('canonical', pageUrl);

    ensureProperty('og:site_name').setAttribute('content', SITE.nome);
    ensureProperty('og:locale').setAttribute('content', 'pt_BR');
    ensureProperty('og:type').setAttribute('content', meta.type);
    ensureProperty('og:title').setAttribute('content', meta.title);
    ensureProperty('og:description').setAttribute('content', meta.description);
    ensureProperty('og:image').setAttribute('content', imageUrl);
    ensureProperty('og:image:alt').setAttribute('content', meta.imageAlt);
    ensureProperty('og:image:width').setAttribute('content', '1200');
    ensureProperty('og:image:height').setAttribute('content', '630');
    if (pageUrl) {
      ensureProperty('og:url').setAttribute('content', pageUrl);
    } else {
      document.head.querySelector('meta[property="og:url"]')?.remove();
    }

    ensureMeta('twitter:card').setAttribute('content', 'summary_large_image');
    ensureMeta('twitter:title').setAttribute('content', meta.title);
    ensureMeta('twitter:description').setAttribute('content', meta.description);
    ensureMeta('twitter:image').setAttribute('content', imageUrl);
  }, [meta.title, meta.description, meta.robots, meta.path, meta.image, meta.imageAlt, meta.type]);
}
