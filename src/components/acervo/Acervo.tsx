"use client";

import { useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LIVROS_POR_PAGINA, livrosDaSaga, parecidos, sagasDisponiveis, type Livro } from "@/data/livros";
import { procuradosAgora, type Procurado } from "@/data/procurados";
import { quisDizer, semAspas } from "@/lib/busca";
import {
  canonizar,
  chipsAtivos,
  contagens,
  escreverFiltros,
  filtrar,
  FILTROS_VAZIOS,
  lerFiltros,
  ordenar,
  ORDENS,
  temFiltro,
  trocarFiltros,
  type Filtros,
  type Ordem,
} from "@/lib/filtrosAcervo";
import { useSacola } from "@/lib/sacola";
import { IconeFechar } from "../Icones";
import { LivroAberto } from "../LivroAberto";
import { Simbolo } from "../Logo";
import { EASE_MARCA } from "../movimento";
import { useSacolaUi } from "../SacolaGaveta";
import { CampoBusca } from "./CampoBusca";
import { FolhaFiltros } from "./FolhaFiltros";
import { GradeLivros } from "./GradeLivros";
import { PainelFiltros } from "./PainelFiltros";
import { PecaProcura } from "./PecaProcura";
import { useFicha } from "./useFicha";

/** Espera para levar o texto digitado ao endereço (sem encher o histórico). */
const ATRASO_URL_MS = 400;

/**
 * Muda o endereço sem recarregar (o Next sincroniza useSearchParams com o histórico).
 * Troca só os filtros: outros parâmetros, como o ?livro= da ficha, ficam. Devolve
 * false se o endereço já era esse.
 */
function irPara(f: Filtros, modo: "push" | "replace") {
  const { pathname, search, hash } = window.location;
  const url = `${pathname}${trocarFiltros(search, f)}${hash}`;
  if (`${pathname}${search}${hash}` === url) return false;
  if (modo === "push") window.history.pushState(null, "", url);
  // replace mantém o history.state da entrada atual (useFicha marca nele a entrada que
  // empurrou ao abrir o livro; sem isso, fechar a ficha não saberia voltar).
  else window.history.replaceState(window.history.state, "", url);
  return true;
}

function filtrosDoProcurado(p: Procurado, ordem: Ordem): Filtros {
  return {
    ...FILTROS_VAZIOS,
    q: p.busca ?? "",
    genero: p.genero ?? [],
    idade: p.idade ?? [],
    estado: p.estado ?? [],
    preco: p.preco ?? null,
    ordem,
  };
}

/** Para onde o foco vai depois do próximo render (remover chip, limpar, carregar mais). */
type AlvoFoco = { tipo: "chip"; chave: string } | { tipo: "limpar" } | { tipo: "contagem" } | { tipo: "livro"; indice: number };

/**
 * O acervo completo (/acervo): busca com sugestões, "Procurados agora", filtros
 * (coluna no computador, folha no celular), grade de 24 em 24 e a ficha do livro.
 *
 * Os filtros da TELA são a verdade: cada clique parte do estado mais novo (não de um
 * useSearchParams que ainda não acompanhou o pushState) e o endereço é atualizado
 * logo em seguida. Quando o endereço muda por fora (voltar do navegador, link de
 * categoria), a tela adota o endereço. A busca digitada responde na hora e chega ao
 * endereço 400 ms depois.
 */
