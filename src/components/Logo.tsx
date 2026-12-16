/*
  PROVISÓRIO. O guia de marca manda usar os arquivos oficiais da pasta "sebolinhas-logo",
  que ainda não está neste projeto. Este logo foi montado à mão: a palavra em Fraunces
  com o símbolo (três folhas de cebolinha nascendo de um livro aberto) no lugar do "i".
  Quando os arquivos oficiais chegarem, troque só este componente (e public/marca/).
*/

/** cor: sobre fundo claro · negativo: sobre a tinta · branco: sobre a faixa verde. */
type Versao = "cor" | "negativo" | "branco";

const CORES: Record<Versao, { texto: string; folhas: string }> = {
  cor: { texto: "var(--color-tinta)", folhas: "var(--color-verde-cebolinha)" },
  negativo: { texto: "var(--color-gelo)", folhas: "var(--color-broto)" },
  branco: { texto: "var(--color-gelo)", folhas: "var(--color-gelo)" },
};

/**
 * O símbolo, desenhado numa caixa em que 100 unidades = 1em do texto e a linha de
 * base fica em y = 100. Mesmo desenho de public/marca/simbolo.svg.
 */
function Desenho({ folhas, livro }: { folhas: string; livro: string }) {
  return (
    <>
      <g fill="none" stroke={folhas} strokeWidth={8} strokeLinecap="round">
        <path d="M25 4 V92" />
        <path d="M22.5 90 C20 66 14 42 7 18" />
        <path d="M27.5 90 C30 66 36 42 43 18" />
      </g>
      <path
        d="M1 88.5 Q13 87 25 95 Q37 87 49 88.5 Q50.5 88.7 50.5 90.2 V98 Q50.5 99.4 49 99.4 Q37 99 25 106 Q13 99 1 99.4 Q-0.5 99.4 -0.5 98 V90.2 Q-0.5 88.7 1 88.5 Z"
        fill={livro}
      />
    </>
  );
}

/** Só o símbolo, para usos soltos (rodapé, estado vazio). Decorativo por padrão. */
export function Simbolo({
  versao = "cor",
  className = "",
  titulo,
}: {
  versao?: Versao;
  className?: string;
  titulo?: string;
}) {
  const c = CORES[versao];
  return (
    <svg
      viewBox="-4 -4 58 114"
      className={className}
      role={titulo ? "img" : undefined}
      aria-hidden={titulo ? undefined : true}
      aria-label={titulo}
    >
      <Desenho folhas={c.folhas} livro={c.texto} />
    </svg>
  );
}

/**
 * Logo horizontal "sebolinhas". O tamanho vem do font-size (className="text-[32px]").
 * Altura total ≈ 1,15 × font-size.
 */
export function Logo({ versao = "cor", className = "" }: { versao?: Versao; className?: string }) {
  const c = CORES[versao];
  return (
    <span
      className={`inline-block leading-none whitespace-nowrap ${className}`}
      style={{
        fontFamily: "var(--font-titulo)",
        fontWeight: 700,
        fontVariationSettings: '"SOFT" 100, "WONK" 0',
        letterSpacing: "-0.01em",
        color: c.texto,
      }}
    >
      <span aria-hidden>
        sebol
        <svg
          viewBox="-4 -6 58 113"
          style={{ display: "inline-block", width: "0.58em", height: "1.13em", verticalAlign: "-0.07em" }}
        >
          <Desenho folhas={c.folhas} livro={c.texto} />
        </svg>
        nhas
      </span>
      <span className="sr-only">sebolinhas</span>
    </span>
  );
}
