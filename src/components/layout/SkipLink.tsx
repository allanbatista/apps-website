export function SkipLink() {
  return (
    <a
      href="#conteudo"
      onClick={(event) => {
        event.preventDefault();
        document.getElementById('conteudo')?.focus();
      }}
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-[12px] focus:bg-text-hi focus:px-4 focus:text-[15px] focus:font-semibold focus:text-bg"
    >
      Pular para o conteúdo
    </a>
  );
}
