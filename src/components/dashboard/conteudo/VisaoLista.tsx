"use client";

import { useCallback, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowDown, ArrowUp, ArrowUpDown, Check, ChevronDown, CircleCheck, RotateCcw } from "lucide-react";
import {
  ORDEM_ETAPAS,
  ORDEM_REDES,
  REDES,
  estaAtrasada,
  prazoAtual,
  prazoVencido,
  type EtapaId,
  type Postagem,
} from "@/data/conteudo";
import { CURVA, MOLA_RAPIDA } from "../movimento";
import { CampoData } from "./CampoData";
import { Superficie, chaveLayout, LinhaAgenda, useTela } from "./Cartoes";
import { Flutuante } from "./Flutuante";
import { acoes } from "./loja";
import { ChipAtraso, ChipRede, ICONE_REDE } from "./Marcas";
import { MenuMover } from "./MenuMover";

type Coluna = "titulo" | "redes" | "publicacao" | "etapa" | "prazo" | "situacao";
type Ordem = { coluna: Coluna; dir: 1 | -1 };

const ROTULOS: Record<Coluna, string> = {
  titulo: "Título",
  redes: "Redes",
  publicacao: "Publicação",
  etapa: "Etapa",
  prazo: "Prazo da etapa",
  situacao: "Situação",
};

export function VisaoLista({ postagens, celular }: { postagens: Postagem[]; celular: boolean }) {
  const { hoje } = useTela();
  const [ordem, setOrdem] = useState<Ordem>({ coluna: "publicacao", dir: 1 });

  const valor = (p: Postagem, c: Coluna): string | number => {
    switch (c) {
      case "titulo":
        return p.titulo.toLocaleLowerCase("pt-BR");
      case "redes":
        return ORDEM_REDES.indexOf(p.redes[0]);
      case "publicacao":
        return p.publicacao;
      case "etapa":
        return ORDEM_ETAPAS.indexOf(p.etapa);
      case "prazo":
        return prazoAtual(p) ?? "9999";
      case "situacao":
        return estaAtrasada(p, hoje) ? 0 : p.status === "alteracoes" ? 1 : p.etapa === "publicado" ? 3 : 2;
    }
  };
  const ordenadas = [...postagens].sort((a, b) => {
    const va = valor(a, ordem.coluna);
    const vb = valor(b, ordem.coluna);
    return (va < vb ? -1 : va > vb ? 1 : a.publicacao.localeCompare(b.publicacao)) * ordem.dir;
  });

  if (celular)
    return (
      <div className="ct-lista-celular">
        {ordenadas.map((p, i) => (
          <motion.div key={p.id} variants={entrada(i)} initial="fora" animate="dentro">
            <p className="ct-lista-celular__data tabular">
              {p.publicacao.slice(8, 10)}/{p.publicacao.slice(5, 7)}
            </p>
            <LinhaAgenda p={p} />
          </motion.div>
        ))}
      </div>
    );

  const cabecalho = (c: Coluna) => {
    const ativa = ordem.coluna === c;
    const Icone = !ativa ? ArrowUpDown : ordem.dir === 1 ? ArrowUp : ArrowDown;
    return (
      <th scope="col" aria-sort={ativa ? (ordem.dir === 1 ? "ascending" : "descending") : "none"}>
        <button
          type="button"
          className="ct-tabela__ordenar"
          onClick={() => setOrdem((o) => ({ coluna: c, dir: o.coluna === c ? ((o.dir * -1) as 1 | -1) : 1 }))}
        >
          {ROTULOS[c]}
          <Icone size={14} strokeWidth={1.75} aria-hidden="true" data-ativa={ativa || undefined} />
        </button>
      </th>
    );
  };

  return (
    <div className="ct-tabela-rolagem">
      <table className="ct-tabela">
        <caption className="sr-only">Postagens. Clique no cabeçalho para ordenar; as células são editáveis.</caption>
        <thead>
          <tr>
            {cabecalho("titulo")}
            {cabecalho("redes")}
            {cabecalho("publicacao")}
            {cabecalho("etapa")}
            {cabecalho("prazo")}
            {cabecalho("situacao")}
            <th scope="col">
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {ordenadas.map((p, i) => (
            <Linha key={p.id} p={p} i={i} />
          ))}
        </tbody>
      </table>
      {ordenadas.length === 0 && <p className="ct-vazio-curto">Nenhuma postagem com esses filtros.</p>}
    </div>
  );
}

const entrada = (i: number) => ({
  fora: { opacity: 0, y: 6 },
  dentro: { opacity: 1, y: 0, transition: { duration: 0.28, ease: CURVA, delay: Math.min(i, 12) * 0.025 } },
});

