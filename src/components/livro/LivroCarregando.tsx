import { GRADE_LIVRO, COLUNA_FOTOS } from "./medidas";

/** O lugar da página do livro enquanto o acervo carrega: as mesmas medidas, para nada pular. */
export function LivroCarregando() {
  return (
    <div aria-busy="true" className={GRADE_LIVRO}>
      <p className="sr-only">Abrindo o livro…</p>
      <div aria-hidden className={COLUNA_FOTOS}>
        <div className="aspect-[1400/2029] w-full rounded-m bg-superficie-2" />
      </div>
      <div aria-hidden className="w-full max-w-[36rem]">
        <div className="h-9 w-4/5 rounded-p bg-superficie-2 md:h-[42px]" />
        <div className="mt-3 h-6 w-2/5 rounded-p bg-superficie-2" />
        <div className="mt-6 h-9 w-32 rounded-p bg-superficie-2" />
        <div className="mt-6 h-12 w-full rounded-m bg-superficie-2 sm:w-52" />
        <div className="mt-8 h-24 rounded-m bg-superficie-2" />
      </div>
    </div>
  );
}
