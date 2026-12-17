import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, MessageCircle, Tag } from "lucide-react";
import { livroPorId, livros, perguntas } from "@/data/dashboard";
import { CapaMini } from "./CapaMini";
import { diaMes, diaSemana, diasAtras, emReais } from "./formato";

const estilo = (ordem: number) => ({ "--i": ordem }) as CSSProperties;

export function ChegaramAoAcervo({ ordem = 0 }: { ordem?: number }) {
  const recentes = [...livros]
    .filter((l) => diasAtras(l.entrada) <= 7)
    .sort((a, b) => (a.entrada < b.entrada ? 1 : -1))
    .slice(0, 5);
  const semana = livros.filter((l) => diasAtras(l.entrada) <= 7).length;

  return (
    <section className="cartao lista-cartao entra" style={estilo(ordem)} aria-labelledby="titulo-chegaram">
      <header className="cartao__cabeca">
        <div>
          <h2 id="titulo-chegaram" className="cartao__titulo">
            Chegaram ao acervo
          </h2>
          <p className="cartao__sub">{semana} livros cadastrados nos últimos 7 dias</p>
        </div>
      </header>
      <ul className="lista-densa">
        {recentes.map((l) => {
          const deHoje = diasAtras(l.entrada) === 0;
          return (
            <li key={l.id} className="lista-densa__item">
              <span className="data-col">
                <span className="data-col__dia">{diaMes(l.entrada)}</span>
                <span className="data-col__rel">{deHoje ? "hoje" : diaSemana(l.entrada)}</span>
              </span>
              <CapaMini livro={l} />
              <span className="celula-dupla lista-densa__texto">
                <span className="lista-densa__titulo">
                  {deHoje && (
                    <>
                      <span className="ponto-novo" aria-hidden="true" />
                      <span className="sr-only">Novo: </span>
                    </>
                  )}
                  <span className="truncar" title={l.titulo}>{l.titulo}</span>
                </span>
                <span className="texto-2 truncar">{l.autor}</span>
              </span>
              <span className="num lista-densa__preco">{emReais(l.preco)}</span>
            </li>
          );
        })}
      </ul>
      <Link href="/dashboard/acervo" className="botao botao--discreto botao--p lista-cartao__mais">
        Abrir o acervo
        <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
      </Link>
    </section>
  );
}

export function ParadosHaMuito({ ordem = 0 }: { ordem?: number }) {
  const parados = livros
    .filter((l) => l.situacao === "Disponível" && diasAtras(l.entrada) > 90)
    .sort((a, b) => (a.entrada < b.entrada ? -1 : 1))
    .slice(0, 5);

  return (
    <section className="cartao lista-cartao entra" style={estilo(ordem)} aria-labelledby="titulo-parados">
      <header className="cartao__cabeca">
        <div>
          <h2 id="titulo-parados" className="cartao__titulo">
            Parados há mais de 90 dias
          </h2>
          <p className="cartao__sub">Bons candidatos a destaque no Instagram ou a um preço novo</p>
        </div>
      </header>
      <ul className="lista-densa">
        {parados.map((l) => (
          <li key={l.id} className="lista-densa__item">
            <span className="data-col">
              <span className="data-col__dia">{diasAtras(l.entrada)}</span>
              <span className="data-col__rel">dias</span>
            </span>
            <CapaMini livro={l} />
            <span className="celula-dupla lista-densa__texto">
              <span className="truncar" title={l.titulo}>{l.titulo}</span>
              <span className="texto-2 truncar">
                <span className="tabular">{emReais(l.preco)}</span> · {l.estado}
              </span>
            </span>
            <button
              type="button"
              className="botao-icone botao-icone--p"
              aria-label={`Rever o preço de ${l.titulo}`}
              title="Rever preço"
            >
              <Tag size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PerguntasLeitores({ ordem = 0 }: { ordem?: number }) {
  return (
    <section
      id="perguntas"
      className="cartao lista-cartao entra"
      style={estilo(ordem)}
      aria-labelledby="titulo-perguntas"
    >
      <header className="cartao__cabeca">
        <div>
          <h2 id="titulo-perguntas" className="cartao__titulo">
            Perguntas de leitores
          </h2>
          <p className="cartao__sub">Responder rápido costuma virar venda</p>
        </div>
      </header>
      <ul className="lista-densa lista-densa--perguntas">
        {perguntas.map((q) => {
          const livro = livroPorId(q.livro);
          return (
            <li key={q.id} className="pergunta">
              <p className="pergunta__topo">
                <span className="pergunta__leitor">
                  {q.nova && (
                    <>
                      <span className="ponto-novo" aria-hidden="true" />
                      <span className="sr-only">Não lida: </span>
                    </>
                  )}
                  {q.leitor}
                </span>
                <span className="texto-3">{q.quando}</span>
              </p>
              <p className="pergunta__livro texto-2">sobre {livro.titulo}</p>
              <p className="pergunta__texto">{q.texto}</p>
              <button type="button" className="botao botao--discreto botao--p pergunta__botao">
                <MessageCircle size={16} strokeWidth={1.75} aria-hidden="true" />
                Responder
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
