import type { App } from '@/data/apps';
import { cn } from '@/lib/utils';

interface AppTileProps {
  app: App;
  className?: string;
}

export function AppTile({ app, className }: AppTileProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-[24px] border border-line bg-surface-2 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.85)]',
        className,
      )}
    >
      <img
        src={app.icone}
        alt={app.altImagem}
        width={512}
        height={512}
        decoding="async"
        className="h-full w-full object-cover"
      />
    </div>
  );
}
