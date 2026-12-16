import { Link, useLocation } from 'react-router';
import { SITE } from '@/data/site';
import { findApp } from '@/lib/catalog';
import { normalizeSlug } from '@/lib/paths';

export function SiteHeader() {
  const location = useLocation();
  const firstSegment = normalizeSlug(location.pathname.split('/')[1]);
  const app = findApp(firstSegment);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-[rgba(11,15,20,0.86)] backdrop-blur-[12px]">
      <div
        className="container-page flex h-16 items-center lg:h-[72px]"
        data-destaque={app?.destaque}
      >
        <Link
          to="/"
          className="group inline-flex min-h-11 items-center gap-2.5 rounded-md"
        >
          <span
            aria-hidden="true"
            className="flex size-7 items-center justify-center rounded-[8px] border border-line-strong bg-surface-2 font-display text-sm font-extrabold text-text-hi transition-colors group-hover:border-[var(--accent)]"
          >
            A
          </span>
          <span className="font-display text-lg font-extrabold tracking-[-0.01em] text-text-hi">
            {SITE.nome}
          </span>
        </Link>
      </div>
    </header>
  );
}
