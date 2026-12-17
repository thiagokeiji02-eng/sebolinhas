import type { Livro } from "@/data/dashboard";
import { urlCapaGenerica } from "@/lib/acervo/adaptador";

export function CapaMini({ livro, tamanho = "p" }: { livro: Livro; tamanho?: "p" | "m" }) {
  const src = urlCapaGenerica({
    id: livro.id,
    titulo: livro.titulo,
    autor: livro.autor,
    categoria: livro.categoria,
  });

  return (
    <span
      className={`capa-mini capa-mini--${tamanho} ${!livro.foto ? "capa-mini--sem-foto" : ""}`}
      title={livro.foto ? livro.titulo : `${livro.titulo} · prévia genérica (sem foto real)`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG leve gerado localmente para cada título */}
      <img
        src={src}
        alt={`Prévia da capa de ${livro.titulo}, de ${livro.autor}`}
        className="capa-mini__img"
        loading="lazy"
      />
    </span>
  );
}
