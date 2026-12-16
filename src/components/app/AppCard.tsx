import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/badge';
import type { App } from '@/data/apps';
import { appPath } from '@/lib/paths';
import { AppTile } from './AppTile';

interface AppCardProps {
  app: App;
}

export function AppCard({ app }: AppCardProps) {
  const titleId = `app-card-${app.slug}-title`;
  const badgesId = `app-card-${app.slug}-badges`;
  const summaryId = `app-card-${app.slug}-summary`;
  const ctaId = `app-card-${app.slug}-cta`;

  return (
    <Link
      to={appPath(app.slug)}
      data-destaque={app.destaque}
      aria-labelledby={`${titleId} ${badgesId} ${summaryId} ${ctaId}`}
      aria-describedby={summaryId}
      className="card-surface card-interactive group flex h-full min-h-11 flex-col overflow-hidden rounded-[24px] border border-line bg-surface-1"
    >
      <div className="accent-tint relative flex h-[180px] items-center justify-center overflow-hidden lg:h-[240px]">
        <div aria-hidden="true" className="accent-glow absolute inset-0" />
        <AppTile app={app} className="relative size-[160px] lg:size-[200px]" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5 lg:p-6">
        <h3
          id={titleId}
          className="font-display text-[22px] leading-[1.2] font-extrabold tracking-[-0.01em] text-text-hi lg:text-[28px]"
        >
          {app.nome}
        </h3>{' '}
        <div id={badgesId} className="flex flex-wrap items-center gap-2">
          <Badge>{app.segmento}</Badge>
          <Badge variant="secondary">{app.plataforma}</Badge>
          {app.faixaEtaria ? <Badge variant="secondary">{app.faixaEtaria}</Badge> : null}
        </div>{' '}
        <p
          id={summaryId}
          className="line-clamp-3 text-base leading-[1.6] text-text-mid"
        >
          {app.resumo}
        </p>{' '}
        <span
          id={ctaId}
          className="mt-auto inline-flex items-center gap-1.5 pt-2 text-[15px] font-semibold text-[var(--accent)] group-hover:underline"
        >
          Ver app
          <ArrowRight aria-hidden="true" className="size-4" />
        </span>
      </div>
    </Link>
  );
}
