"use client";

import { useId, useMemo, useState } from "react";
import { contarItens, tipoDaLista } from "@/data/categorias";
import type { InfoSaga, Livro } from "@/data/livros";
import { contagens, filtrar, FILTROS_VAZIOS, temFiltro, type Filtros } from "@/lib/filtrosAcervo";
import { Folha } from "./Folha";
import { PainelFiltros } from "./PainelFiltros";

type Props = {
  livros: Livro[];
  filtros: Filtros;
  sagas?: InfoSaga[];
  /** `porLayout`: a folha fechou sozinha porque a tela virou layout de computador. */
  onAplicar: (filtros: Filtros, porLayout?: boolean) => void;
  onFechar: () => void;
};

/**
 * Celular: a folha "Filtrar". As escolhas ficam num rascunho até "Ver N livros" (o número
 * acompanha cada toque); fechar sem esse botão descarta. A ordem da lista não muda aqui.
 * Se a tela passar para o layout de computador com a folha aberta, ela fecha sozinha
 * APLICANDO o rascunho: a coluna de filtros que aparece mostra as mesmas escolhas, e a
 * pessoa não perde o que marcou.
 */
export function FolhaFiltros({ livros, filtros, sagas = [], onAplicar, onFechar }: Props) {
  const [rascunho, setRascunho] = useState(filtros);
  const idNenhum = useId();

  const achados = useMemo(() => filtrar(livros, rascunho), [livros, rascunho]);
  const total = achados.length;
  const numeros = useMemo(() => contagens(livros, rascunho), [livros, rascunho]);

  return (
    <Folha
      titulo="Filtrar"
      rotuloFechar="Fechar sem aplicar"
      onFechar={onFechar}
      onComputador={() => onAplicar(rascunho, true)}
      acoes={
        <button
          type="button"
          onClick={() => setRascunho((r) => ({ ...FILTROS_VAZIOS, q: r.q, ordem: r.ordem }))}
          className="pressionavel inline-flex h-11 items-center rounded-m px-3 font-medium text-verde-acao hover:bg-superficie-2"
        >
          Limpar
        </button>
      }
      rodape={
        <>
          <button
            type="button"
            aria-disabled={total === 0 || undefined}
            aria-describedby={total === 0 ? idNenhum : undefined}
            onClick={() => {
              if (total > 0) onAplicar(rascunho);
            }}
            className={`inline-flex h-12 w-full items-center justify-center rounded-m px-5 font-semibold tabular-nums ${
              total === 0
                ? "cursor-not-allowed bg-superficie-2 text-texto-3"
                : "pressionavel bg-verde-acao text-superficie hover:bg-verde-acao-hover"
            }`}
          >
            Ver {contarItens(total, rascunho.tipo ?? tipoDaLista(achados))}
          </button>
          {total === 0 && (
            <p id={idNenhum} className="mt-2 text-center text-sm text-texto-2">
              {temFiltro({ ...rascunho, q: "" }) ? "Nenhum livro com essas escolhas." : "Nenhum livro com essa busca."}
            </p>
          )}
        </>
      }
    >
      <PainelFiltros livros={livros} filtros={rascunho} contagens={numeros} sagas={sagas} onMudar={setRascunho} />
    </Folha>
  );
}
