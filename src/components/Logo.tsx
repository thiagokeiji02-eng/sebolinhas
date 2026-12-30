/*
  Logo e símbolo oficiais do Seboreando (docs/marca-seboreando/README.md).
  Carregados como arquivos SVG de public/marca/ (sem colar ~60 KB no componente).
  - Menor que ~160 px de largura: use pequeno={true} (traço reforçado).
  - Símbolo até ~64 px: use pequeno={true} (usa /marca/favicon.svg).
*/

/** cor: sobre fundo claro · negativo/branco: sobre vinho · mostarda: sobre mostarda. */
type Versao = "cor" | "negativo" | "branco" | "mostarda";

function arquivoLogo(versao: Versao, pequeno: boolean): string {
  if (versao === "mostarda") return "/marca/seboreando-sobre-mostarda.svg";
  const escuro = versao === "negativo" || versao === "branco";
  if (pequeno) {
    return escuro
      ? "/marca/seboreando-pequeno-fundo-escuro.svg"
      : "/marca/seboreando-pequeno-fundo-claro.svg";
  }
  return escuro ? "/marca/seboreando-fundo-escuro.svg" : "/marca/seboreando-fundo-claro.svg";
}

function arquivoSimbolo(versao: Versao, pequeno: boolean): string {
  if (pequeno) return "/marca/favicon.svg";
  if (versao === "mostarda") return "/marca/simbolo-sobre-mostarda.svg";
  return versao === "negativo" || versao === "branco"
    ? "/marca/simbolo-fundo-escuro.svg"
    : "/marca/simbolo-fundo-claro.svg";
}

/** Só o símbolo oficial. Até ~64 px usa o favicon de traço reforçado. */
export function Simbolo({
  versao = "cor",
  pequeno = true,
  className = "",
  titulo,
}: {
  versao?: Versao;
  pequeno?: boolean;
  className?: string;
  titulo?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={arquivoSimbolo(versao, pequeno)}
      alt={titulo ?? ""}
      aria-hidden={titulo ? undefined : true}
      className={`block aspect-square w-auto shrink-0 ${className}`}
    />
  );
}

/**
 * Logo horizontal oficial "seboreando" (viewBox -6 -76 301 94, proporção ~3,2:1).
 * A altura vem do className (ex.: className="h-9 md:h-11"). Largura < 160 px => pequeno.
 */
export function Logo({
  versao = "cor",
  pequeno = false,
  className = "",
}: {
  versao?: Versao;
  pequeno?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex shrink-0 items-center leading-none ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={arquivoLogo(versao, pequeno)}
        alt=""
        aria-hidden="true"
        className="block h-full w-auto min-w-0 object-contain object-left"
      />
      <span className="sr-only">Seboreando</span>
    </span>
  );
}
