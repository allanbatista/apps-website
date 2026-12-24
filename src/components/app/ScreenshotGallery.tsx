import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { App } from '@/data/apps';
import { cn } from '@/lib/utils';

interface ScreenshotGalleryProps {
  app: App;
}

export function ScreenshotGallery({ app }: ScreenshotGalleryProps) {
  const scrollerRef = useRef<HTMLUListElement>(null);
  const [scrollState, setScrollState] = useState({
    hasOverflow: false,
    canScrollPrev: false,
    canScrollNext: false,
  });

  const updateScrollState = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) {
      return;
    }
    const { scrollLeft, clientWidth, scrollWidth } = scroller;
    const maxScroll = scrollWidth - clientWidth;
    setScrollState({
      hasOverflow: maxScroll > 4,
      canScrollPrev: scrollLeft > 4,
      canScrollNext: maxScroll - scrollLeft > 4,
    });
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [app.capturas, updateScrollState]);

  const scrollByPage = (direction: 1 | -1) => {
    const scroller = scrollerRef.current;
    if (!scroller) {
      return;
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    scroller.scrollBy({
      left: direction * Math.max(240, scroller.clientWidth * 0.8),
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  const { hasOverflow, canScrollPrev, canScrollNext } = scrollState;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="capturas"
            className="font-display text-2xl leading-[1.2] font-bold tracking-[-0.01em] text-text-hi lg:text-[32px]"
          >
            Capturas de tela
          </h2>
          {app.screenshotContext ? (
            <p className="mt-2 text-sm text-text-low lg:text-[15px]">{app.screenshotContext}</p>
          ) : null}
          {hasOverflow ? (
            <p className="mt-2 text-sm text-text-low lg:text-[15px]">
              Deslize com o dedo ou use as setas.
            </p>
          ) : null}
        </div>
        {hasOverflow ? (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Captura anterior"
              aria-controls="galeria-capturas"
              disabled={!canScrollPrev}
              onClick={() => scrollByPage(-1)}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Próxima captura"
              aria-controls="galeria-capturas"
              disabled={!canScrollNext}
              onClick={() => scrollByPage(1)}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        ) : null}
      </div>

      <ul
        ref={scrollerRef}
        id="galeria-capturas"
        aria-labelledby="capturas"
        tabIndex={0}
        onScroll={updateScrollState}
        className="snap-gallery mt-6 flex list-none gap-4 overflow-x-auto p-0 pb-4 lg:gap-6"
      >
        {app.capturas.map((captura) => {
          const portrait = captura.height > captura.width;
          return (
            <li key={captura.src} className="shrink-0 snap-start">
              <img
                src={captura.src}
                alt={captura.alt}
                width={captura.width}
                height={captura.height}
                decoding="async"
                onLoad={updateScrollState}
                className={cn(
                  'w-auto rounded-[24px] border border-line bg-surface-1 object-contain shadow-[0_24px_60px_-28px_rgba(0,0,0,0.85)]',
                  portrait
                    ? 'h-[320px] sm:h-[420px] lg:h-[500px]'
                    : 'h-[200px] sm:h-[300px] lg:h-[380px]',
                )}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
