import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { App } from '@/data/apps';
import type { PolicyDocument } from '@/data/policies';
import { SITE } from '@/data/site';
import { appPath, privacyPath, termsPath } from '@/lib/paths';

interface PolicyLayoutProps {
  app: App;
  doc: PolicyDocument;
  children: ReactNode;
}

export function PolicyLayout({ app, doc, children }: PolicyLayoutProps) {
  const versionLine = [
    doc.versao ? `Versão ${doc.versao}` : null,
    doc.data,
    doc.idioma,
  ]
    .filter(Boolean)
    .join(' · ');

  const isPrivacy = doc.id === 'politica-de-privacidade';
  const crossLink = isPrivacy
    ? {
        kicker: 'Termos de Uso',
        title: `Termos de Uso do ${app.nome}`,
        description: 'Leia os termos de uso do aplicativo.',
        to: termsPath(app.slug),
      }
    : {
        kicker: 'Política de Privacidade',
        title: `Política de Privacidade do ${app.nome}`,
        description: 'Leia a política de privacidade do aplicativo.',
        to: privacyPath(app.slug),
      };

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
              <BreadcrumbLink asChild>
                <Link to={appPath(app.slug)}>{app.nome}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{doc.titulo}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <header className="mt-8 flex flex-col gap-4">
          <h1 className="font-display text-[28px] leading-[1.15] font-extrabold text-text-hi lg:text-[40px]">
            {doc.titulo}
          </h1>
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="size-10 shrink-0 rounded-[12px] border border-line-strong bg-surface-2 bg-cover bg-center"
              style={{ backgroundImage: `url(${app.icone})` }}
            />
            <span className="font-display text-lg font-bold text-text-hi">{app.nome}</span>
          </div>
          <p className="text-xs font-semibold tracking-[0.08em] text-text-low uppercase lg:text-[13px]">
            {versionLine}
          </p>
        </header>

        <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
          <aside>
            <nav
              aria-label="Nesta página"
              className="hidden lg:sticky lg:top-[96px] lg:block"
            >
              <p className="text-xs font-semibold tracking-[0.08em] text-text-low uppercase lg:text-[13px]">
                Nesta página
              </p>
              <ol className="mt-3 flex list-none flex-col border-l border-line p-0">
                {doc.sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="-ml-px inline-flex min-h-11 items-center border-l-2 border-transparent pl-3 text-sm text-text-mid transition-colors hover:border-[var(--accent)] hover:text-text-hi hover:underline"
                    >
                      {section.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="lg:hidden">
              <Accordion type="single" collapsible>
                <AccordionItem
                  value="sumario"
                  className="rounded-[16px] border border-line-strong/60 bg-surface-1 px-4"
                >
                  <AccordionTrigger>Nesta página</AccordionTrigger>
                  <AccordionContent>
                    <ol className="flex list-none flex-col p-0">
                      {doc.sections.map((section) => (
                        <li key={section.id}>
                          <a
                            href={`#${section.id}`}
                            className="inline-flex min-h-11 items-center text-text-mid transition-colors hover:text-text-hi hover:underline"
                          >
                            {section.heading}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </aside>

          <div className="min-w-0 max-w-[68ch]">
            {children}
            <Separator className="my-10" />
            <Card className="card-interactive gap-0 rounded-[24px] border-line bg-surface-1 p-0">
              <Link to={crossLink.to} className="flex min-h-11 flex-col gap-1.5 p-6">
                <span className="text-xs font-semibold tracking-[0.08em] text-text-low uppercase lg:text-[13px]">
                  {crossLink.kicker}
                </span>
                <span className="font-display text-xl font-bold text-text-hi">
                  {crossLink.title}
                </span>
                <span className="text-[15px] leading-[1.6] text-text-mid">
                  {crossLink.description}
                </span>
                <span className="mt-2 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--accent)]">
                  Ler agora
                  <ArrowRight aria-hidden="true" className="size-4" />
                </span>
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