export function Acervo({ livros }: { livros: Livro[] }) {
  const params = useSearchParams();
  // Com Cache Components o Next guarda páginas anteriores escondidas (Activity) no
  // documento: toda busca no DOM parte desta raiz, e os ids vêm de useId.
  const raiz = useRef<HTMLDivElement>(null);
  const uid = useId();
  const daUrl = useMemo(() => lerFiltros(params), [params]);
  const assinaturaUrl = escreverFiltros(daUrl);
  const { ficha, abrir, trocar, fechar, abertoId, voar } = useFicha(livros);
  const { ids: sacola, adicionar, remover } = useSacola();
  const { abrirSacola, registrarCatalogo } = useSacolaUi();
  const abrirRef = useRef(abrir);
  useLayoutEffect(() => {
    abrirRef.current = abrir;
  }, [abrir]);
  useEffect(() => {
    registrarCatalogo(livros, (livro) => abrirRef.current(livro, null, null));
  }, [livros, registrarCatalogo]);

  // Estado da tela: filtros (tela) + texto do campo (texto, responde a cada tecla).
  const [tela, setTela] = useState<Filtros>(daUrl);
  const [texto, setTexto] = useState(daUrl.q);
  // Endereços que esta página escreveu e o useSearchParams ainda não mostrou.
  const [pendentes, setPendentes] = useState<string[]>([]);
  const [urlVista, setUrlVista] = useState(assinaturaUrl);
  if (assinaturaUrl !== urlVista) {
    setUrlVista(assinaturaUrl);
    const i = pendentes.indexOf(assinaturaUrl);
    if (i >= 0) {
      // É o eco de uma escrita nossa (talvez já ultrapassada por um clique mais novo): ignora.
      setPendentes(pendentes.slice(i + 1));
    } else {
      // Mudou por fora (voltar do navegador, link): a tela acompanha o endereço.
      setPendentes([]);
      setTela(daUrl);
      setTexto(daUrl.q);
    }
  }

  // Sempre o estado mais novo, mesmo entre dois cliques antes do próximo render.
  const atual = useRef<Filtros>({ ...tela, q: texto });
  useLayoutEffect(() => {
    atual.current = { ...tela, q: texto };
  }, [tela, texto]);

  const escrever = (f: Filtros, modo: "push" | "replace") => {
    if (!irPara(f, modo)) return;
    const assinatura = escreverFiltros(f);
    setPendentes((p) => [...p.slice(-19), assinatura]);
  };

  const textoAdiado = useDeferredValue(texto);
  const filtros = useMemo(() => ({ ...tela, q: textoAdiado }), [tela, textoAdiado]);

  // O texto digitado chega ao endereço com atraso (replace: não enche o histórico).
  // Com a ficha aberta, espera ela fechar: a entrada de cima do histórico é a da ficha
  // (?livro=), e o texto gravado nela se perderia no history.back() de fechar.
  const fichaAberta = ficha !== null;
  // Só o que a pessoa DIGITOU vai para o endereço por aqui. Sem isso, uma cópia da
  // página que o Next reexibe (voltar do navegador com Cache Components) regravaria
  // o estado dela por cima do endereço restaurado.
  const digitou = useRef(false);
  useEffect(() => {
    if (fichaAberta) return;
    const t = window.setTimeout(() => {
      if (!digitou.current) return;
      digitou.current = false;
      const f = { ...atual.current };
      if (irPara(f, "replace")) setPendentes((p) => [...p.slice(-19), escreverFiltros(f)]);
    }, ATRASO_URL_MS);
    return () => window.clearTimeout(t);
  }, [texto, fichaAberta]);

  const focoDepois = useRef<AlvoFoco | null>(null);

  /**
   * Aplica filtros de uma vez (um passo no histórico). Aceita uma função
   * (filtros mais novos → novos filtros) para cliques rápidos em sequência.
   */
  const aplicar = (mudar: Filtros | ((f: Filtros) => Filtros), foco?: AlvoFoco) => {
    const novo = canonizar(typeof mudar === "function" ? mudar(atual.current) : mudar);
    atual.current = novo;
    setTela(novo);
    setTexto(novo.q);
    digitou.current = false;
    escrever(novo, "push");
    if (foco) focoDepois.current = foco;
  };

  const sagas = useMemo(() => sagasDisponiveis(livros), [livros]);
  const sagasValidas = useMemo(() => new Set(sagas.map((s) => s.slug)), [sagas]);
  const resultado = useMemo(() => ordenar(filtrar(livros, filtros), filtros.ordem), [livros, filtros]);
  const numeros = useMemo(() => contagens(livros, filtros), [livros, filtros]);
  const chips = chipsAtivos(filtros, sagas);
  const filtrado = temFiltro(filtros);

  // Tela vazia com busca: o termo existe fora destes filtros? Ou há uma aproximação?
  const termo = filtros.q.trim();
  const temOutroFiltro = temFiltro({ ...filtros, q: "" });
  const vazio = resultado.length === 0;
  const semOsFiltros = useMemo(
    () => (vazio && termo ? filtrar(livros, { ...FILTROS_VAZIOS, q: termo }).length : 0),
    [vazio, termo, livros],
  );
  const aproximacao = useMemo(
    () => (vazio && termo && semOsFiltros === 0 ? quisDizer(livros, termo) : null),
    [vazio, termo, semOsFiltros, livros],
  );

  // 24 por vez. Volta para 24 quando os filtros mudam.
  const assinatura = escreverFiltros(filtros);
  const [limite, setLimite] = useState(LIVROS_POR_PAGINA);
  const [assinaturaVista, setAssinaturaVista] = useState(assinatura);
  if (assinatura !== assinaturaVista) {
    setAssinaturaVista(assinatura);
    setLimite(LIVROS_POR_PAGINA);
  }
  const visiveis = resultado.slice(0, limite);
  const temMais = visiveis.length < resultado.length;
  const sentinela = useRef<HTMLDivElement>(null);
  const contagem = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = sentinela.current;
    if (!el || !temMais) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setLimite((l) => l + LIVROS_POR_PAGINA);
      },
      { rootMargin: "0px 0px 600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [temMais, limite]);

  // Foco previsível depois de remover um chip, limpar ou carregar mais (nunca no <body>).
  useEffect(() => {
    const alvo = focoDepois.current;
    if (!alvo) return;
    focoDepois.current = null;
    const r = raiz.current;
    let el: HTMLElement | null | undefined = null;
    if (alvo.tipo === "livro") el = r?.querySelector<HTMLElement>(`[data-indice="${alvo.indice}"]`);
    else if (alvo.tipo === "chip") el = r?.querySelector<HTMLElement>(`[data-chip="${alvo.chave}"]`);
    else if (alvo.tipo === "limpar") el = r?.querySelector<HTMLElement>("[data-limpar-tudo]");
    (el ?? contagem.current)?.focus({ preventScroll: alvo.tipo !== "livro" });
  });

  /** Depois de tirar o chip `i`: o próximo chip, senão "Limpar tudo", senão a contagem. */
  const focoAposTirar = (novo: Filtros, i: number): AlvoFoco => {
    const restantes = chipsAtivos(novo, sagas);
    if (restantes.length === 0) return { tipo: "contagem" };
    const proximo = restantes[i];
    return proximo ? { tipo: "chip", chave: proximo.chave } : { tipo: "limpar" };
  };

  const [folhaAberta, setFolhaAberta] = useState(false);
  const botaoFolha = useRef<HTMLButtonElement>(null);
  const [avisar, setAvisar] = useState<boolean | null>(null);
  const [avisarNoFim, setAvisarNoFim] = useState(false);
  // O "me avise" já vem aberto quando a busca não acha nada nem fora dos filtros. Se o
  // livro está no acervo, só fora destes filtros, ele não aparece: a saída é tirar os filtros.
  const foraDosFiltros = termo !== "" && semOsFiltros > 0;
  const mostrarFormVazio = !foraDosFiltros && (avisar ?? termo !== "");

  const aberto = ficha?.livro ?? null;
  // Só os atalhos que trazem livro do acervo de agora: nenhum leva a uma lista vazia.
  const procurados = useMemo(
    () => procuradosAgora().filter((p) => filtrar(livros, filtrosDoProcurado(p, "recentes")).length > 0),
    [livros],
  );

  const abrirPelaBusca = (livro: Livro) => {
    const naGrade = raiz.current?.querySelector<HTMLElement>(`[data-grade-livro="${livro.id}"]`);
    abrir(livro, naGrade);
  };

  return (
    <div ref={raiz}>
      <div className="mx-auto w-full max-w-[1400px] px-4 pt-8 md:px-8 md:pt-12 lg:px-12">
        <h1 className="titulo text-[32px] leading-10 md:text-[40px] md:leading-[48px]">Acervo completo</h1>
        <p className="mt-2 max-w-[640px] text-lg leading-7 text-texto-2 tabular-nums">
          {livros.length} livros usados, cada um com o estado do exemplar informado. Use a busca ou os filtros para
          achar o seu.
        </p>

        <div className="mt-6 max-w-[640px]">
          <CampoBusca
            livros={livros}
            valor={texto}
            onValor={(t) => {
              digitou.current = true;
              setTexto(t);
            }}
            rotulo="Buscar no acervo"
            onEnviar={(t) => {
              aplicar((f) => ({ ...f, q: t }));
              if (window.matchMedia("(pointer: coarse)").matches) (document.activeElement as HTMLElement | null)?.blur();
            }}
            onEscolherLivro={abrirPelaBusca}
            onEscolherAutor={(autor) => aplicar((f) => ({ ...f, q: autor }))}
            onEscolherCategoria={(c) =>
              aplicar((f) =>
                c.tipo === "genero"
                  ? { ...f, q: "", genero: f.genero.includes(c.slug) ? f.genero : [...f.genero, c.slug] }
                  : { ...f, q: "", idade: f.idade.includes(c.slug) ? f.idade : [...f.idade, c.slug] },
              )
            }
          />
        </div>

        {(procurados.length > 0 || sagas.length > 0) && (
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2.5">
            {sagas.length > 0 && (
              <button
                type="button"
                aria-pressed={filtros.saga === "todas"}
                onClick={() =>
                  aplicar((f) => ({ ...f, saga: f.saga === "todas" ? null : "todas" }))
                }
                className={`alvo-toque pressionavel inline-flex h-9 items-center rounded-pilula border px-3.5 text-sm font-semibold tabular-nums ${
                  filtros.saga === "todas"
                    ? "border-verde-acao bg-verde-acao text-superficie"
                    : "border-verde-acao/50 bg-verde-suave text-verde-acao hover:border-verde-acao"
                }`}
              >
                Sagas e kits ({sagas.length})
              </button>
            )}
            {procurados.length > 0 && (
              <>
                <p className="mr-1 ml-1 text-sm font-medium text-texto-3">Procurados agora:</p>
                <ul className="contents">
                  {procurados.map((p) => {
                    const alvo = filtrosDoProcurado(p, tela.ordem);
                    const ativo = escreverFiltros(alvo) === escreverFiltros({ ...tela, q: texto });
                    return (
                      <li key={p.rotulo}>
                        <button
                          type="button"
                          aria-pressed={ativo}
                          onClick={() =>
                            aplicar((f) => (ativo ? { ...FILTROS_VAZIOS, ordem: f.ordem } : { ...alvo, ordem: f.ordem }))
                          }
                          className={`alvo-toque pressionavel inline-flex h-9 items-center rounded-pilula border px-3.5 text-sm font-medium ${
                            ativo
                              ? "border-verde-acao bg-verde-suave text-verde-acao"
                              : "border-borda bg-superficie text-texto hover:border-verde-acao"
                          }`}
                        >
                          {p.rotulo}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        )}
      </div>

      <div className="mx-auto mt-8 w-full max-w-[1400px] px-4 pb-16 md:mt-10 md:px-8 md:pb-24 lg:grid lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-12 lg:px-12">
        <aside aria-labelledby={`${uid}-filtros`} className="hidden lg:block">
          <div
            data-lenis-prevent
            className="sticky top-[calc(var(--altura-cabecalho)+16px)] -mx-2 max-h-[calc(100svh-var(--altura-cabecalho)-32px)] overflow-y-auto overscroll-contain px-2 pb-6"
          >
            <h2 id={`${uid}-filtros`} className="sr-only">
              Filtros
            </h2>
            <PainelFiltros filtros={filtros} contagens={numeros} sagas={sagas} onMudar={aplicar} />
          </div>
        </aside>

        <section id="acervo" aria-labelledby={`${uid}-resultados`} className="min-w-0">
          <h2 id={`${uid}-resultados`} className="sr-only">
            Livros
          </h2>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <button
              ref={botaoFolha}
              type="button"
              onClick={() => setFolhaAberta(true)}
              aria-haspopup="dialog"
              className="pressionavel inline-flex h-11 items-center gap-2 rounded-m border-[1.5px] border-verde-acao bg-superficie px-4 font-semibold text-verde-acao hover:bg-verde-suave lg:hidden"
            >
              <IconeFiltro />
              Filtrar e ordenar
              {chips.length > 0 && (
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-pilula bg-verde-acao px-1.5 text-[13px] text-superficie tabular-nums">
                  <span className="sr-only">(</span>
                  {chips.length}
                  <span className="sr-only">{chips.length === 1 ? " ativo)" : " ativos)"}</span>
                </span>
              )}
            </button>
            <p
              ref={contagem}
              tabIndex={-1}
              aria-live="polite"
              className="rounded-p text-sm text-texto-2 tabular-nums md:text-base"
            >
              {filtrado
                ? resultado.length === 0
                  ? "Nenhum livro encontrado"
                  : `Mostrando ${resultado.length} de ${livros.length} ${livros.length === 1 ? "livro" : "livros"}`
                : `${livros.length} ${livros.length === 1 ? "livro" : "livros"} no acervo`}
            </p>
            <label className="hidden items-center gap-2 text-texto-2 lg:flex">
              Ordenar por
              <select
                value={tela.ordem}
                onChange={(e) => {
                  const ordem = e.target.value as Ordem;
                  aplicar((f) => ({ ...f, ordem }));
                }}
                className="h-11 cursor-pointer rounded-m border border-borda-campo bg-superficie px-3 py-[11px] leading-5 font-medium text-texto transition-[border-color] duration-150 ease-marca hover:border-texto-2"
              >
                {ORDENS.map((o) => (
                  <option key={o.slug} value={o.slug}>
                    {o.nome}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <AnimatePresence initial={false}>
            {chips.length > 0 && (
              <motion.ul
                aria-label="Filtros ativos"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15, ease: EASE_MARCA } }}
                transition={{ duration: 0.15, ease: EASE_MARCA }}
                className="mt-4 flex flex-wrap items-center gap-2"
              >
                <AnimatePresence initial={false} mode="popLayout">
                  {chips.map((c, i) => (
                    <motion.li
                      key={c.chave}
                      layout="position"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_MARCA } }}
                      transition={{ duration: 0.2, ease: EASE_MARCA }}
                    >
                      <button
                        type="button"
                        data-chip={c.chave}
                        onClick={() => {
                          const novo = c.remover(atual.current);
                          aplicar(novo, focoAposTirar(novo, i));
                        }}
                        aria-label={`Tirar o filtro ${c.rotulo}`}
                        className="alvo-toque pressionavel inline-flex h-9 items-center gap-1.5 rounded-pilula bg-verde-suave pr-2.5 pl-3.5 text-sm font-medium text-verde-acao hover:bg-sucesso-fundo"
                      >
                        <span className="max-w-[16rem] truncate">{c.rotulo}</span>
                        <IconeFechar width={16} height={16} />
                      </button>
                    </motion.li>
                  ))}
                  <motion.li key="limpar" layout="position" transition={{ duration: 0.2, ease: EASE_MARCA }}>
                    <button
                      type="button"
                      data-limpar-tudo
                      onClick={() => aplicar((f) => ({ ...FILTROS_VAZIOS, ordem: f.ordem }), { tipo: "contagem" })}
                      className="inline-flex h-11 items-center px-2 text-sm font-medium text-texto underline underline-offset-4 transition-colors duration-150 ease-marca hover:text-verde-acao"
                    >
                      Limpar tudo
                    </button>
                  </motion.li>
                </AnimatePresence>
              </motion.ul>
            )}
          </AnimatePresence>

          <div className="mt-6 md:mt-8">
            {resultado.length > 0 ? (
              <GradeLivros livros={visiveis} abertoId={abertoId} sagasValidas={sagasValidas} onAbrir={abrir} />
            ) : (
              <div className="flex flex-col items-center py-10 text-center md:py-14">
                <Simbolo className="h-16 w-auto" />
                <p role="status" className="mt-4 max-w-full text-lg [overflow-wrap:anywhere]">
                  {!termo
                    ? "Nenhum livro com esses filtros por enquanto."
                    : semOsFiltros > 0
                      ? `“${semAspas(termo)}” está no acervo, mas não com esses filtros.`
                      : `Nenhum livro encontrado para “${semAspas(termo)}”.`}
                </p>
                {aproximacao && (
                  <p className="mt-2 text-lg">
                    Você quis dizer{" "}
                    <button
                      type="button"
                      onClick={() =>
                        aplicar(
                          (f) => {
                            const comFiltros = { ...f, q: aproximacao };
                            return filtrar(livros, comFiltros).length > 0
                              ? comFiltros
                              : { ...FILTROS_VAZIOS, ordem: f.ordem, q: aproximacao };
                          },
                          { tipo: "contagem" },
                        )
                      }
                      className="inline-flex min-h-11 items-center font-semibold text-verde-acao underline underline-offset-4 hover:text-verde-acao-hover"
                    >
                      {aproximacao}
                    </button>
                    ?
                  </p>
                )}
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  {termo && semOsFiltros > 0 ? (
                    <button
                      type="button"
                      onClick={() => aplicar((f) => ({ ...FILTROS_VAZIOS, ordem: f.ordem, q: f.q }), { tipo: "contagem" })}
                      className="pressionavel inline-flex h-12 items-center rounded-m bg-verde-acao px-5 font-semibold text-superficie tabular-nums hover:bg-verde-acao-hover"
                    >
                      {semOsFiltros === 1 ? "Ver 1 livro sem os filtros" : `Ver ${semOsFiltros} livros sem os filtros`}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => aplicar((f) => ({ ...FILTROS_VAZIOS, ordem: f.ordem }), { tipo: "contagem" })}
                    className="pressionavel inline-flex h-12 items-center rounded-m border-[1.5px] border-verde-acao bg-superficie px-5 font-semibold text-verde-acao hover:bg-verde-suave"
                  >
                    {!termo ? "Limpar filtros" : temOutroFiltro ? "Limpar tudo" : "Limpar busca"}
                  </button>
                  {!mostrarFormVazio && !foraDosFiltros && (
                    <button
                      type="button"
                      onClick={() => setAvisar(true)}
                      className="pressionavel inline-flex h-12 items-center rounded-m bg-verde-acao px-5 font-semibold text-superficie tabular-nums hover:bg-verde-acao-hover"
                    >
                      Me avise quando chegar
                    </button>
                  )}
                </div>
                <AnimatePresence initial={false}>
                  {mostrarFormVazio && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6, transition: { duration: 0.15, ease: EASE_MARCA } }}
                      transition={{ duration: 0.25, ease: EASE_MARCA }}
                      className="mt-8 w-full max-w-[720px]"
                    >
                      <PecaProcura
                        key={assinatura}
                        sugestao={semAspas(filtros.q)}
                        filtros={assinatura}
                        onCancelar={() => setAvisar(false)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {temMais && (
              <div className="mt-12 flex flex-col items-center gap-3">
                <p className="text-sm text-texto-2 tabular-nums">
                  Você viu {visiveis.length} de {resultado.length} livros
                </p>
                <button
                  type="button"
                  onClick={() => {
                    // Mouse, toque ou teclado: o foco vai para o primeiro livro novo.
                    focoDepois.current = { tipo: "livro", indice: visiveis.length };
                    setLimite((l) => l + LIVROS_POR_PAGINA);
                  }}
                  className="pressionavel inline-flex h-12 items-center rounded-m border-[1.5px] border-verde-acao bg-superficie px-6 font-semibold text-verde-acao hover:bg-verde-suave"
                >
                  Carregar mais
                </button>
                <div ref={sentinela} aria-hidden className="h-px w-full" />
              </div>
            )}

            {resultado.length > 0 && !temMais && (
              <div className="mt-14 flex flex-col items-center text-center">
                <AnimatePresence mode="wait" initial={false}>
                  {avisarNoFim ? (
                    <motion.div
                      key="peca-procura"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6, transition: { duration: 0.15, ease: EASE_MARCA } }}
                      transition={{ duration: 0.25, ease: EASE_MARCA }}
                      className="w-full max-w-[720px]"
                    >
                      <PecaProcura sugestao={semAspas(filtros.q)} filtros={assinatura} onCancelar={() => setAvisarNoFim(false)} />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="convite-procura"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_MARCA } }}
                      transition={{ duration: 0.2, ease: EASE_MARCA }}
                      className="flex flex-col items-center"
                    >
                      <p className="text-texto-2">Não achou o que procurava?</p>
                      <button
                        type="button"
                        onClick={() => setAvisarNoFim(true)}
                        className="mt-1 inline-flex h-11 items-center font-semibold text-verde-acao underline underline-offset-4 transition-colors duration-150 ease-marca hover:text-verde-acao-hover"
                      >
                        A gente procura para você
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </section>
      </div>

      <AnimatePresence>
        {folhaAberta && (
          <FolhaFiltros
            livros={livros}
            filtros={{ ...tela, q: texto }}
            sagas={sagas}
            onAplicar={(f, porLayout) => {
              setFolhaAberta(false);
              // Virou computador: o botão da folha some, então o foco vai para a contagem.
              aplicar(f, porLayout ? { tipo: "contagem" } : undefined);
              if (!porLayout) requestAnimationFrame(() => botaoFolha.current?.focus({ preventScroll: true }));
            }}
            onFechar={() => {
              setFolhaAberta(false);
              requestAnimationFrame(() => botaoFolha.current?.focus({ preventScroll: true }));
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {aberto && ficha && (
          <LivroAberto
            key={ficha.chave}
            livro={aberto}
            voar={voar}
            naSacola={sacola.includes(aberto.id)}
            onAdicionar={() => adicionar(aberto.id)}
            onRemover={() => remover(aberto.id)}
            onVerSacola={() => {
              fechar();
              window.setTimeout(() => abrirSacola(), 60);
            }}
            onFechar={fechar}
            sugestoes={parecidos(aberto, livros)}
            onEscolherSugestao={trocar}
            volumesSaga={livrosDaSaga(aberto, livros)}
            idsSacola={sacola}
            onAdicionarVarios={(ids) => ids.forEach((id) => adicionar(id))}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function IconeFiltro() {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden>
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </svg>
  );
}
