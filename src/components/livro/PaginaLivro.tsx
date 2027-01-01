"use client";

import Link from "next/link";
import { Fragment, useEffect, useMemo, useRef } from "react";
import {
  formatarPrecoLivro,
  livrosDaSaga,
  parecidos,
  separarEstado,
  slugSaga,
  type Livro,
} from "@/data/livros";
import type { Sinopse } from "@/data/sinopses";
import { autorConhecido } from "@/lib/autor";
import { linkLivro } from "@/lib/linkLivro";
import { useSacola } from "@/lib/sacola";
import { BotaoSacola } from "../BotaoSacola";
import { Capa } from "../Capa";
import { GaleriaFotos } from "../GaleriaFotos";
import { IconeCheck, IconeSacola } from "../Icones";
import { useSacolaUi } from "../SacolaGaveta";
import { SeloEstado, SeloNovidade, SeloReservado } from "../SeloEstado";
import { BotaoCompartilhar } from "./BotaoCompartilhar";
import { useFocoAoChegar } from "./chegada";
import { COLUNA_FOTOS, GRADE_LIVRO } from "./medidas";

/** A página de um livro: fotos, preço, estado e compra; depois, a saga e livros parecidos. */
export function PaginaLivro({
  livro,
  livros,
  sinopse,
}: {
  livro: Livro;
  /** O acervo inteiro (saga, parecidos e o catálogo da sacola). */
  livros: Livro[];
  /** Vem do servidor só a deste livro, para não carregar o texto dos outros. */
  sinopse: Sinopse | null;
}) {
  const pagina = useRef<HTMLElement>(null);
  useFocoAoChegar(pagina);

  const { registrarCatalogo } = useSacolaUi();
  useEffect(() => registrarCatalogo(livros), [livros, registrarCatalogo]);

  // "/livro/L069" ou um título antigo no endereço: fica o endereço certo, sem carregar de novo.
  useEffect(() => {
    const certo = linkLivro(livro);
    if (window.location.pathname === certo) return;
    // Depois dos efeitos do Next, que é quem avisa o resto do site da troca de endereço.
    const t = window.setTimeout(() =>
      window.history.replaceState(null, "", `${certo}${window.location.search}${window.location.hash}`),
    );
    return () => window.clearTimeout(t);
  }, [livro]);

  const volumes = useMemo(() => livrosDaSaga(livro, livros), [livro, livros]);
  const sugestoes = useMemo(() => parecidos(livro, livros), [livro, livros]);

  return (
    <article
      ref={pagina}
      tabIndex={-1}
      data-livro-titulo={livro.titulo}
      aria-labelledby="titulo-livro"
      className="outline-none"
    >
      <div className={GRADE_LIVRO}>
        <div className={COLUNA_FOTOS}>
          {livro.fotos.length > 0 ? (
            <GaleriaFotos fotos={livro.fotos} titulo={livro.titulo} />
          ) : (
            <>
              <Capa
                livro={livro}
                imediata
                className="aspect-[1400/2029] w-full"
                tamanhos="(min-width: 1024px) 440px, 320px"
              />
              {!livro.capaReal && (
                <p className="mt-2.5 text-center text-[13px] leading-[18px] text-texto-3">Capa ilustrativa</p>
              )}
            </>
          )}
        </div>
        <Detalhes livro={livro} totalSaga={volumes.length} sinopse={sinopse} />
      </div>
      {livro.saga && volumes.length >= 2 && <FaixaSaga livroAtual={livro} saga={livro.saga} volumes={volumes} />}
      {sugestoes.length > 0 && <TambemPodeGostar livros={sugestoes} />}
    </article>
  );
}

const ehColecao = (saga: string) => /^cole[çc][ãa]o\s/i.test(saga);

