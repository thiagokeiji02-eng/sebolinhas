"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useId, useRef, useState, type FormEvent } from "react";
import { Lock, Trash2, X } from "lucide-react";
import { GENEROS, IDADES } from "@/data/categorias";
import { HOJE } from "@/data/dashboard";
import { AUTOR_A_DEFINIR, autorConhecido } from "@/lib/autor";
import { ehCapaPlaceholder, ehFotoPermitida, pedidoDoLivro, type RegistroLivroBanco } from "@/lib/acervo/adaptador";
import { foiRecusado } from "@/lib/acervo/limite";
import {
  CAMPOS_LIVRO,
  ConflitoLivro,
  LivroDePedido,
  LivroExcluido,
  acoesAcervo,
  montarRegistro,
  type CampoLivro,
  type DadosFormularioLivro,
  type MudancasLivro,
} from "@/lib/acervo/loja";
import { emReais } from "./formato";
import "./edicao.css";

/** Ano mais antigo que o cadastro aceita. */
const ANO_MINIMO = 1800;

/** Maior preço que o cadastro aceita. */
const PRECO_MAXIMO = 99999.99;

/** O navegador aceita o ano pela metade ("0027"): data de entrada ou de reserva fora disto é engano. */
const dataPlausivel = (iso: string) => !iso || /^20\d\d-/.test(iso);

/** "29,90", "29.9" ou "30" → número; vazio → 0 (a loja mostra "A combinar"); qualquer outra coisa → null. */
function lerPreco(texto: string): number | null {
  const t = texto.trim();
  if (!t) return 0;
  if (!/^\d+([.,]\d{1,2})?$/.test(t)) return null;
  const valor = Number(t.replace(",", "."));
  return valor <= PRECO_MAXIMO ? valor : null;
}

/** Campos conferidos ao salvar (o sufixo do id de cada um). */
type CampoComErro = "tit" | "ano" | "pre" | "res-ate" | "ent";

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

/** O formulário guarda textos, do jeito que estão nos campos. */
type Formulario = Record<Exclude<CampoLivro, "situacao" | "tem_foto">, string> & {
  situacao: RegistroLivroBanco["situacao"];
  tem_foto: boolean;
};

const CAMPOS_DA_SITUACAO: CampoLivro[] = ["situacao", "reserva_ate", "reservado_para"];
/** O que um pedido do site trava no livro. */
const CAMPOS_DO_PEDIDO: CampoLivro[] = ["preco", ...CAMPOS_DA_SITUACAO];

const formularioNovo = (): Formulario => ({
  titulo: "",
  autor: "",
  editora: "",
  ano: "",
  categoria: "Romance",
  idade: "adulto",
  estado: "Ótimo, sem marcas de uso",
  preco: "",
  situacao: "Disponível",
  entrada: new Date().toISOString().slice(0, 10),
  // Livro novo começa sem foto: a caixa só é marcada depois de fotografar.
  tem_foto: false,
  capa_url: "",
  reserva_ate: "",
  reservado_para: "",
  observacoes: "",
});

const paraFormulario = (r: RegistroLivroBanco): Formulario => ({
  titulo: r.titulo,
  // Autor ainda não definido: o campo abre vazio, como na dica.
  autor: autorConhecido(r.autor) ?? "",
  editora: r.editora,
  ano: r.ano ? String(r.ano) : "",
  categoria: r.categoria || "Romance",
  idade: r.idade || "adulto",
  estado: r.estado,
  // Preço 0 é "A combinar": o campo abre vazio, como na dica.
  preco: r.preco > 0 ? String(r.preco).replace(".", ",") : "",
  situacao: r.situacao,
  entrada: r.entrada,
  tem_foto: r.tem_foto,
  capa_url: r.capa_url ?? "",
  reserva_ate: r.reserva_ate ?? "",
  reservado_para: r.reservado_para ?? "",
  observacoes: r.observacoes ?? "",
});

const paraDados = (f: Formulario): DadosFormularioLivro & Required<MudancasLivro> => ({
  titulo: f.titulo.trim(),
  autor: autorConhecido(f.autor) ?? AUTOR_A_DEFINIR,
  editora: f.editora.trim(),
  ano: f.ano.trim() ? Number(f.ano) : null,
  categoria: f.categoria,
  idade: f.idade,
  estado: f.estado.trim() || "Bom",
  preco: lerPreco(f.preco) ?? 0,
  situacao: f.situacao,
  entrada: f.entrada || HOJE,
  tem_foto: f.tem_foto,
  capa_url: f.capa_url.trim() || null,
  reserva_ate: f.situacao === "Reservado" ? f.reserva_ate || null : null,
  reservado_para: f.situacao === "Reservado" ? f.reservado_para.trim() || null : null,
  observacoes: f.observacoes.trim() || null,
});

