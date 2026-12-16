import { useEffect } from 'react';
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
  }, [meta.title, meta.description, meta.robots]);
}
