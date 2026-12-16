export function appPath(slug: string): string {
  return `/${slug}`;
}

export function privacyPath(slug: string): string {
  return `/${slug}/politica-de-privacidade`;
}

export function termsPath(slug: string): string {
  return `/${slug}/termos-de-uso`;
}

export function normalizeSlug(slug: string | undefined | null): string {
  return (slug ?? '').trim().toLowerCase();
}

export function canonicalizePathname(path: string): string {
  const match = /^([^?#]*)(.*)$/.exec(path);
  const rawPathname = match?.[1] ?? '';
  const suffix = match?.[2] ?? '';

  let pathname = rawPathname.toLowerCase().replace(/\/{2,}/g, '/');
  if (!pathname.startsWith('/')) {
    pathname = `/${pathname}`;
  }
  if (pathname.length > 1 && pathname.endsWith('/')) {
    pathname = pathname.replace(/\/+$/, '');
  }
  if (pathname === '') {
    pathname = '/';
  }

  return `${pathname}${suffix}`;
}