/** Só os campos que ficaram diferentes do livro que a pessoa abriu. */
function oQueMudou(base: RegistroLivroBanco, dados: Required<MudancasLivro>): MudancasLivro {
  const antes = paraDados(paraFormulario(base));
  const campos = (Object.keys(antes) as CampoLivro[]).filter((c) => dados[c] !== antes[c]);
  // Quem reserva define a reserva inteira: não herda o nome nem a data de outra reserva.
  if (campos.includes("situacao") && dados.situacao === "Reservado") {
    campos.push(...CAMPOS_DA_SITUACAO.filter((c) => !campos.includes(c)));
  }
  return Object.fromEntries(campos.map((c) => [c, dados[c]]));
}

function copiarCampos<T extends object>(para: T, de: T, campos: (keyof T)[]): T {
  const copia = { ...para };
  for (const c of campos) copia[c] = de[c];
  return copia;
}

const ROTULOS: Record<CampoLivro, [nome: string, posse: string]> = {
  titulo: ["Título", "O seu"],
  autor: ["Autor(a)", "O seu"],
  editora: ["Editora", "A sua"],
  ano: ["Ano", "O seu"],
  categoria: ["Categoria", "A sua"],
  idade: ["Faixa etária", "A sua"],
  estado: ["Estado do exemplar", "O seu"],
  preco: ["Preço", "O seu"],
  situacao: ["Situação", "A sua"],
  entrada: ["Data de entrada", "A sua"],
  tem_foto: ["Exemplar já fotografado", "O seu"],
  capa_url: ["Foto da capa", "A sua"],
  reserva_ate: ["Reserva até", "A sua"],
  reservado_para: ["Reservado para", "O seu"],
  observacoes: ["Observações", "As suas"],
};

