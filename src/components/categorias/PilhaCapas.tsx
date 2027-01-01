import Image from "next/image";
import { imagemPronta } from "@/lib/fotos";
import "./categorias.css";

/**
 * Pilha de 3 capas em leque leve. Com menos de 3 itens no gênero ou na série, o lugar que
 * sobra fica com um livro liso em verde-suave, para a pilha nunca parecer quebrada. O leque abre no hover do
 * elemento pai que tiver a classe `cat-cartao` (categorias.css).
 */
export function PilhaCapas({ capas, tamanhos }: { capas: string[]; tamanhos: string }) {
  // Frente = primeira capa; no DOM ela vai por último para ficar por cima.
  const [frente, esquerda, direita] = [capas[0], capas[1], capas[2]];
  return (
    <div className="cat-bandeja" aria-hidden>
      {[esquerda, direita, frente].map((capa, i) =>
        capa ? (
          <div key={i} className="cat-capa bg-superficie-2">
            <Image
              src={capa}
              alt=""
              fill
              sizes={tamanhos}
              unoptimized={imagemPronta(capa)}
              draggable={false}
              className="object-cover select-none"
            />
          </div>
        ) : (
          <div key={i} className="cat-capa cat-capa-vazia" />
        ),
      )}
    </div>
  );
}