function Linha({ p, i }: { p: Postagem; i: number }) {
  const { hoje, etapas, abrir, expandir, excluir, visao, aberta } = useTela();
  const atrasada = estaAtrasada(p, hoje);
  const vencido = prazoVencido(p, hoje);
  const prazo = prazoAtual(p);
  const chave = chaveLayout(visao, p);
  const mudar = (patch: Partial<Postagem>) => acoes.atualizar(p.id, patch);

  return (
    <motion.tr
      variants={entrada(i)}
      initial="fora"
      animate="dentro"
      layout="position"
      transition={{ layout: MOLA_RAPIDA }}
      className="ct-tabela__linha"
      data-atrasada={atrasada || undefined}
    >
      <td className="ct-tabela__titulo">
        <Superficie chave={chave} raio={8} ativa={aberta !== p.id} />
        <input
          className="ct-celula"
          value={p.titulo}
          placeholder="Sem título"
          aria-label="Título"
          onChange={(e) => mudar({ titulo: e.target.value })}
        />
        <button type="button" className="ct-tabela__abrir" onClick={() => abrir(p.id, chave)}>
          Abrir
        </button>
      </td>
      <td>
        <EditorRedes p={p} />
      </td>
      <td>
        <CampoData
          tipo="datetime-local"
          className="ct-celula ct-celula--data"
          valor={p.publicacao}
          aria-label="Data e hora da publicação"
          aoMudar={(publicacao) => mudar({ publicacao })}
        />
      </td>
      <td>
        <select className="ct-celula" value={p.etapa} aria-label="Etapa" onChange={(e) => acoes.moverEtapa(p.id, e.target.value as EtapaId)}>
          {etapas.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nome}
            </option>
          ))}
        </select>
      </td>
      <td>
        {p.etapa === "publicado" ? (
          <span className="texto-3">—</span>
        ) : (
          <CampoData
            tipo="date"
            className={`ct-celula ct-celula--data ${prazo && prazo < hoje ? "ct-celula--vencida" : ""}`}
            valor={p.prazos[p.etapa] ?? ""}
            podeLimpar
            aria-label={`Prazo da etapa ${etapas.find((e) => e.id === p.etapa)?.nome}`}
            aoMudar={(data) => mudar({ prazos: { ...p.prazos, [p.etapa]: data || undefined } })}
          />
        )}
      </td>
      <td>
        {atrasada && vencido ? (
          <ChipAtraso desde={vencido} hoje={hoje} curto />
        ) : p.status === "alteracoes" ? (
          <span className="chip chip--aviso">
            <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
            Alterações
          </span>
        ) : p.etapa === "publicado" ? (
          <span className="chip chip--sucesso">
            <CircleCheck size={14} strokeWidth={1.75} aria-hidden="true" />
            Publicada
          </span>
        ) : (
          <span className="chip chip--neutro">
            <Check size={14} strokeWidth={1.75} aria-hidden="true" />
            Em dia
          </span>
        )}
      </td>
      <td className="ct-tabela__acoes">
        <MenuMover postagem={p} etapas={etapas} aoAbrir={() => abrir(p.id, chave)} aoExpandir={() => expandir(p.id)} aoExcluir={() => excluir(p.id)} />
      </td>
    </motion.tr>
  );
}

function EditorRedes({ p }: { p: Postagem }) {
  const [aberto, setAberto] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  const fechar = useCallback(() => setAberto(false), []);
  return (
    <>
      <button
        ref={botao}
        type="button"
        className="ct-celula ct-celula--redes"
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-label={`Redes: ${p.redes.map((r) => REDES[r].nome).join(", ")}. Alterar`}
        onClick={() => setAberto((a) => !a)}
      >
        <span className="ct-celula__redes">
          {p.redes.slice(0, 2).map((r) => (
            <ChipRede key={r} rede={r} />
          ))}
          {p.redes.length > 2 && <span className="ct-mais-redes">+{p.redes.length - 2}</span>}
        </span>
        <ChevronDown size={14} strokeWidth={1.75} aria-hidden="true" />
      </button>
      <Flutuante aberto={aberto} aoFechar={fechar} ancora={botao} rotulo="Redes da postagem" largura={220}>
        <div className="ct-menu">
          {ORDEM_REDES.map((r) => {
            const Icone = ICONE_REDE[r];
            const ativa = p.redes.includes(r);
            return (
              <button
                key={r}
                type="button"
                role="menuitemcheckbox"
                aria-checked={ativa}
                className="ct-menu__item"
                onClick={() => {
                  const redes = ativa ? p.redes.filter((x) => x !== r) : [...p.redes, r];
                  if (redes.length) acoes.atualizar(p.id, { redes: ORDEM_REDES.filter((x) => redes.includes(x)) });
                }}
              >
                <span className="ct-menu__cor" style={{ background: REDES[r].cor }} aria-hidden="true" />
                <Icone size={16} strokeWidth={1.75} aria-hidden="true" />
                <span className="ct-menu__texto">{REDES[r].nome}</span>
                {ativa && <Check size={16} strokeWidth={2} aria-hidden="true" className="ct-menu__marca" />}
              </button>
            );
          })}
        </div>
      </Flutuante>
    </>
  );
}
