"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Trash2, X } from "lucide-react";
import { GENEROS, IDADES } from "@/data/categorias";
import { HOJE } from "@/data/dashboard";
import { ehCapaPlaceholder, ehFotoPermitida, type RegistroLivroBanco } from "@/lib/acervo/adaptador";
import { acoesAcervo, type DadosFormularioLivro } from "@/lib/acervo/loja";

/** Ano mais antigo que o cadastro aceita. */
const ANO_MINIMO = 1800;

/** Maior preço que o cadastro aceita. */
const PRECO_MAXIMO = 99999.99;

/** "29,90", "29.9" ou "30" → número; vazio → 0 (a loja mostra "A combinar"); qualquer outra coisa → null. */
function lerPreco(texto: string): number | null {
  const t = texto.trim();
  if (!t) return 0;
  if (!/^\d+([.,]\d{1,2})?$/.test(t)) return null;
  const valor = Number(t.replace(",", "."));
  return valor <= PRECO_MAXIMO ? valor : null;
}

/** Campos conferidos ao salvar (o sufixo do id de cada um). */
type CampoComErro = "tit" | "aut" | "ano" | "pre";

/** Por que a loja não vai usar este endereço de foto. null se vai usar, ou se ainda está sendo digitado. */
function avisoDaFoto(url: string): string | null {
  const u = url.trim();
  if (!u || "/livros/".startsWith(u)) return null;
  if (!ehFotoPermitida(u)) {
    return "A loja só mostra fotos guardadas no próprio site, em /livros/… Com este endereço, fica a capa provisória.";
  }
  if (ehCapaPlaceholder(u)) return "Este endereço é de uma capa de exemplo: a loja continua com a capa provisória.";
  return null;
}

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
  const corpoRef = useRef<HTMLDivElement>(null);
  const tituloRef = useRef<HTMLInputElement>(null);
  const autorRef = useRef<HTMLInputElement>(null);
  const anoRef = useRef<HTMLInputElement>(null);
  const precoRef = useRef<HTMLInputElement>(null);
  const voltarFocoRef = useRef<HTMLElement | null>(null);

  const [titulo, setTitulo] = useState(registro?.titulo ?? "");
  const [autor, setAutor] = useState(registro?.autor ?? "");
  const [editora, setEditora] = useState(registro?.editora ?? "");
  const [ano, setAno] = useState(registro?.ano ? String(registro.ano) : "");
  const [categoria, setCategoria] = useState(registro?.categoria || "Romance");
  const [idade, setIdade] = useState(registro?.idade || "adulto");
  const [estado, setEstado] = useState(registro?.estado || "Ótimo, sem marcas de uso");
  // Preço 0 é "A combinar": o campo abre vazio, como na dica.
  const [preco, setPreco] = useState(registro && registro.preco > 0 ? String(registro.preco).replace(".", ",") : "");
  const [situacao, setSituacao] = useState<"Disponível" | "Reservado" | "Vendido">(
    registro?.situacao ?? "Disponível",
  );
  const [entrada, setEntrada] = useState(() => registro?.entrada || new Date().toISOString().slice(0, 10));
  // Livro novo começa sem foto: a caixa só é marcada depois de fotografar.
  const [temFoto, setTemFoto] = useState(registro ? registro.tem_foto : false);
  const [capaUrl, setCapaUrl] = useState(registro?.capa_url ?? "");
  const avisoFoto = avisoDaFoto(capaUrl);
  const [reservaAte, setReservaAte] = useState(registro?.reserva_ate ?? "");
  const [reservadoPara, setReservadoPara] = useState(registro?.reservado_para ?? "");
  const [observacoes, setObservacoes] = useState(registro?.observacoes ?? "");

  const [salvando, setSalvando] = useState(false);
  const [confirmarExcluir, setConfirmarExcluir] = useState(false);
  // Erro de um campo aparece embaixo dele; sem campo (falha ao salvar), no começo do formulário.
  const [erro, setErro] = useState<{ texto: string; campo?: CampoComErro } | null>(null);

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

  // Mostra o erro e leva até ele: o foco vai para o campo, e o campo para o meio da tela, para não
  // parecer que o botão não fez nada (no celular, o formulário costuma estar rolado até o fim).
  const mostrarErro = (texto: string, campo?: CampoComErro) => {
    setErro({ texto, campo });
    if (!campo) {
      corpoRef.current?.scrollTo({ top: 0 });
      return;
    }
    const refs = { tit: tituloRef, aut: autorRef, ano: anoRef, pre: precoRef };
    const alvo = refs[campo].current;
    alvo?.focus({ preventScroll: true });
    alvo?.scrollIntoView({ block: "center" });
  };

  // Ligações de um campo conferido: o aviso de erro (quando há) e a dica fixa (quando há).
  const idErro = (campo: CampoComErro) => `${ids}-${campo}-erro`;
  const ligacoes = (campo: CampoComErro, dica?: string) => {
    const comErro = erro?.campo === campo;
    const descritos = [comErro ? idErro(campo) : "", dica ?? ""].filter(Boolean).join(" ");
    return { "aria-invalid": comErro || undefined, "aria-describedby": descritos || undefined };
  };
  const avisoDeErro = (campo: CampoComErro) =>
    erro?.campo === campo ? (
      <p id={idErro(campo)} className="ac-editor__erro-campo" role="alert">
        {erro.texto}
      </p>
    ) : null;

  const aoEnviar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!titulo.trim()) {
      mostrarErro("Informe o título do livro.", "tit");
      return;
    }
    if (!autor.trim()) {
      mostrarErro("Informe o nome do autor ou autora.", "aut");
      return;
    }
    // Vazio = ano ainda não conferido no exemplar: grava vazio, nunca um ano inventado.
    const anoDigitado = ano.trim();
    const anoNum = anoDigitado ? Number(anoDigitado) : null;
    const anoAtual = new Date().getFullYear();
    if (anoNum !== null && (!/^\d{4}$/.test(anoDigitado) || anoNum < ANO_MINIMO || anoNum > anoAtual)) {
      mostrarErro(`Informe um ano entre ${ANO_MINIMO} e ${anoAtual} (ex.: 2008) ou deixe vazio.`, "ano");
      return;
    }
    const precoNum = lerPreco(preco);
    if (precoNum === null) {
      mostrarErro("Escreva só o número, com até 2 casas depois da vírgula (ex.: 29,90). O máximo é 99.999,99.", "pre");
      return;
    }

    const dados: DadosFormularioLivro = {
      titulo: titulo.trim(),
      autor: autor.trim(),
      editora: editora.trim(),
      ano: anoNum,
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
      mostrarErro("Não consegui salvar este exemplar agora. Confira sua conexão e tente de novo.");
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
      mostrarErro("Não consegui excluir este exemplar agora. Tente de novo.");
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

        <form
          className="ac-editor__form"
          onSubmit={aoEnviar}
          noValidate
          // Mexeu no campo com erro: o aviso sai (volta a ser conferido ao salvar).
          onChange={(e) => {
            if (erro?.campo && (e.target as HTMLElement).id === `${ids}-${erro.campo}`) setErro(null);
          }}
        >
          <div ref={corpoRef} className="ac-editor__corpo">
            {erro && !erro.campo && (
              <p className="ac-editor__erro" role="alert">
                {erro.texto}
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
                {...ligacoes("tit")}
              />
              {avisoDeErro("tit")}
            </div>

            <div className="campo">
              <label htmlFor={`${ids}-aut`}>Autor(a) *</label>
              <input
                ref={autorRef}
                id={`${ids}-aut`}
                type="text"
                value={autor}
                onChange={(e) => setAutor(e.target.value)}
                placeholder="Ex.: Jorge Amado"
                required
                {...ligacoes("aut")}
              />
              {avisoDeErro("aut")}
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
                <label htmlFor={`${ids}-ano`}>Ano (opcional)</label>
                <input
                  ref={anoRef}
                  id={`${ids}-ano`}
                  type="text"
                  inputMode="numeric"
                  value={ano}
                  onChange={(e) => setAno(e.target.value)}
                  placeholder="Ex.: 2008"
                  {...ligacoes("ano")}
                />
                {avisoDeErro("ano")}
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
                <label htmlFor={`${ids}-pre`}>Preço (R$)</label>
                <input
                  ref={precoRef}
                  id={`${ids}-pre`}
                  type="text"
                  inputMode="decimal"
                  value={preco}
                  onChange={(e) => setPreco(e.target.value)}
                  placeholder="29,90"
                  {...ligacoes("pre", `${ids}-pre-dica`)}
                />
                {avisoDeErro("pre")}
                <p id={`${ids}-pre-dica`} className="ac-editor__ajuda">
                  Vazio, o livro aparece na loja como “A combinar”.
                </p>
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
                  placeholder="Ex.: /livros/L003/capa.webp"
                  aria-describedby={avisoFoto ? `${ids}-capa-aviso` : undefined}
                />
                {avisoFoto && (
                  <p id={`${ids}-capa-aviso`} className="ac-editor__aviso">
                    {avisoFoto}
                  </p>
                )}
              </div>
            </div>

            <label className="ac-editor__check">
              <input
                type="checkbox"
                checked={temFoto}
                onChange={(e) => setTemFoto(e.target.checked)}
                aria-describedby={`${ids}-foto-dica`}
              />
              <span>Exemplar já fotografado</span>
            </label>
            <p id={`${ids}-foto-dica`} className="ac-editor__dica">
              Com a caixa marcada e um endereço válido acima, a loja mostra a foto no lugar da capa provisória.
            </p>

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