/** O valor de um campo como a pessoa lê na tela. */
function porExtenso(campo: CampoLivro, dados: Required<MudancasLivro>): string {
  const valor = dados[campo];
  if (typeof valor === "boolean") return valor ? "sim" : "não";
  if (campo === "preco") return Number(valor) > 0 ? emReais(Number(valor)) : "A combinar";
  if (campo === "idade") return IDADES.find((i) => i.slug === valor)?.nome ?? String(valor);
  if (campo === "situacao" && valor === "Reservado" && dados.reservado_para) return `Reservado para ${dados.reservado_para}`;
  if (valor === null || valor === "") return "vazio";
  if (campo === "entrada" || campo === "reserva_ate") return String(valor).slice(0, 10).split("-").reverse().join("/");
  return String(valor);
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
  id,
  registro,
  aoFechar,
  aoSalvarSucesso,
}: {
  aberto: boolean;
  /** Código do livro em edição; null para cadastrar. */
  id: string | null;
  /** O livro como está agora; vira null se alguém o excluir durante a edição. */
  registro: RegistroLivroBanco | null;
  aoFechar: () => void;
  aoSalvarSucesso: (mensagem: string) => void;
}) {
  if (!aberto) return null;
  return (
    <EditorLivroConteudo
      key={id ?? "novo"}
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
  const anoRef = useRef<HTMLInputElement>(null);
  const precoRef = useRef<HTMLInputElement>(null);
  const reservaRef = useRef<HTMLInputElement>(null);
  const entradaRef = useRef<HTMLInputElement>(null);
  const continuarRef = useRef<HTMLButtonElement>(null);
  const conflitoRef = useRef<HTMLDivElement>(null);
  const voltarFocoRef = useRef<HTMLElement | null>(null);

  // O livro como estava ao abrir: é contra ele que se sabe o que a pessoa mudou. `registro` segue o banco ao vivo.
  const [base, setBase] = useState(registro);
  const [inicial] = useState<Formulario>(() => (registro ? paraFormulario(registro) : formularioNovo()));
  const [form, setForm] = useState(inicial);
  const mudar = (troca: Partial<Formulario>) => setForm((f) => ({ ...f, ...troca }));
  const avisoFoto = avisoDaFoto(form.capa_url);
  const [conflito, setConflito] = useState<{ atual: RegistroLivroBanco; campos: CampoLivro[] } | null>(null);

  // Livro num pedido do site: preço, situação e reserva acompanham o pedido, mesmo que ele entre, ande ou
  // seja resolvido com o editor aberto.
  const pedido = pedidoDoLivro(registro?.reservado_para);
  const trava = registro && pedido ? `${pedido}|${registro.situacao}|${registro.preco}` : null;
  const [travaVista, setTravaVista] = useState(trava);
  if (trava !== travaVista) {
    setTravaVista(trava);
    if (registro && base) {
      setBase(copiarCampos(base, registro, CAMPOS_DO_PEDIDO));
      setForm(copiarCampos(form, paraFormulario(registro), CAMPOS_DO_PEDIDO));
      setConflito(null);
    }
  }

  const [salvando, setSalvando] = useState(false);
  // A versão do livro que a pessoa aceitou excluir no primeiro clique.
  const [excluindo, setExcluindo] = useState<RegistroLivroBanco | null>(null);
  const [descartar, setDescartar] = useState(false);
  // Cadastros enviados daqui que ficaram sem resposta: um deles pode ter chegado ao banco.
  const tentativas = useRef<RegistroLivroBanco[]>([]);
  // Erro de um campo aparece embaixo dele; sem campo (falha ao salvar), no começo do formulário.
  const [erro, setErro] = useState<{ texto: string; campo?: CampoComErro } | null>(null);

  // Fecha na hora se não há nada a perder; com algo digitado, pergunta; durante o salvamento, espera a resposta.
  const tentarFechar = () => {
    if (salvando) return;
    const antes = base ? paraFormulario(base) : inicial;
    if (CAMPOS_LIVRO.every((c) => form[c] === antes[c])) {
      aoFechar();
      return;
    }
    setDescartar(true);
    requestAnimationFrame(() => continuarRef.current?.focus());
  };
  const continuarEditando = () => {
    setDescartar(false);
    requestAnimationFrame(() => tituloRef.current?.focus());
  };
  const aoEsc = useEffectEvent(() => (descartar ? continuarEditando() : tentarFechar()));

  useEffect(() => {
    voltarFocoRef.current = document.activeElement as HTMLElement | null;

    const frame = requestAnimationFrame(() => tituloRef.current?.focus());
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        aoEsc();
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
  }, []);

  const categoriasUnicas = Array.from(
    new Set(base?.categoria ? [base.categoria, form.categoria, ...CATEGORIAS_BASE] : CATEGORIAS_BASE),
  );

  // Mostra o erro e leva até ele: o foco vai para o campo, e o campo para o meio da tela, para não
  // parecer que o botão não fez nada (no celular, o formulário costuma estar rolado até o fim).
  const mostrarErro = (texto: string, campo?: CampoComErro) => {
    setErro({ texto, campo });
    if (!campo) {
      corpoRef.current?.scrollTo({ top: 0 });
      return;
    }
    const refs = { tit: tituloRef, ano: anoRef, pre: precoRef, "res-ate": reservaRef, ent: entradaRef };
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

  const salvar = async (formAtual: Formulario, baseAtual: RegistroLivroBanco | null) => {
    setErro(null);

    if (!formAtual.titulo.trim()) {
      mostrarErro("Informe o título do livro.", "tit");
      return;
    }
    // Vazio = ano ainda não conferido no exemplar: grava vazio, nunca um ano inventado.
    const anoDigitado = formAtual.ano.trim();
    const anoNum = anoDigitado ? Number(anoDigitado) : null;
    const anoAtual = new Date().getFullYear();
    if (anoNum !== null && (!/^\d{4}$/.test(anoDigitado) || anoNum < ANO_MINIMO || anoNum > anoAtual)) {
      mostrarErro(`Informe um ano entre ${ANO_MINIMO} e ${anoAtual} (ex.: 2008) ou deixe vazio.`, "ano");
      return;
    }
    if (lerPreco(formAtual.preco) === null) {
      mostrarErro("Escreva só o número, com até 2 casas depois da vírgula (ex.: 29,90). O máximo é 99.999,99.", "pre");
      return;
    }

    if (formAtual.situacao === "Reservado" && !dataPlausivel(formAtual.reserva_ate)) {
      mostrarErro("Confira o ano desta data.", "res-ate");
      return;
    }
    if (!dataPlausivel(formAtual.entrada)) {
      mostrarErro("Confira o ano desta data.", "ent");
      return;
    }

    const dados = paraDados(formAtual);
    setExcluindo(null);
    setSalvando(true);
    try {
      if (baseAtual) {
        const mudancas = oQueMudou(baseAtual, dados);
        if (Object.keys(mudancas).length === 0) {
          aoSalvarSucesso(`Nada mudou em "${dados.titulo}".`);
        } else {
          await acoesAcervo.atualizar(baseAtual.id, baseAtual, mudancas);
          aoSalvarSucesso(`"${dados.titulo}" atualizado no acervo.`);
        }
      } else {
        const anteriores = tentativas.current;
        const novo = montarRegistro({ ...dados, id: anteriores[0]?.id });
        try {
          await acoesAcervo.criar(novo, anteriores);
        } catch (e) {
          // Código repetido sem tentativa anterior é de outro livro: a próxima vez usa um código novo.
          if ((e as { code?: string }).code !== "23505") tentativas.current = [...anteriores, novo];
          throw e;
        }
        aoSalvarSucesso(`"${dados.titulo}" cadastrado no acervo.`);
      }
      aoFechar();
    } catch (e) {
      if (e instanceof ConflitoLivro) {
        // Cadastro que já tinha chegado ao banco: daqui em diante, é a edição dele.
        if (!baseAtual) setBase(e.atual);
        setConflito({ atual: e.atual, campos: e.campos });
        requestAnimationFrame(() => {
          corpoRef.current?.scrollTo({ top: 0 });
          conflitoRef.current?.focus({ preventScroll: true });
        });
      } else if (e instanceof LivroDePedido) {
        mostrarErro(
          `Este livro entrou no pedido ${e.codigo} enquanto você editava. Preço e situação ficam como estão no pedido. Salve de novo para gravar o resto.`,
        );
      } else if (e instanceof LivroExcluido) {
        mostrarErro("Este livro foi excluído do acervo enquanto você editava. Suas alterações não foram gravadas.");
      } else if (foiRecusado(e)) {
        mostrarErro(
          "O banco não aceitou a gravação. Sua sessão pode ter terminado: abra o painel em outra aba, entre de novo e salve aqui outra vez.",
        );
      } else {
        mostrarErro("Não consegui salvar este exemplar agora. Confira sua conexão e tente de novo.");
      }
    } finally {
      setSalvando(false);
    }
  };

  const aoEnviar = (e: FormEvent) => {
    e.preventDefault();
    setConflito(null);
    void salvar(form, base);
  };

  // Escolha de um campo que as duas pessoas mudaram. Depois da última, o salvamento continua sozinho.
  const resolver = (campo: CampoLivro, ficarComMeu: boolean) => {
    if (!conflito || !base) return;
    const campos = campo === "situacao" ? CAMPOS_DA_SITUACAO : [campo];
    const novaBase = copiarCampos(base, conflito.atual, campos);
    const novoForm = ficarComMeu ? form : copiarCampos(form, paraFormulario(conflito.atual), campos);
    const restantes = conflito.campos.filter((c) => !campos.includes(c));
    setBase(novaBase);
    setForm(novoForm);
    if (restantes.length > 0) {
      setConflito({ ...conflito, campos: restantes });
      conflitoRef.current?.focus({ preventScroll: true });
      return;
    }
    setConflito(null);
    void salvar(novoForm, novaBase);
  };

  const aoExcluir = async () => {
    if (!base) return;
    if (!excluindo) {
      setExcluindo(base);
      return;
    }
    setSalvando(true);
    setErro(null);
    try {
      await acoesAcervo.excluir(base.id, excluindo);
      aoSalvarSucesso(`"${base.titulo}" foi removido do acervo.`);
      aoFechar();
    } catch (e) {
      if (e instanceof ConflitoLivro) {
        const agora = paraDados(paraFormulario(e.atual));
        setExcluindo(e.atual);
        mostrarErro(
          `Este livro mudou depois que você abriu. ${e.campos.map((c) => `${ROTULOS[c][0]} agora: ${porExtenso(c, agora)}.`).join(" ")} Para excluir mesmo assim, clique de novo em excluir.`,
        );
        return;
      }
      setExcluindo(null);
      mostrarErro(
        e instanceof LivroDePedido
          ? `Este livro está no pedido ${e.codigo} e não pode ser excluído.`
          : foiRecusado(e)
            ? "O banco não aceitou a exclusão. Sua sessão pode ter terminado: abra o painel em outra aba, entre de novo e tente aqui outra vez."
            : "Não consegui excluir este exemplar agora. Tente de novo.",
      );
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="ac-editor-camada" role="presentation">
      <div className="ac-editor-veu" onClick={tentarFechar} aria-hidden="true" />
      <div
        ref={dialogRef}
        className="ac-editor"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${ids}-titulo`}
      >
        <div className="ac-editor__topo">
          <h2 id={`${ids}-titulo`} className="ac-editor__titulo">
            {base ? "Editar exemplar" : "Cadastrar livro"}
          </h2>
          <button
            type="button"
            className="botao-icone"
            onClick={tentarFechar}
            disabled={salvando}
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
          {/* Parado durante o salvamento: o que fosse digitado agora não iria junto. */}
          <div ref={corpoRef} className="ac-editor__corpo" inert={salvando}>
            {erro && !erro.campo && (
              <p className="ac-editor__erro" role="alert">
                {erro.texto}
              </p>
            )}

            {conflito && (
              <div ref={conflitoRef} className="ev-conflito" role="alert" tabIndex={-1}>
                <p className="ev-conflito__titulo">Este livro mudou enquanto você editava.</p>
                {conflito.campos.map((campo) => {
                  const [nome, posse] = ROTULOS[campo];
                  return (
                    <div key={campo} className="ev-conflito__campo">
                      <p className="ev-conflito__texto">
                        {nome} agora: <strong>{porExtenso(campo, paraDados(paraFormulario(conflito.atual)))}</strong>. {posse}:{" "}
                        <strong>{porExtenso(campo, paraDados(form))}</strong>.
                      </p>
                      <div className="ev-conflito__acoes">
                        <button
                          type="button"
                          className="botao botao--secundario ev-conflito__botao"
                          aria-label={`Usar o meu: ${nome}`}
                          disabled={salvando}
                          onClick={() => resolver(campo, true)}
                        >
                          Usar o meu
                        </button>
                        <button
                          type="button"
                          className="botao botao--discreto ev-conflito__botao"
                          aria-label={`Ficar com o atual: ${nome}`}
                          disabled={salvando}
                          onClick={() => resolver(campo, false)}
                        >
                          Ficar com o atual
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div role="status" className="ev-status">
              {pedido && (
                <div id={`${ids}-pedido`} className="ev-pedido">
                  <Lock size={16} strokeWidth={1.75} aria-hidden="true" />
                  <p>
                    {registro?.situacao === "Vendido" ? "Vendido" : "Reservado"} pelo pedido{" "}
                    <Link href={`/dashboard/pedidos?pedido=${pedido}`} target="_blank" className="ev-link">
                      {pedido}
                      <span className="sr-only"> (abre em nova aba)</span>
                    </Link>
                    . Preço, situação e exclusão ficam travados; o resto você pode editar.
                  </p>
                </div>
              )}
            </div>

            <div className="campo">
              <label htmlFor={`${ids}-tit`}>Título *</label>
              <input
                ref={tituloRef}
                id={`${ids}-tit`}
                type="text"
                value={form.titulo}
                onChange={(e) => mudar({ titulo: e.target.value })}
                placeholder="Ex.: Capitães da Areia"
                required
                {...ligacoes("tit")}
              />
              {avisoDeErro("tit")}
            </div>

            <div className="campo">
              <label htmlFor={`${ids}-aut`}>Autor(a)</label>
              <input
                id={`${ids}-aut`}
                type="text"
                value={form.autor}
                onChange={(e) => mudar({ autor: e.target.value })}
                placeholder="Ex.: Jorge Amado"
                aria-describedby={`${ids}-aut-dica`}
              />
              <p id={`${ids}-aut-dica`} className="ac-editor__ajuda">
                Vazio, aparece como “{AUTOR_A_DEFINIR}”.
              </p>
            </div>

            <div className="ac-editor__dupla">
              <div className="campo">
                <label htmlFor={`${ids}-edi`}>Editora</label>
                <input
                  id={`${ids}-edi`}
                  type="text"
                  value={form.editora}
                  onChange={(e) => mudar({ editora: e.target.value })}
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
                  value={form.ano}
                  onChange={(e) => mudar({ ano: e.target.value })}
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
                  value={form.categoria}
                  onChange={(e) => mudar({ categoria: e.target.value })}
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
                  value={form.idade}
                  onChange={(e) => mudar({ idade: e.target.value })}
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
                value={form.estado}
                onChange={(e) => mudar({ estado: e.target.value })}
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
                  value={form.preco}
                  onChange={(e) => mudar({ preco: e.target.value })}
                  placeholder="29,90"
                  disabled={!!pedido}
                  {...ligacoes("pre", pedido ? `${ids}-pedido` : `${ids}-pre-dica`)}
                />
                {avisoDeErro("pre")}
                {!pedido && (
                  <p id={`${ids}-pre-dica`} className="ac-editor__ajuda">
                    Vazio, o livro aparece na loja como “A combinar”.
                  </p>
                )}
              </div>

              <div className="campo">
                <label htmlFor={`${ids}-sit`}>Situação</label>
                <select
                  id={`${ids}-sit`}
                  disabled={!!pedido}
                  aria-describedby={pedido ? `${ids}-pedido` : undefined}
                  value={form.situacao}
                  onChange={(e) => mudar({ situacao: e.target.value as Formulario["situacao"] })}
                >
                  <option value="Disponível">Disponível</option>
                  <option value="Reservado">Reservado</option>
                  <option value="Vendido">Vendido</option>
                </select>
              </div>
            </div>

            {form.situacao === "Reservado" && !pedido && (
              <div className="ac-editor__dupla">
                <div className="campo">
                  <label htmlFor={`${ids}-res-para`}>Reservado para</label>
                  <input
                    id={`${ids}-res-para`}
                    type="text"
                    value={form.reservado_para}
                    onChange={(e) => mudar({ reservado_para: e.target.value })}
                    placeholder="Nome ou número do pedido"
                  />
                </div>
                <div className="campo">
                  <label htmlFor={`${ids}-res-ate`}>Reserva até</label>
                  <input
                    ref={reservaRef}
                    id={`${ids}-res-ate`}
                    type="date"
                    value={form.reserva_ate}
                    onChange={(e) => mudar({ reserva_ate: e.target.value })}
                    {...ligacoes("res-ate")}
                  />
                  {avisoDeErro("res-ate")}
                </div>
              </div>
            )}

            <div className="ac-editor__dupla">
              <div className="campo">
                <label htmlFor={`${ids}-ent`}>Data de entrada</label>
                <input
                  ref={entradaRef}
                  id={`${ids}-ent`}
                  type="date"
                  value={form.entrada}
                  onChange={(e) => mudar({ entrada: e.target.value })}
                  {...ligacoes("ent")}
                />
                {avisoDeErro("ent")}
              </div>
              <div className="campo">
                <label htmlFor={`${ids}-capa`}>URL da foto da capa (opcional)</label>
                <input
                  id={`${ids}-capa`}
                  type="text"
                  value={form.capa_url}
                  onChange={(e) => mudar({ capa_url: e.target.value })}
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
                checked={form.tem_foto}
                onChange={(e) => mudar({ tem_foto: e.target.checked })}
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
                value={form.observacoes}
                onChange={(e) => mudar({ observacoes: e.target.value })}
                placeholder="Notas sobre o exemplar, lote ou envio"
              />
            </div>
          </div>

          {descartar && (
            <div className="ac-editor__rodape" role="alertdialog" aria-labelledby={`${ids}-descartar`}>
              <p id={`${ids}-descartar`} className="ev-descartar">
                Descartar o que você escreveu?
              </p>
              <div className="ac-editor__acoes">
                <button ref={continuarRef} type="button" className="botao botao--secundario" onClick={continuarEditando}>
                  Continuar editando
                </button>
                <button type="button" className="botao botao--discreto ac-editor__excluir" onClick={aoFechar}>
                  Descartar
                </button>
              </div>
            </div>
          )}
          <div className="ac-editor__rodape" hidden={descartar}>
            {base ? (
              <button
                type="button"
                className="botao botao--discreto ac-editor__excluir"
                onClick={aoExcluir}
                disabled={salvando || !!pedido}
                aria-describedby={pedido ? `${ids}-pedido` : undefined}
              >
                <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                {excluindo ? "Clique de novo para excluir" : "Excluir"}
              </button>
            ) : (
              <span />
            )}
            <div className="ac-editor__acoes">
              <button type="button" className="botao botao--discreto" onClick={tentarFechar} disabled={salvando}>
                Cancelar
              </button>
              <button type="submit" className="botao botao--principal" disabled={salvando} aria-busy={salvando}>
                {salvando ? "Salvando..." : base ? "Salvar alterações" : "Cadastrar livro"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
