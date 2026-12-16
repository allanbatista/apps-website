import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { SkipLink } from './SkipLink';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      let targetId: string;
      try {
        targetId = decodeURIComponent(hash.slice(1));
      } catch {
        targetId = '';
      }
      const target = targetId ? document.getElementById(targetId) : null;
      if (target) {
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        return;
      }
    }
    if (window.scrollY !== 0) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

export function SiteLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <SkipLink />
      <ScrollManager />
      <SiteHeader />
      <main id="conteudo" tabIndex={-1} className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
