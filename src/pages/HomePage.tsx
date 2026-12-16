import { AppCard } from '@/components/app/AppCard';
import { SectionHeading } from '@/components/app/SectionHeading';
import { apps } from '@/data/apps';
import { SITE } from '@/data/site';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { META } from '@/lib/meta';

export function HomePage() {
  useDocumentMeta(META.home);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div aria-hidden="true" className="hero-grid absolute inset-0" />
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 h-[420px] w-[720px] max-w-full -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.06),transparent_65%)]"
        />
        <div className="container-page hero-enter relative pt-12 pb-12 lg:pt-24 lg:pb-20">
          <p className="text-xs font-semibold tracking-[0.08em] text-text-low uppercase lg:text-[13px]">
            {SITE.dominio}
          </p>
          <h1 className="mt-3 font-display text-[44px] leading-[1.05] font-extrabold tracking-[-0.03em] text-text-hi lg:text-[72px]">
            {SITE.nome}
          </h1>
          <p className="mt-5 max-w-[62ch] text-lg leading-[1.5] text-text-mid lg:text-xl">
            Apps feitos por Allan Batista. Escolha um app para conhecer e ler as políticas.
          </p>
        </div>
      </section>

      <section aria-labelledby="todos-os-apps" className="container-page py-12 lg:py-16">
        <SectionHeading id="todos-os-apps">Todos os apps</SectionHeading>
        <ul className="mt-8 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:gap-8">
          {apps.map((app) => (
            <li key={app.slug}>
              <AppCard app={app} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
