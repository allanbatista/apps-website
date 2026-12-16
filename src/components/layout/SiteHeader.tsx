import { Link, useLocation } from 'react-router';
import { SITE } from '@/data/site';
import { findApp } from '@/lib/catalog';
import { normalizeSlug } from '@/lib/paths';

const NAV_ITEMS = [
  { label: 'Jogos', to: '/#jogos' },
  { label: 'Utilitários', to: '/#utilitarios' },
  { label: 'Contato', to: '/#contato-footer' },
] as const;

export function SiteHeader() {
  const location = useLocation();
  const firstSegment = normalizeSlug(location.pathname.split('/')[1]);
  const app = findApp(firstSegment);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-[rgba(11,15,20,0.86)] backdrop-blur-[12px]">
      <div
        className="container-page flex h-16 items-center justify-between gap-2 lg:h-[72px] lg:gap-4"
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

        <nav aria-label="Navegação principal">
          <ul className="flex list-none items-center gap-0.5 p-0 sm:gap-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="inline-flex min-h-11 items-center rounded-full px-2 text-[13px] font-semibold text-text-mid transition-colors hover:bg-surface-2 hover:text-text-hi sm:px-3 sm:text-sm lg:px-3.5 lg:text-[15px]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
