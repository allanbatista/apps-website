import { Link, useLocation } from 'react-router';
import { apps } from '@/data/apps';
import { SITE } from '@/data/site';
import { appPath, canonicalizePathname, privacyPath, termsPath } from '@/lib/paths';
import { cn } from '@/lib/utils';

function footerLinkClass(active: boolean): string {
  return cn(
    'inline-flex min-h-11 items-center border-l-2 pl-2.5 text-sm transition-colors hover:text-text-hi hover:underline lg:text-[15px]',
    active
      ? 'border-[var(--accent)] font-semibold text-[var(--accent)]'
      : 'border-transparent text-text-mid',
  );
}

export function SiteFooter() {
  const location = useLocation();
  const current = canonicalizePathname(location.pathname);

  return (
    <footer className="border-t border-line bg-surface-1">
      <div className="container-page grid grid-cols-1 gap-10 py-12 md:grid-cols-3 lg:py-16">
        <div>
          <p className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex size-7 items-center justify-center rounded-[8px] border border-line-strong bg-surface-2 font-display text-sm font-extrabold text-text-hi"
            >
              A
            </span>
            <span className="font-display text-lg font-extrabold text-text-hi">
              {SITE.nome}
            </span>
          </p>
          <p className="mt-3 text-sm text-text-low lg:text-[15px]">{SITE.dominio}</p>
        </div>

        <nav aria-labelledby="footer-apps-title">
          <h2
            id="footer-apps-title"
            className="text-xs font-semibold tracking-[0.08em] text-text-low uppercase lg:text-[13px]"
          >
            Apps e políticas
          </h2>
          <div className="mt-4 flex flex-col gap-4">
            {apps.map((app) => {
              const appHref = appPath(app.slug);
              const privacyHref = privacyPath(app.slug);
              const termsHref = termsPath(app.slug);

              return (
                <div key={app.slug}>
                  <Link
                    to={appHref}
                    aria-current={current === appHref ? 'page' : undefined}
                    className={cn(footerLinkClass(current === appHref), 'text-text-hi')}
                  >
                    {app.nome}
                  </Link>
                  <ul className="flex list-none flex-col p-0">
                    <li>
                      <Link
                        to={privacyHref}
                        aria-label={`Política de Privacidade do ${app.nome}`}
                        aria-current={current === privacyHref ? 'page' : undefined}
                        className={footerLinkClass(current === privacyHref)}
                      >
                        Política de Privacidade
                      </Link>
                    </li>
                    <li>
                      <Link
                        to={termsHref}
                        aria-label={`Termos de Uso do ${app.nome}`}
                        aria-current={current === termsHref ? 'page' : undefined}
                        className={footerLinkClass(current === termsHref)}
                      >
                        Termos de Uso
                      </Link>
                    </li>
                  </ul>
                </div>
              );
            })}
          </div>
        </nav>

        <nav id="contato-footer" aria-labelledby="footer-contato-title">
          <h2
            id="footer-contato-title"
            className="text-xs font-semibold tracking-[0.08em] text-text-low uppercase lg:text-[13px]"
          >
            Contato
          </h2>
          <ul className="mt-4 flex list-none flex-col p-0">
            <li>
              <a
                href={`mailto:${SITE.emailContato}`}
                className={footerLinkClass(false)}
              >
                {SITE.emailContato}
              </a>
            </li>
            <li>
              <a
                href={SITE.urlPessoal}
                rel="noopener noreferrer"
                className={footerLinkClass(false)}
              >
                allanbatista.com.br
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="container-page pb-10">
        <p className="border-t border-line pt-6 text-sm text-text-low lg:text-[15px]">
          {SITE.nome} — {SITE.dominio}
        </p>
      </div>
    </footer>
  );
}
