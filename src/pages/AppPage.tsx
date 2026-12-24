import { ExternalLink } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { AppTile } from '@/components/app/AppTile';
import { ScreenshotGallery } from '@/components/app/ScreenshotGallery';
import { SectionHeading } from '@/components/app/SectionHeading';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { SITE } from '@/data/site';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { findApp } from '@/lib/catalog';
import { playTestUrl } from '@/lib/links';
import { META } from '@/lib/meta';
import { normalizeSlug, privacyPath, termsPath } from '@/lib/paths';
import { cn } from '@/lib/utils';
import { NotFoundPage } from './NotFoundPage';

export function AppPage() {
  const params = useParams<{ slug: string }>();
  const app = findApp(normalizeSlug(params.slug));
  useDocumentMeta(app ? META.app(app) : META.naoEncontrada);

  if (!app) {
    return <NotFoundPage />;
  }

  const status = app.inDevelopment ? 'Em desenvolvimento' : 'Em fase de teste na Google Play';

  return (
    <div data-destaque={app.destaque} className="border-t-2 border-t-[var(--accent)]">
      <div className="container-page py-8 lg:py-12">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/">{SITE.nome}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{app.nome}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <section
          className={cn(
            'mt-8 grid items-center gap-8 lg:mt-10 lg:gap-12',
            app.concept
              ? 'md:grid-cols-2'
              : 'md:grid-cols-[280px_minmax(0,1fr)] lg:grid-cols-[360px_minmax(0,1fr)]',
          )}
        >
          {app.concept ? (
            <img
              {...app.concept.cover}
              className="w-full rounded-[24px] border border-line lg:rounded-[32px]"
              fetchPriority="high"
            />
          ) : (
            <div className="accent-tint relative flex h-[240px] items-center justify-center overflow-hidden rounded-[32px] md:h-[280px] lg:h-[360px]">
              <div aria-hidden="true" className="accent-glow absolute inset-0" />
              <AppTile app={app} className="relative size-[200px] lg:size-[240px]" />
            </div>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{app.segmento}</Badge>
              <Badge variant="secondary">{app.plataforma}</Badge>
              {app.faixaEtaria ? (
                <Badge variant="secondary">{app.faixaEtaria}</Badge>
              ) : null}
            </div>
            <h1 className="mt-4 font-display text-[36px] leading-[1.1] font-extrabold tracking-[-0.02em] text-text-hi lg:text-[56px]">
              {app.nome}
            </h1>
            <p className="mt-4 text-lg leading-[1.5] text-text-mid lg:text-xl">
              {app.resumo}
            </p>
            <p className="mt-4 max-w-[68ch] text-base leading-[1.6] text-text-mid lg:text-[17px]">
              {app.descricao}
            </p>
            <p className="mt-4 text-sm text-text-low lg:text-[15px]">
              Versão {app.versao} · {status}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {app.inDevelopment ? null : (
                <Button asChild className="w-full sm:w-auto">
                  <a href={playTestUrl(app)} target="_blank" rel="noopener noreferrer">
                    Participar do teste
                    <ExternalLink aria-hidden="true" className="size-4" />
                  </a>
                </Button>
              )}
              <Button asChild variant="outline" className="w-full sm:w-auto">
                <Link to={privacyPath(app.slug)}>Ler a Política de Privacidade</Link>
              </Button>
              <Button asChild variant="outline" className="w-full sm:w-auto">
                <Link to={termsPath(app.slug)}>Ler os Termos de Uso</Link>
              </Button>
            </div>
            {app.inDevelopment ? null : (
              <p className="mt-3 text-sm text-text-low">
                O teste é distribuído pela Google Play para contas da lista de testadores.
              </p>
            )}
            {app.repositorio ? (
              <p className="mt-4">
                <a
                  href={app.repositorio}
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center font-semibold text-[var(--accent)] underline underline-offset-4"
                >
                  Repositório no GitHub
                </a>
              </p>
            ) : null}
          </div>
        </section>

        {app.capturas.length > 0 ? (
          <>
            <Separator className="mt-12 lg:mt-16" />
            <section aria-labelledby="capturas" className="mt-12 lg:mt-16">
              <ScreenshotGallery app={app} />
            </section>
          </>
        ) : null}

        {app.concept ? (
          <>
            <Separator className="mt-12 lg:mt-16" />
            <section aria-labelledby="conceito" className="mt-12 lg:mt-16">
              <SectionHeading id="conceito">Conceito das telas</SectionHeading>
              <p className="mt-2 text-sm text-text-low lg:text-[15px]">
                Ilustração da escolha do personagem, da corrida, da pausa e do resultado.
              </p>
              <img
                {...app.concept.screens}
                className="mt-6 w-full rounded-[16px] border border-line lg:rounded-[24px]"
                loading="lazy"
                decoding="async"
              />
            </section>
          </>
        ) : null}

        <Separator className="mt-12 lg:mt-16" />

        <section aria-labelledby="recursos" className="mt-12 lg:mt-16">
          <SectionHeading id="recursos">Recursos</SectionHeading>
          <ul className="mt-6 grid list-none grid-cols-1 gap-x-8 gap-y-4 p-0 md:grid-cols-2">
            {app.recursos.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-base leading-[1.6] text-text-mid lg:text-[17px]"
              >
                <span
                  aria-hidden="true"
                  className="mt-2.5 size-2 shrink-0 rounded-full bg-[var(--accent)]"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <Separator className="mt-12 lg:mt-16" />

        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center font-semibold text-text-hi transition-colors hover:text-[var(--accent)]"
          >
            ← Voltar para todos os apps
          </Link>
        </div>
      </div>
    </div>
  );
}
