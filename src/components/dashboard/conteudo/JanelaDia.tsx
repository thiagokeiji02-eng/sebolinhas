"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, CheckSquare, Clock, Plus, Trash2, X } from "lucide-react";
import { REDES, diaDe, estaAtrasada, horaDe, type Etapa, type Postagem } from "@/data/conteudo";
import { useAcervo } from "@/lib/acervo/loja";
import { diaLongo, diaSemana } from "./datas";
import { raizPainel } from "./Flutuante";
import type { EventoGoogle } from "./google";
import { ChipAtraso, ChipStatus, ICONE_ETAPA, PontosRedes } from "./Marcas";

export function JanelaDia({
  dia,
  hoje,
  postagens,
  prazos,
  eventos,
  etapas,
  aoFechar,
  aoAbrirPostagem,
  aoCriar,
  aoExcluir,
}: {
  dia: string | null;
  hoje: string;
  postagens: Postagem[];
  prazos: Postagem[];
  eventos: EventoGoogle[];
  etapas: Etapa[];
  aoFechar: () => void;
  aoAbrirPostagem: (id: string) => void;
  aoCriar: (dia: string) => void;
  aoExcluir: (id: string) => void;
}) {
  const ids = useId();
  const [raiz, setRaiz] = useState<HTMLElement | null>(null);
  const ancoraRef = useRef<HTMLSpanElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const fecharBtnRef = useRef<HTMLButtonElement>(null);
  const voltarFocoRef = useRef<HTMLElement | null>(null);
  const [confirmandoId, setConfirmandoId] = useState<string | null>(null);
  const { livroPainelPorId } = useAcervo();

  useEffect(() => {
    setRaiz(raizPainel(ancoraRef.current));
  }, []);

  useEffect(() => {
    if (!dia) return;
    voltarFocoRef.current = document.activeElement as HTMLElement | null;

    const frame = requestAnimationFrame(() => fecharBtnRef.current?.focus());
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        aoFechar();
        return;
      }
      if (e.key !== "Tab" || !modalRef.current) return;
      const focaveis = Array.from(
        modalRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!focaveis.length) return;
      const primeiro = focaveis[0];
      const ultimo = focaveis[focaveis.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
      }
    };
    window.addEventListener("keydown", aoTeclar);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", aoTeclar);
      const voltar = voltarFocoRef.current;
      if (voltar && document.contains(voltar)) voltar.focus({ preventScroll: true });
    };
  }, [dia, aoFechar]);

  if (!dia || !raiz) {
    return <span ref={ancoraRef} hidden />;
  }

  const totalItens = postagens.length + prazos.length + eventos.length;
  const ehHoje = dia === hoje;

  return (
    <>
      <span ref={ancoraRef} hidden />
      {createPortal(
        <div className="ct-dia-modal-camada" role="presentation">
          <div className="ct-dia-modal__veu" onClick={aoFechar} aria-hidden="true" />
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${ids}-titulo`}
            className="ct-dia-modal"
          >
            <header className="ct-dia-modal__topo">
              <div>
                <p className="ct-dia-modal__dia-semana">
                  {diaSemana(dia)}
                  {ehHoje && <span className="chip chip--sucesso">Hoje</span>}
                </p>
                <h2 id={`${ids}-titulo`} className="ct-dia-modal__titulo">
                  {diaLongo(dia)}
                </h2>
              </div>
              <button
                ref={fecharBtnRef}
                type="button"
                className="botao-icone"
                aria-label="Fechar detalhes do dia"
                onClick={aoFechar}
              >
                <X size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </header>

            <div className="ct-dia-modal__corpo">
              {totalItens === 0 ? (
                <p className="ct-dia-modal__vazio">
                  Nenhuma postagem ou prazo marcado para este dia.
                </p>
              ) : (
                <>
                  {postagens.length > 0 && (
                    <section aria-labelledby={`${ids}-sec-posts`} className="ct-dia-modal__secao">
                      <h3 id={`${ids}-sec-posts`} className="ct-dia-modal__subtitulo">
                        Postagens ({postagens.length})
                      </h3>
                      <ul className="ct-dia-modal__lista">
                        {postagens.map((p) => {
                          const etapa = etapas.find((e) => e.id === p.etapa);
                          const IconeEtapa = ICONE_ETAPA[p.etapa];
                          const atrasada = estaAtrasada(p, hoje);
                          const totalCheck = p.checklist.length;
                          const feitosCheck = p.checklist.filter((c) => c.feito).length;
                          const confirmando = confirmandoId === p.id;
                          return (
                            <li key={p.id} className="ct-dia-modal__item">
                              <div className="ct-dia-modal__item-topo">
                                <div className="ct-dia-modal__meta">
                                  <PontosRedes redes={p.redes} />
                                  <span className="tabular ct-dia-modal__hora">
                                    <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
                                    {horaDe(p.publicacao) || "18:00"}
                                  </span>
                                  <span>{p.redes.map((r) => REDES[r].curto).join(" · ")}</span>
                                </div>
                                <div className="ct-dia-modal__badges">
                                  {etapa && (
                                    <span className="chip chip--neutro">
                                      <IconeEtapa size={14} strokeWidth={1.75} aria-hidden="true" />
                                      {etapa.nome}
                                    </span>
                                  )}
                                  {atrasada && <ChipAtraso desde={diaDe(p.publicacao)} hoje={hoje} />}
                                  {p.status !== "em-dia" && <ChipStatus status={p.status} />}
                                </div>
                              </div>

                              <h4 className="ct-dia-modal__item-titulo">
                                {p.titulo || "Postagem sem título"}
                              </h4>

                              <p className="ct-dia-modal__detalhe">
                                {p.formato}
                                {p.responsavel ? ` · Resp.: ${p.responsavel}` : ""}
                                {totalCheck > 0 ? ` · Checklist ${feitosCheck}/${totalCheck}` : ""}
                              </p>

                              {p.livros.length > 0 && (
                                <p className="ct-dia-modal__livros">
                                  Livros:{" "}
                                  {p.livros
                                    .map((id) => livroPainelPorId(id)?.titulo || id)
                                    .join(", ")}
                                </p>
                              )}

                              {p.legenda && (
                                <p className="ct-dia-modal__legenda">{p.legenda}</p>
                              )}

                              <div className="ct-dia-modal__acoes">
                                <button
                                  type="button"
                                  className="botao botao--secundario botao--p"
                                  onClick={() => {
                                    aoFechar();
                                    aoAbrirPostagem(p.id);
                                  }}
                                >
                                  Abrir detalhes
                                </button>
                                <button
                                  type="button"
                                  className={`botao botao--discreto botao--p ct-dia-modal__excluir ${confirmando ? "ct-dia-modal__excluir--confirmar" : ""}`}
                                  onClick={() => {
                                    if (!confirmando) {
                                      setConfirmandoId(p.id);
                                      return;
                                    }
                                    setConfirmandoId(null);
                                    aoExcluir(p.id);
                                  }}
                                >
                                  <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
                                  {confirmando ? "Confirmar exclusão" : "Excluir"}
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  )}

                  {prazos.length > 0 && (
                    <section aria-labelledby={`${ids}-sec-prazos`} className="ct-dia-modal__secao">
                      <h3 id={`${ids}-sec-prazos`} className="ct-dia-modal__subtitulo">
                        Prazos de etapa ({prazos.length})
                      </h3>
                      <ul className="ct-dia-modal__prazos">
                        {prazos.map((p) => (
                          <li key={`prazo-${p.id}`}>
                            <button
                              type="button"
                              className="ct-dia-modal__prazo-btn"
                              onClick={() => {
                                aoFechar();
                                aoAbrirPostagem(p.id);
                              }}
                            >
                              <CheckSquare size={15} strokeWidth={1.75} aria-hidden="true" />
                              <span>
                                <strong>{etapas.find((e) => e.id === p.etapa)?.nome}:</strong>{" "}
                                {p.titulo || "Postagem sem título"}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {eventos.length > 0 && (
                    <section aria-labelledby={`${ids}-sec-agenda`} className="ct-dia-modal__secao">
                      <h3 id={`${ids}-sec-agenda`} className="ct-dia-modal__subtitulo">
                        Google Agenda ({eventos.length})
                      </h3>
                      <ul className="ct-dia-modal__prazos">
                        {eventos.map((e) => (
                          <li key={e.id}>
                            <a
                              href={e.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ct-dia-modal__prazo-btn"
                            >
                              <CalendarDays size={15} strokeWidth={1.75} aria-hidden="true" />
                              <span>
                                {e.hora ? `${e.hora} · ` : ""}
                                {e.titulo}
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </>
              )}
            </div>

            <footer className="ct-dia-modal__rodape">
              <button type="button" className="botao botao--discreto" onClick={aoFechar}>
                Fechar
              </button>
              <button
                type="button"
                className="botao botao--principal"
                onClick={() => {
                  aoFechar();
                  aoCriar(dia);
                }}
              >
                <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
                Nova postagem neste dia
              </button>
            </footer>
          </div>
        </div>,
        raiz,
      )}
    </>
  );
}
