/*
  Medidas da página do livro, iguais no esqueleto e na página pronta. No celular, a foto vem primeiro; a partir
  de 768 px, fotos à esquerda e dados à direita. No computador, a foto encolhe em tela baixa para a legenda e as
  miniaturas caberem sem rolar (300 px é o que elas, o cabeçalho e os respiros ocupam).
*/
export const GRADE_LIVRO =
  "mt-1 grid items-start gap-6 md:mt-4 md:grid-cols-[minmax(0,320px)_minmax(0,1fr)] md:gap-10 lg:grid-cols-[clamp(280px,calc((100svh-300px)*0.69),440px)_minmax(0,1fr)] lg:gap-16 xl:gap-20";

export const COLUNA_FOTOS = "mx-auto w-full max-w-[264px] md:mx-0 md:max-w-none";