function Detalhes({ livro, totalSaga, sinopse }: { livro: Livro; totalSaga: number; sinopse: Sinopse | null }) {
  const { ids, adicionar, remover } = useSacola();
  const { abrirSacola } = useSacolaUi();
  const { descricao } = separarEstado(livro.estado);
  const autor = autorConhecido(livro.autor);
  // Só o que já foi conferido no exemplar: sem ano, ou com a editora "A confirmar", a linha não aparece.
  const dados = [
    { nome: "Estado", valor: descricao ? null : <SeloEstado estado={livro.estado} /> },
    { nome: "Editora", valor: /^a (definir|confirmar)$/i.test(livro.editora.trim()) ? null : livro.editora },
    { nome: "Ano", valor: livro.ano },
  ].filter((d) => d.valor);
  const temSeloSaga = Boolean(livro.saga && totalSaga >= 2);

  return (
    <div className="w-full max-w-[36rem] md:pt-2">
      {(livro.reservado || livro.novidade || temSeloSaga) && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {/* O botão já diz "Reservado" e o motivo: o selo fica só para quem vê. */}
          {livro.reservado && (
            <span aria-hidden className="inline-flex">
              <SeloReservado />
            </span>
          )}
          {livro.novidade && <SeloNovidade />}
          {livro.saga && temSeloSaga && (
            <span className="inline-flex items-center rounded-pilula bg-verde-suave px-2.5 py-1 text-xs font-semibold text-verde-acao tabular-nums">
              {ehColecao(livro.saga) ? livro.saga : `Saga · ${livro.saga}`} · {totalSaga} volumes
            </span>
          )}
        </div>
      )}
      <h1 id="titulo-livro" data-sac-livre className="w-fit text-[28px] leading-9 font-medium [overflow-wrap:anywhere] md:text-[34px] md:leading-[42px]">
        {livro.titulo}
      </h1>
      {autor && <p data-sac-livre className="mt-1 w-fit text-lg text-texto-2 md:mt-1.5">{autor}</p>}

      {/* Antes do preço e do botão: a pessoa lê e, logo abaixo, põe na sacola. */}
      {sinopse && (
        <section aria-label="Sinopse" className="mt-4 md:mt-5">
          <p className="text-lg leading-7 font-medium text-pretty">{sinopse.gancho}</p>
          <p className="mt-2 leading-7 text-pretty text-texto-2">{sinopse.texto}</p>
        </section>
      )}

      <p data-sac-livre className="mt-3 w-fit text-[28px] leading-9 font-semibold tabular-nums md:mt-5">
        {formatarPrecoLivro(livro.preco)}
      </p>

      <div data-sac-livre className="mt-5 flex flex-wrap items-center gap-3">
        <BotaoSacola
          naSacola={ids.includes(livro.id)}
          reservado={livro.reservado}
          onAdicionar={() => adicionar(livro.id)}
          onRemover={() => remover(livro.id)}
          onVerSacola={() => abrirSacola()}
        />
        <BotaoCompartilhar livro={livro} />
      </div>

      {descricao && (
        <div className="mt-8 rounded-m bg-superficie-2 p-4">
          <SeloEstado estado={livro.estado} />
          <p className="mt-2 text-texto-2">{descricao}</p>
        </div>
      )}

      {dados.length > 0 && (
        <dl className="mt-8 grid items-center grid-cols-[auto_1fr] border-t border-borda text-sm">
          {dados.map((d, i) => {
            const linha = i < dados.length - 1 ? "border-b border-borda" : "";
            return (
              <Fragment key={d.nome}>
                <dt className={`${linha} flex min-h-11 items-center pr-6 text-texto-3`}>{d.nome}</dt>
                <dd className={`${linha} flex min-h-11 items-center tabular-nums`}>{d.valor}</dd>
              </Fragment>
            );
          })}
        </dl>
      )}
    </div>
  );
}

/** "4 volumes disponíveis no acervo e 1 reservado". A faixa só existe com 2 volumes ou mais. */
function contagemDaSaga(disponiveis: number, reservados: number) {
  if (disponiveis === 0) return `Os ${reservados} volumes estão reservados`;
  const livres = disponiveis === 1 ? "1 volume disponível no acervo" : `${disponiveis} volumes disponíveis no acervo`;
  if (reservados === 0) return livres;
  return `${livres} e ${reservados} ${reservados === 1 ? "reservado" : "reservados"}`;
}

