"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Trash2, X } from "lucide-react";
import { GENEROS, IDADES } from "@/data/categorias";
import { HOJE } from "@/data/dashboard";
import type { RegistroLivroBanco } from "@/lib/acervo/adaptador";
import { acoesAcervo, type DadosFormularioLivro } from "@/lib/acervo/loja";

const CATEGORIAS_BASE = [
  "Romance",
  "Clássicos brasileiros",
  "Infantil",
  "Juvenil",
  "Poesia",
  "Fantasia",
  ...GENEROS.map((g) => g.nome).filter(
    (nome) => !["Romance", "Poesia"].includes(nome),
  ),
];

export function EditorLivro({
  aberto,
  registro,
  aoFechar,
  aoSalvarSucesso,
}: {
  aberto: boolean;
  registro: RegistroLivroBanco | null;
  aoFechar: () => void;
  aoSalvarSucesso: (mensagem: string) => void;
}) {
  if (!aberto) return null;
  return (
    <EditorLivroConteudo
      key={registro?.id ?? "novo"}
      registro={registro}
      aoFechar={aoFechar}
      aoSalvarSucesso={aoSalvarSucesso}
    />
  );
}

function EditorLivroConteudo({
  registro,
  aoFechar,
  aoSalvarSucesso,
}: {
  registro: RegistroLivroBanco | null;
  aoFechar: () => void;
  aoSalvarSucesso: (mensagem: string) => void;
}) {
  const ids = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const tituloRef = useRef<HTMLInputElement>(null);
  const voltarFocoRef = useRef<HTMLElement | null>(null);

  const [titulo, setTitulo] = useState(registro?.titulo ?? "");
  const [autor, setAutor] = useState(registro?.autor ?? "");
  const [editora, setEditora] = useState(registro?.editora ?? "");
  const [ano, setAno] = useState(registro?.ano ? String(registro.ano) : "");
  const [categoria, setCategoria] = useState(registro?.categoria || "Romance");
  const [idade, setIdade] = useState(registro?.idade || "adulto");
  const [estado, setEstado] = useState(registro?.estado || "Ótimo, sem marcas de uso");
  const [preco, setPreco] = useState(registro ? String(registro.preco).replace(".", ",") : "");
  const [situacao, setSituacao] = useState<"Disponível" | "Reservado" | "Vendido">(
    registro?.situacao ?? "Disponível",
  );
  const [entrada, setEntrada] = useState(() => registro?.entrada || new Date().toISOString().slice(0, 10));
  const [temFoto, setTemFoto] = useState(registro ? registro.tem_foto : true);
  const [capaUrl, setCapaUrl] = useState(registro?.capa_url ?? "");
  const [reservaAte, setReservaAte] = useState(registro?.reserva_ate ?? "");
  const [reservadoPara, setReservadoPara] = useState(registro?.reservado_para ?? "");
  const [observacoes, setObservacoes] = useState(registro?.observacoes ?? "");

  const [salvando, setSalvando] = useState(false);
  const [confirmarExcluir, setConfirmarExcluir] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    voltarFocoRef.current = document.activeElement as HTMLElement | null;

    const frame = requestAnimationFrame(() => tituloRef.current?.focus());
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        aoFechar();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focaveis = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focaveis.length === 0) return;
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
  }, [aoFechar]);

  const categoriasUnicas = Array.from(
    new Set(registro?.categoria ? [registro.categoria, ...CATEGORIAS_BASE] : CATEGORIAS_BASE),
  );

  const aoEnviar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!titulo.trim()) {
      setErro("Informe o título do livro.");
      tituloRef.current?.focus();
      return;
    }
    if (!autor.trim()) {
      setErro("Informe o nome do autor ou autora.");
      return;
    }
    const precoNum = Number(preco.replace(",", ".").trim());
    if (!Number.isFinite(precoNum) || precoNum < 0) {
      setErro("Informe um preço válido (ex.: 29,90).");
      return;
    }

    const dados: DadosFormularioLivro = {
      titulo: titulo.trim(),
      autor: autor.trim(),
      editora: editora.trim(),
      ano: Number(ano) || 2000,
      categoria,
      idade,
      estado: estado.trim() || "Bom",
      preco: precoNum,
      situacao,
      entrada: entrada || HOJE,
      tem_foto: temFoto,
      capa_url: capaUrl.trim() || null,
      reserva_ate: situacao === "Reservado" ? reservaAte || null : null,
      reservado_para: situacao === "Reservado" ? reservadoPara.trim() || null : null,
      observacoes: observacoes.trim() || null,
    };

    setSalvando(true);
    try {
      if (registro) {
        await acoesAcervo.atualizar(registro.id, dados);
        aoSalvarSucesso(`"${dados.titulo}" atualizado no acervo.`);
      } else {
        await acoesAcervo.criar(dados);
        aoSalvarSucesso(`"${dados.titulo}" cadastrado no acervo.`);
      }
      aoFechar();
    } catch {
      setErro("Não consegui salvar este exemplar agora. Confira sua conexão e tente de novo.");
    } finally {
      setSalvando(false);
    }
  };

  const aoExcluir = async () => {
    if (!registro) return;
    if (!confirmarExcluir) {
      setConfirmarExcluir(true);
      return;
    }
    setSalvando(true);
    setErro(null);
    try {
      await acoesAcervo.excluir(registro.id);
      aoSalvarSucesso(`"${registro.titulo}" foi removido do acervo.`);
      aoFechar();
    } catch {
      setErro("Não consegui excluir este exemplar agora. Tente de novo.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="ac-editor-camada" role="presentation">
      <div className="ac-editor-veu" onClick={aoFechar} aria-hidden="true" />
      <div
        ref={dialogRef}
        className="ac-editor"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${ids}-titulo`}
      >
        <div className="ac-editor__topo">
          <h2 id={`${ids}-titulo`} className="ac-editor__titulo">
            {registro ? "Editar exemplar" : "Cadastrar livro"}
          </h2>
          <button
            type="button"
            className="botao-icone"
            onClick={aoFechar}
            aria-label="Fechar formulário"
          >
            <X size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <form className="ac-editor__form" onSubmit={aoEnviar} noValidate>
          <div className="ac-editor__corpo">
            {erro && (
              <p className="ac-editor__erro" role="alert">
                {erro}
              </p>
            )}

            <div className="campo">
              <label htmlFor={`${ids}-tit`}>Título *</label>
              <input
                ref={tituloRef}
                id={`${ids}-tit`}
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex.: Capitães da Areia"
                required
              />
            </div>

            <div className="campo">
              <label htmlFor={`${ids}-aut`}>Autor(a) *</label>
              <input
                id={`${ids}-aut`}
                type="text"
                value={autor}
                onChange={(e) => setAutor(e.target.value)}
                placeholder="Ex.: Jorge Amado"
                required
              />
            </div>

            <div className="ac-editor__dupla">
              <div className="campo">
                <label htmlFor={`${ids}-edi`}>Editora</label>
                <input
                  id={`${ids}-edi`}
                  type="text"
                  value={editora}
                  onChange={(e) => setEditora(e.target.value)}
                  placeholder="Ex.: Companhia das Letras"
                />
              </div>
              <div className="campo">
                <label htmlFor={`${ids}-ano`}>Ano</label>
                <input
                  id={`${ids}-ano`}
                  type="number"
                  min={1800}
                  max={2100}
                  value={ano}
                  onChange={(e) => setAno(e.target.value)}
                  placeholder="2008"
                />
              </div>
            </div>

            <div className="ac-editor__dupla">
              <div className="campo">
                <label htmlFor={`${ids}-cat`}>Categoria</label>
                <select
                  id={`${ids}-cat`}
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                >
                  {categoriasUnicas.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="campo">
                <label htmlFor={`${ids}-ida`}>Faixa etária</label>
                <select
                  id={`${ids}-ida`}
                  value={idade}
                  onChange={(e) => setIdade(e.target.value)}
                >
                  {IDADES.map((faixa) => (
                    <option key={faixa.slug} value={faixa.slug}>
                      {faixa.nome} ({faixa.faixa})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="campo">
              <label htmlFor={`${ids}-est`}>Estado do exemplar</label>
              <input
                id={`${ids}-est`}
                type="text"
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                placeholder="Ex.: Bom, páginas levemente amareladas"
              />
            </div>

            <div className="ac-editor__dupla">
              <div className="campo">
                <label htmlFor={`${ids}-pre`}>Preço (R$) *</label>
                <input
                  id={`${ids}-pre`}
                  type="text"
                  inputMode="decimal"
                  value={preco}
                  onChange={(e) => setPreco(e.target.value)}
                  placeholder="29,90"
                  required
                />
              </div>

              <div className="campo">
                <label htmlFor={`${ids}-sit`}>Situação</label>
                <select
                  id={`${ids}-sit`}
                  value={situacao}
                  onChange={(e) => setSituacao(e.target.value as "Disponível" | "Reservado" | "Vendido")}
                >
                  <option value="Disponível">Disponível</option>
                  <option value="Reservado">Reservado</option>
                  <option value="Vendido">Vendido</option>
                </select>
              </div>
            </div>

            {situacao === "Reservado" && (
              <div className="ac-editor__dupla">
                <div className="campo">
                  <label htmlFor={`${ids}-res-para`}>Reservado para</label>
                  <input
                    id={`${ids}-res-para`}
                    type="text"
                    value={reservadoPara}
                    onChange={(e) => setReservadoPara(e.target.value)}
                    placeholder="Nome ou número do pedido"
                  />
                </div>
                <div className="campo">
                  <label htmlFor={`${ids}-res-ate`}>Reserva até</label>
                  <input
                    id={`${ids}-res-ate`}
                    type="date"
                    value={reservaAte}
                    onChange={(e) => setReservaAte(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="ac-editor__dupla">
              <div className="campo">
                <label htmlFor={`${ids}-ent`}>Data de entrada</label>
                <input
                  id={`${ids}-ent`}
                  type="date"
                  value={entrada}
                  onChange={(e) => setEntrada(e.target.value)}
                />
              </div>
              <div className="campo">
                <label htmlFor={`${ids}-capa`}>URL da foto da capa (opcional)</label>
                <input
                  id={`${ids}-capa`}
                  type="text"
                  value={capaUrl}
                  onChange={(e) => setCapaUrl(e.target.value)}
                  placeholder="/livros/exemplo-01/capa.webp"
                />
              </div>
            </div>

            <label className="ac-editor__check">
              <input
                type="checkbox"
                checked={temFoto}
                onChange={(e) => setTemFoto(e.target.checked)}
              />
              <span>Exemplar já fotografado (pode aparecer na vitrine)</span>
            </label>

            <div className="campo">
              <label htmlFor={`${ids}-obs`}>Observações internas (opcional)</label>
              <textarea
                id={`${ids}-obs`}
                rows={2}
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Notas sobre o exemplar, lote ou envio"
              />
            </div>
          </div>

          <div className="ac-editor__rodape">
            {registro ? (
              <button
                type="button"
                className="botao botao--discreto ac-editor__excluir"
                onClick={aoExcluir}
                disabled={salvando}
              >
                <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                {confirmarExcluir ? "Clique de novo para excluir" : "Excluir"}
              </button>
            ) : (
              <span />
            )}
            <div className="ac-editor__acoes">
              <button type="button" className="botao botao--discreto" onClick={aoFechar} disabled={salvando}>
                Cancelar
              </button>
              <button type="submit" className="botao botao--principal" disabled={salvando} aria-busy={salvando}>
                {salvando ? "Salvando..." : registro ? "Salvar alterações" : "Cadastrar livro"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
