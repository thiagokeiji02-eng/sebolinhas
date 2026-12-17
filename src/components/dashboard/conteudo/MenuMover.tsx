"use client";

import { useCallback, useId, useRef, useState } from "react";
import { Check, Ellipsis, Maximize2, PanelRightOpen, Trash2 } from "lucide-react";
import { diaDe, horaDe, type Etapa, type Postagem } from "@/data/conteudo";
import { Flutuante } from "./Flutuante";
import { ICONE_ETAPA } from "./Marcas";
import { acoes } from "./loja";

/**
 * "Mover para…": muda etapa e data sem arrastar (teclado e leitor de tela).
 * Também abre a postagem e exclui (com confirmação).
 */
export function MenuMover({
  postagem,
  etapas,
  aoAbrir,
  aoExpandir,
  aoExcluir,
  pequeno = true,
}: {
  postagem: Postagem;
  etapas: Etapa[];
  aoAbrir?: () => void;
  aoExpandir?: () => void;
  aoExcluir?: () => void;
  pequeno?: boolean;
}) {
  const [aberto, setAberto] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  const idData = useId();
  const fechar = useCallback(() => {
    setAberto(false);
    setConfirmar(false);
  }, []);
  const titulo = postagem.titulo || "Postagem sem título";

  return (
    <>
      <button
        ref={botao}
        type="button"
        className={`botao-icone ${pequeno ? "botao-icone--p" : ""} ct-mais`}
        aria-label={`Mover ou abrir: ${titulo}`}
        title="Mover para…"
        aria-haspopup="dialog"
        aria-expanded={aberto}
        onClick={(e) => {
          e.stopPropagation();
          setAberto((a) => !a);
        }}
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <Ellipsis size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>
      <Flutuante aberto={aberto} aoFechar={fechar} ancora={botao} rotulo={`Ações de ${titulo}`} largura={248} papel="dialog" alinhar="fim">
        <div className="ct-menu" onClick={(e) => e.stopPropagation()}>
          {aoAbrir && (
            <button type="button" role="menuitem" className="ct-menu__item" onClick={() => (fechar(), aoAbrir())}>
              <PanelRightOpen size={16} strokeWidth={1.75} aria-hidden="true" />
              Abrir ao lado
            </button>
          )}
          {aoExpandir && (
            <button type="button" role="menuitem" className="ct-menu__item" onClick={() => (fechar(), aoExpandir())}>
              <Maximize2 size={16} strokeWidth={1.75} aria-hidden="true" />
              Abrir como página
            </button>
          )}
          <p className="ct-menu__grupo" id={`${idData}-etapa`}>
            Mover para a etapa
          </p>
          <div role="group" aria-labelledby={`${idData}-etapa`}>
            {etapas.map((e) => {
              const Icone = ICONE_ETAPA[e.id];
              const atual = e.id === postagem.etapa;
              return (
                <button
                  key={e.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={atual}
                  className="ct-menu__item"
                  onClick={() => {
                    acoes.moverEtapa(postagem.id, e.id);
                    fechar();
                    botao.current?.focus();
                  }}
                >
                  <Icone size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span className="ct-menu__texto">{e.nome}</span>
                  {atual && <Check size={16} strokeWidth={2} aria-hidden="true" className="ct-menu__marca" />}
                </button>
              );
            })}
          </div>
          <label className="ct-menu__grupo" htmlFor={idData}>
            Mover para o dia
          </label>
          <div className="ct-menu__data">
            <input
              id={idData}
              type="date"
              className="ct-entrada"
              value={diaDe(postagem.publicacao)}
              onChange={(e) => e.target.value && acoes.moverData(postagem.id, e.target.value)}
            />
            <input
              type="time"
              aria-label="Horário da publicação"
              className="ct-entrada"
              value={horaDe(postagem.publicacao)}
              onChange={(e) =>
                e.target.value && acoes.atualizar(postagem.id, { publicacao: `${diaDe(postagem.publicacao)}T${e.target.value}` })
              }
            />
          </div>
          {aoExcluir && (
            <>
              <div className="ct-menu__divisor" role="separator" />
              <button
                type="button"
                role="menuitem"
                className={`ct-menu__item ct-menu__item--perigo`}
                onClick={(e) => {
                  if (!confirmar) {
                    setConfirmar(true);
                    e.currentTarget.scrollIntoView({ block: "nearest" });
                    return;
                  }
                  fechar();
                  aoExcluir();
                }}
              >
                <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                {confirmar ? "Clique de novo para excluir" : "Excluir postagem"}
              </button>
            </>
          )}
        </div>
      </Flutuante>
    </>
  );
}