function FaixaSaga({ livroAtual, saga, volumes }: { livroAtual: Livro; saga: string; volumes: Livro[] }) {
  const { ids, adicionar } = useSacola();
  const { abrirSacola } = useSacolaUi();
  const adicionou = useRef(false);
  const todosNaSacola = useRef<HTMLSpanElement>(null);
  const naSacola = new Set(ids);
  // Reservado aparece na fileira, mas não entra na conta nem no "Adicionar os N volumes".
  const disponiveis = volumes.filter((v) => !v.reservado);
  const faltantes = disponiveis.filter((v) => !naSacola.has(v.id));
  const outros = volumes.filter((v) => v.id !== livroAtual.id);

  // O botão some depois do clique: o foco vai para o aviso que entra no lugar dele.
  useEffect(() => {
    if (faltantes.length > 0 || !adicionou.current) return;
    adicionou.current = false;
    todosNaSacola.current?.focus({ preventScroll: true });
  }, [faltantes.length]);

  return (
    <section aria-labelledby="titulo-saga" className="mt-12 border-t border-borda pt-8 md:mt-16 md:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="titulo-saga" className="text-[22px] leading-7 font-medium">
            {ehColecao(saga) ? `Faz parte de ${saga}` : `Faz parte da saga ${saga}`}
          </h2>
          <p className="mt-1 text-sm text-texto-2 tabular-nums">
            {contagemDaSaga(disponiveis.length, volumes.length - disponiveis.length)}
          </p>
        </div>

        <div data-sac-livre className="flex flex-wrap items-center gap-2.5">
          {faltantes.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                adicionou.current = true;
                faltantes.forEach((v) => adicionar(v.id));
              }}
              className="pressionavel inline-flex min-h-11 items-center gap-2 rounded-m bg-verde-acao px-4 text-sm font-semibold text-superficie tabular-nums hover:bg-verde-acao-hover"
            >
              <IconeSacola width={18} height={18} />
              {disponiveis.length === 1
                ? "Adicionar o volume disponível à sacola"
                : faltantes.length === disponiveis.length
                  ? `Adicionar os ${disponiveis.length} volumes à sacola`
                  : faltantes.length === 1
                    ? "Adicionar o volume restante à sacola"
                    : `Adicionar os ${faltantes.length} restantes à sacola`}
            </button>
          ) : disponiveis.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <span
                ref={todosNaSacola}
                tabIndex={-1}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-m bg-verde-suave px-4 text-sm font-semibold text-verde-acao tabular-nums"
              >
                <IconeCheck width={18} height={18} />
                {disponiveis.length === volumes.length
                  ? `Todos os ${volumes.length} volumes na sacola`
                  : disponiveis.length === 1
                    ? "O volume disponível está na sacola"
                    : `Os ${disponiveis.length} disponíveis estão na sacola`}
              </span>
              <button
                type="button"
                onClick={() => abrirSacola()}
                className="pressionavel inline-flex min-h-11 items-center rounded-m border border-borda bg-superficie px-4 text-sm font-semibold text-texto hover:bg-superficie-2"
              >
                Ver sacola
              </button>
            </div>
          ) : null}

          <Link
            href={`/acervo?saga=${encodeURIComponent(slugSaga(saga))}`}
            className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-verde-acao underline underline-offset-4 hover:text-verde-acao-hover"
          >
            Ver só esta saga no acervo
          </Link>
        </div>
      </div>

      <FileiraLivros livros={outros} naSacola={naSacola} />
    </section>
  );
}

/** "Você também pode gostar": até 4 livros da mesma idade, sem repetir autor. */
function TambemPodeGostar({ livros }: { livros: Livro[] }) {
  return (
    <section aria-labelledby="titulo-parecidos" className="mt-12 border-t border-borda pt-8 md:mt-16 md:pt-10">
      <h2 id="titulo-parecidos" className="text-[22px] leading-7 font-medium">
        Você também pode gostar
      </h2>
      <FileiraLivros livros={livros} />
    </section>
  );
}

function FileiraLivros({ livros, naSacola }: { livros: Livro[]; naSacola?: Set<string> }) {
  if (livros.length === 0) return null;
  return (
    <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 md:gap-x-6 xl:grid-cols-6">
      {livros.map((l) => (
        <li key={l.id} className="flex min-w-0">
          <Link href={linkLivro(l)} className="livro-grade flex w-full flex-col rounded-m text-left">
            <span className="capa-grade block aspect-[472/684] w-full rounded-p">
              <Capa livro={l} className="h-full w-full" tamanhos="(min-width: 640px) 200px, 45vw" />
            </span>
            <span className="mt-3 line-clamp-2 text-[0.9375rem] leading-5 font-medium text-texto">{l.titulo}</span>
            <span className="mt-1 truncate text-sm text-texto-2">{l.autor}</span>
            <span className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="font-semibold tabular-nums">{formatarPrecoLivro(l.preco)}</span>
              {l.reservado && <SeloReservado />}
              {naSacola?.has(l.id) && (
                <span className="rounded-pilula bg-verde-suave px-2 py-0.5 text-[11px] font-semibold text-verde-acao">
                  Na sacola
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
