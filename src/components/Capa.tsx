import Image from "next/image";
import type { Livro } from "@/data/livros";
import { imagemPronta, recorteDaCapa } from "@/lib/fotos";

/**
 * A capa do livro, do tamanho do espaço que `className` der. Com `solta`, o livro fotografado aparece
 * recortado, em pé na base e sem o fundo da foto (estante); sem foto, vale a capa comum.
 */
export function Capa({
  livro,
  className = "",
  solta = false,
  imediata = false,
  tamanhos = "420px",
}: {
  livro: Livro;
  className?: string;
  solta?: boolean;
  /** Aparece sem rolar: carrega junto com a página. */
  imediata?: boolean;
  /** Atributo sizes da imagem. */
  tamanhos?: string;
}) {
  const recorte = solta ? recorteDaCapa(livro) : null;
  const src = recorte ?? livro.capa;
  return (
    <span className={`relative block ${recorte ? "" : "overflow-hidden rounded-p bg-superficie-2 shadow-1"} ${className}`}>
      <Image
        src={src}
        alt=""
        fill
        sizes={tamanhos}
        unoptimized={imagemPronta(src)}
        loading={imediata ? "eager" : undefined}
        draggable={false}
        className={`select-none ${
          recorte
            ? "object-contain object-bottom drop-shadow-[0_2px_3px_color-mix(in_srgb,var(--color-tinta)_28%,transparent)]"
            : "object-cover"
        }`}
      />
    </span>
  );
}
