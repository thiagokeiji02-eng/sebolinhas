"use client";

import { useEffect, useRef } from "react";
import { REDES, STATUS, diaDe, horaDe, type Etapa, type RedeId, type StatusPostagem } from "@/data/conteudo";
import { useAcervo } from "@/lib/acervo/loja";
import { diaCurto } from "./datas";
import { acoes, useConflitos, useConteudo, type Conflito } from "./loja";
import type { Coluna, Mudancas } from "./mesclar";
import "../edicao.css";

const ROTULOS: Record<Coluna, string> = {
  titulo: "Título",
  redes: "Redes",
  formato: "Formato",
  publicacao: "Publicação",
  prazos: "Prazos por etapa",
  etapa: "Etapa",
  status: "Situação",
  responsavel: "Quem faz",
  livros: "Livros",
  legenda: "Legenda",
  hashtags: "Hashtags",
  blocos: "Roteiro e anotações",
  checklist: "Checklist",
  google_event_id: "Google Agenda",
};

const data = (iso: string) => `${diaCurto(iso)}/${iso.slice(0, 4)}`;

/** O valor de um campo como a pessoa lê na tela. */
function porExtenso(c: Coluna, v: Mudancas, etapas: Etapa[], livro: (id: string) => string): string {
  switch (c) {
    case "redes":
      return (v.redes ?? []).map((r) => REDES[r as RedeId]?.nome ?? r).join(", ");
    case "publicacao":
      return v.publicacao ? `${data(diaDe(v.publicacao))} às ${horaDe(v.publicacao)}` : "";
    case "prazos":
      return etapas
        .filter((e) => v.prazos?.[e.id])
        .map((e) => `${e.nome}: ${data(v.prazos![e.id])}`)
        .join("\n");
    case "etapa":
      return etapas.find((e) => e.id === v.etapa)?.nome ?? v.etapa ?? "";
    case "status":
      return STATUS[v.status as StatusPostagem] ?? v.status ?? "";
    case "livros":
      return (v.livros ?? []).map(livro).join("\n");
    case "hashtags":
      return (v.hashtags ?? []).map((h) => `#${h}`).join(" ");
    case "blocos":
      return (v.blocos ?? [])
        .map((b) => (b.tipo === "tarefa" ? `${b.texto} (${b.feito ? "feita" : "por fazer"})` : b.texto || b.url || ""))
        .join("\n")
        .trim();
    case "checklist":
      return (v.checklist ?? []).map((i) => `${i.texto} (${i.feito ? "feito" : "por fazer"})`).join("\n");
    case "google_event_id":
      return v.google_event_id ? "Com evento na agenda" : "Sem evento na agenda";
    default:
      return v[c] ?? "";
  }
}

/** O que duas pessoas mudaram ao mesmo tempo, com as duas versões para escolher. */
export function Conflitos({ id }: { id?: string }) {
  const todos = useConflitos();
  const { etapas } = useConteudo();
  const { livroPainelPorId } = useAcervo();
  const lista = id ? todos.filter((c) => c.tipo !== "etapa" && c.id === id) : todos;
  const caixa = useRef<HTMLDivElement>(null);
  const excluidas = lista.filter((c) => c.tipo === "excluida").length;

  // A postagem sumiu da tela com texto por gravar: leva a pessoa até o aviso, que pode estar fora da vista.
  useEffect(() => {
    // Com o painel de outra postagem aberto, a tela atrás dele fica parada: não tira a pessoa de lá.
    if (excluidas === 0 || caixa.current?.closest("[inert]")) return;
    caixa.current?.scrollIntoView({ block: "center" });
    caixa.current?.focus({ preventScroll: true });
  }, [excluidas]);

  if (lista.length === 0) return null;
  const livro = (codigo: string) => livroPainelPorId(codigo)?.titulo ?? codigo;

  return (
    <div ref={caixa} className="ev-conflito ev-conflito--conteudo" tabIndex={-1}>
      <p className="ev-conflito__titulo" role="alert">
        {id ? "Esta postagem mudou enquanto você editava." : "Algo mudou enquanto você editava. Escolha o que fica."}
      </p>
      {lista.map((c) => (
        <Item
          key={`${c.tipo}:${c.id}:${c.tipo === "campo" ? c.coluna : ""}`}
          c={c}
          comTitulo={!id}
          etapas={etapas}
          livro={livro}
        />
      ))}
    </div>
  );
}

function Item({
  c,
  comTitulo,
  etapas,
  livro,
}: {
  c: Conflito;
  comTitulo: boolean;
  etapas: Etapa[];
  livro: (id: string) => string;
}) {
  const nome = c.tipo === "etapa" ? "" : c.titulo ? `"${c.titulo}"` : "Postagem sem título";
  let texto: string;
  let versoes: [nome: string, texto: string][] = [];
  let botoes = ["Usar a minha", "Ficar com a atual"];

  if (c.tipo === "campo") {
    texto = comTitulo ? `${ROTULOS[c.coluna]}: ${nome}` : ROTULOS[c.coluna];
    versoes = [
      ["Versão atual", porExtenso(c.coluna, c.atual, etapas, livro)],
      ["A sua", porExtenso(c.coluna, c.minha, etapas, livro)],
    ];
  } else if (c.tipo === "etapa") {
    texto = "Nome da etapa";
    versoes = [
      ["Versão atual", c.atual],
      ["A sua", c.minha],
    ];
  } else if (c.tipo === "excluida") {
    texto = `${nome} foi excluída por outra pessoa. O que você tinha mudado:`;
    versoes = (Object.keys(c.minha) as Coluna[]).map((x) => [ROTULOS[x], porExtenso(x, c.minha, etapas, livro)]);
    botoes = ["Criar de novo", "Descartar"];
  } else {
    texto = `A exclusão de ${nome} não foi enviada na hora, e a postagem pode ter mudado depois. Excluir mesmo assim?`;
    botoes = ["Excluir", "Manter"];
  }

  return (
    <div className="ev-conflito__campo" role="group" aria-label={texto}>
      <p className="ev-conflito__texto">
        <strong>{texto}</strong>
      </p>
      {versoes.length > 0 && (
        <div className="ev-versoes">
          {versoes.map(([rotulo, valor]) => (
            <div key={rotulo} className="ev-versao">
              <p className="ev-versao__nome">{rotulo}</p>
              <p className="ev-versao__texto" tabIndex={valor.length > 300 ? 0 : undefined}>
                {valor || "(vazio)"}
              </p>
            </div>
          ))}
        </div>
      )}
      <div className="ev-conflito__acoes">
        <button type="button" className="botao botao--secundario ev-conflito__botao" onClick={() => acoes.resolver(c, true)}>
          {botoes[0]}
        </button>
        <button type="button" className="botao botao--discreto ev-conflito__botao" onClick={() => acoes.resolver(c, false)}>
          {botoes[1]}
        </button>
      </div>
    </div>
  );
}
