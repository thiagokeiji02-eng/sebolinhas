"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Download, Plus, RefreshCw, Tags } from "lucide-react";
import { autorNaTela, bancoParaLivroSite } from "@/lib/acervo/adaptador";
import { useAcervo } from "@/lib/acervo/loja";
import { CabecalhoPagina } from "./CabecalhoPagina";
import { EditorLivro } from "./EditorLivro";
import { PrecoEmMassa } from "./PrecoEmMassa";
import { TabelaAcervo } from "./TabelaAcervo";

function escaparCsv(valor: string | number | null | undefined): string {
  const s = String(valor ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

export function AcervoTela() {
  const { registros, livrosPainel, carregando, erro, registroPorId, recarregar } = useAcervo();
  const [editorAberto, setEditorAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [massaAberta, setMassaAberta] = useState(false);
  const [idsFiltrados, setIdsFiltrados] = useState<string[]>([]);
  const fecharMassa = useCallback(() => setMassaAberta(false), []);
  // Função estável: o editor refaz o foco quando ela muda, e uma nova a cada renderização jogava o
  // cursor para o Título no meio da digitação (depois de um aviso ou de uma atualização em tempo real).
  const fecharEditor = useCallback(() => setEditorAberto(false), []);

  // "Com foto" é o que a loja mostra como foto (a mesma regra dela): a caixa marcada sozinha, sem um
  // endereço que a loja use, ainda deixa a capa provisória, e o livro conta em "Sem foto".
  const livros = useMemo(() => {
    const comFoto = new Set(registros.filter((r) => bancoParaLivroSite(r).capaReal).map((r) => r.id));
    return livrosPainel.map((l) => ({ ...l, foto: comFoto.has(l.id) }));
  }, [registros, livrosPainel]);

  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(null), 4000);
    return () => window.clearTimeout(t);
  }, [aviso]);

  const abrirNovo = () => {
    setEditandoId(null);
    setEditorAberto(true);
  };

  const abrirEdicao = (id: string) => {
    setEditandoId(id);
    setEditorAberto(true);
  };

  const exportarCsv = () => {
    const cabecalho = ["id", "titulo", "autor", "editora", "ano", "categoria", "estado", "preco", "situacao", "entrada"];
    const linhas = registros.map((r) =>
      [
        r.id,
        r.titulo,
        autorNaTela(r.autor),
        r.editora,
        r.ano ?? "",
        r.categoria,
        r.estado,
        r.preco.toFixed(2).replace(".", ","),
        r.situacao,
        r.entrada,
      ]
        .map(escaparCsv)
        .join(";"),
    );
    const conteudo = `\uFEFF${[cabecalho.join(";"), ...linhas].join("\n")}`;
    const blob = new Blob([conteudo], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "acervo-sebolinhas.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setAviso("Planilha do acervo exportada.");
  };

  const registroAtual = editandoId ? registroPorId(editandoId) ?? null : null;

  return (
    <>
      <CabecalhoPagina
        titulo="Acervo"
        descricao="Cadastre, edite e fotografe os exemplares. Sem foto, a loja usa a capa provisória."
        acoes={
          <>
            <button type="button" className="botao botao--discreto" onClick={exportarCsv} disabled={registros.length === 0}>
              <Download size={20} strokeWidth={1.75} aria-hidden="true" />
              Exportar
            </button>
            <button
              type="button"
              className="botao botao--discreto"
              onClick={() => setMassaAberta(true)}
              disabled={registros.length === 0}
            >
              <Tags size={20} strokeWidth={1.75} aria-hidden="true" />
              Alterar preços
            </button>
            <button type="button" className="botao botao--principal" onClick={abrirNovo}>
              <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
              Cadastrar livro
            </button>
          </>
        }
      />

      {erro && (
        <div className="aviso ac-faixa-erro" role="alert">
          <span>{erro}</span>
          <button type="button" className="botao botao--discreto botao--p" onClick={() => void recarregar()}>
            <RefreshCw size={14} strokeWidth={1.75} aria-hidden="true" />
            Tentar agora
          </button>
        </div>
      )}

      {aviso && (
        <div className="aviso ac-faixa-sucesso" role="status">
          <CheckCircle2 size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>{aviso}</span>
        </div>
      )}

      <TabelaAcervo
        livros={livros}
        aoEditar={abrirEdicao}
        carregando={carregando}
        aoMudarFiltrados={setIdsFiltrados}
      />

      <PrecoEmMassa
        aberto={massaAberta}
        registros={registros}
        idsFiltrados={idsFiltrados}
        aoFechar={fecharMassa}
        aoConcluir={(msg) => setAviso(msg)}
      />

      <EditorLivro
        aberto={editorAberto}
        id={editandoId}
        registro={registroAtual}
        aoFechar={fecharEditor}
        aoSalvarSucesso={(msg) => setAviso(msg)}
      />
    </>
  );
}
