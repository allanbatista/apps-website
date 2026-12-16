import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { META } from '@/lib/meta';

export function NotFoundPage() {
  useDocumentMeta(META.naoEncontrada);

  return (
    <div className="container-page py-24 lg:py-[140px]">
      <section className="mx-auto flex max-w-[560px] flex-col items-center gap-5 text-center">
        <p
          aria-hidden="true"
          className="font-display text-[96px] leading-none font-extrabold text-text-low lg:text-[160px]"
        >
          404
        </p>
        <h1 className="font-display text-[28px] leading-[1.15] font-extrabold text-text-hi lg:text-[44px]">
          Página não encontrada
        </h1>
        <p className="text-base leading-[1.6] text-text-mid lg:text-[17px]">
          O endereço que você abriu não existe neste portal.
        </p>
        <Button asChild className="mt-2 w-full sm:w-auto">
          <Link to="/">Ir para o início</Link>
        </Button>
        <p className="text-sm text-text-low lg:text-[15px]">
          Os apps e suas políticas estão listados no rodapé.
        </p>
      </section>
    </div>
  );
}
