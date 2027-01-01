"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useDeferredValue, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type RefObject } from "react";
import { AnimatePresence, motion } from "motion/react";
import { contarItens, tipoDaLista, TIPOS } from "@/data/categorias";
import { LIVROS_POR_PAGINA, sagasDisponiveis, type Livro } from "@/data/livros";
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
  ORDEM_PADRAO,
  ORDENS,
  temFiltro,
  trocarFiltros,
  trocarTipo,
  type Filtros,
  type Ordem,
} from "@/lib/filtrosAcervo";
import { IconeFechar } from "../Icones";
import { Simbolo } from "../Logo";
import { EASE_MARCA } from "../movimento";
import { useSacolaUi } from "../SacolaGaveta";
import { CampoBusca } from "./CampoBusca";
import { FolhaFiltros } from "./FolhaFiltros";
import { FolhaOrdem } from "./FolhaOrdem";
import { GradeLivros } from "./GradeLivros";
import { PainelFiltros } from "./PainelFiltros";
import { PecaProcura } from "./PecaProcura";
import { useLugarNaLista } from "./useLugarNaLista";

/** Espera para levar o texto digitado ao endereço (sem encher o histórico). */
const ATRASO_URL_MS = 400;

/**
 * Muda o endereço sem recarregar (o Next sincroniza useSearchParams com o histórico).
 * Troca só os filtros: outros parâmetros (utm_source…) ficam. Devolve false se o endereço já era esse.
 */
function irPara(f: Filtros, modo: "push" | "replace") {
  const { pathname, search, hash } = window.location;
  const url = `${pathname}${trocarFiltros(search, f)}${hash}`;
  if (`${pathname}${search}${hash}` === url) return false;
  if (modo === "push") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
  return true;
}

/** Para onde o foco vai depois do próximo render (remover chip, limpar, carregar mais). */
type AlvoFoco = { tipo: "chip"; chave: string } | { tipo: "limpar" } | { tipo: "contagem" } | { tipo: "livro"; indice: number };

/**
 * O acervo completo (/acervo): busca com sugestões, atalho das sagas, filtros
 * (coluna no computador, folha no celular) e a grade, de 50 em 50, pelo botão no fim.
 *
 * Os filtros da TELA são a verdade: cada clique parte do estado mais novo (não de um
 * useSearchParams que ainda não acompanhou o pushState) e o endereço é atualizado
 * logo em seguida. Quando o endereço muda por fora (voltar do navegador, link de
 * categoria), a tela adota o endereço. A busca digitada responde na hora e chega ao
 * endereço 400 ms depois.
 */
export function Acervo({ livros }: { livros: Livro[] }) {
  const params = useSearchParams();
  // Com um livro aberto, esta página fica escondida, mas continua lendo o endereço, que então é o do livro, sem
  // filtros. Se ela o adotasse, a grade ganharia os 50 primeiros do acervo e, na volta, eles sobrariam invisíveis.
  const naTela = usePathname() === "/acervo";
  // Com Cache Components o Next guarda páginas anteriores escondidas (Activity) no
  // documento: toda busca no DOM parte desta raiz, e os ids vêm de useId.
  const raiz = useRef<HTMLDivElement>(null);
  const uid = useId();
  const daUrl = useMemo(() => lerFiltros(params), [params]);
  const assinaturaUrl = escreverFiltros(daUrl);
  const { registrarCatalogo } = useSacolaUi();
  useEffect(() => registrarCatalogo(livros), [livros, registrarCatalogo]);

  // Estado da tela: filtros (tela) + texto do campo (texto, responde a cada tecla).
  const [tela, setTela] = useState<Filtros>(daUrl);
  const [texto, setTexto] = useState(daUrl.q);
  // Endereços que esta página escreveu e o useSearchParams ainda não mostrou.
  const [pendentes, setPendentes] = useState<string[]>([]);
  const [urlVista, setUrlVista] = useState(assinaturaUrl);
  // Muda quando a lista vem do endereço (voltar, link): a grade nasce de novo, sem animar a saída dos cartões velhos.
  // Com 300 deles num celular lento, essa animação segurava a lista nova por uns 6 segundos; assim, são 3.
  const [versaoGrade, setVersaoGrade] = useState(0);
  if (naTela && assinaturaUrl !== urlVista) {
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
      setVersaoGrade((v) => v + 1);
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
  // Só o que a pessoa DIGITOU vai para o endereço por aqui. Sem isso, uma cópia da
  // página que o Next reexibe (voltar do navegador com Cache Components) regravaria
  // o estado dela por cima do endereço restaurado.
  const digitou = useRef(false);
  const levarTextoAoEndereco = () => {
    if (!digitou.current) return;
    digitou.current = false;
    escrever({ ...atual.current }, "replace");
  };
  const levarTexto = useRef(levarTextoAoEndereco);
  useLayoutEffect(() => {
    levarTexto.current = levarTextoAoEndereco;
  });
  useEffect(() => {
    const t = window.setTimeout(() => levarTexto.current(), ATRASO_URL_MS);
    return () => window.clearTimeout(t);
  }, [texto]);

  const focoDepois = useRef<AlvoFoco | null>(null);

  // Os cartões novos entram embaixo do dedo de quem tocou em "Carregar mais" ou "Limpar": um segundo toque seguido
  // abriria um livro sem querer. Por isso, a grade ignora o toque até a pessoa parar por 0,6 s.
  const mexeuEm = useRef(Number.NEGATIVE_INFINITY);
  const segurarToque = (e: MouseEvent<HTMLElement>) => {
    // detail 0 é teclado: Enter no livro que recebeu o foco continua valendo.
    if (e.detail === 0 || e.timeStamp - mexeuEm.current > 600) return;
    if (!(e.target as Element).closest("[data-livro]")) return;
    mexeuEm.current = e.timeStamp;
    e.preventDefault();
    e.stopPropagation();
  };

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
  const totalHqs = useMemo(() => livros.filter((l) => l.genero === "hq").length, [livros]);
  const totalLivros = livros.length - totalHqs;
  // Acervo só de livros (ou só de HQs): não há o que separar.
  const temOsDois = totalHqs > 0 && totalLivros > 0;
  /** O que está na lista de agora: decide entre "65 livros", "39 HQs" e "321 livros e HQs". */
  const tipoNaTela = filtros.tipo ?? tipoDaLista(resultado);
  const chips = chipsAtivos(filtros, sagas);
  const filtrado = temFiltro(filtros);

  // Tela vazia com busca: o termo existe fora destes filtros? Ou há uma aproximação?
  const termo = filtros.q.trim();
  const temOutroFiltro = temFiltro({ ...filtros, q: "" });
  const vazio = resultado.length === 0;
  const semOsFiltros = useMemo(
    () => (vazio && termo ? filtrar(livros, { ...FILTROS_VAZIOS, q: termo }) : []),
    [vazio, termo, livros],
  );
  const aproximacao = useMemo(
    () => (vazio && termo && semOsFiltros.length === 0 ? quisDizer(livros, termo) : null),
    [vazio, termo, semOsFiltros, livros],
  );

  // 50 por vez, só quando a pessoa pede: a página tem fim. Volta para 50 quando os filtros mudam.
  const assinatura = escreverFiltros(filtros);
  const [limite, setLimite] = useState(LIVROS_POR_PAGINA);
  const [assinaturaVista, setAssinaturaVista] = useState(assinatura);
  if (assinatura !== assinaturaVista) {
    setAssinaturaVista(assinatura);
    setLimite(LIVROS_POR_PAGINA);
  }
  useLugarNaLista({ raiz, caminho: "/acervo", limite, onLimite: setLimite });
  const visiveis = resultado.slice(0, limite);
  const temMais = visiveis.length < resultado.length;
  const contagem = useRef<HTMLParagraphElement>(null);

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

  const [folha, setFolha] = useState<"filtros" | "ordem" | null>(null);
  const botaoFolha = useRef<HTMLButtonElement>(null);
  const botaoOrdem = useRef<HTMLButtonElement>(null);
  /** Fecha a folha e devolve o foco ao botão que a abriu. */
  const fecharFolha = (botao: RefObject<HTMLButtonElement | null>) => {
    setFolha(null);
    requestAnimationFrame(() => botao.current?.focus({ preventScroll: true }));
  };
  const [avisar, setAvisar] = useState<boolean | null>(null);
  const [avisarNoFim, setAvisarNoFim] = useState(false);
  // O "me avise" já vem aberto quando a busca não acha nada nem fora dos filtros. Se o
  // livro está no acervo, só fora destes filtros, ele não aparece: a saída é tirar os filtros.
  const foraDosFiltros = termo !== "" && semOsFiltros.length > 0;
  const mostrarFormVazio = !foraDosFiltros && (avisar ?? termo !== "");

  return (
    <div ref={raiz}>
      <div className="mx-auto w-full max-w-[1400px] px-4 pt-8 md:px-8 md:pt-12 lg:px-12">
        <h1 className="titulo text-[48px] leading-[0.98] md:text-[60px]">acervo completo</h1>
        <p className="mt-2 max-w-[640px] text-lg leading-7 text-texto-2 tabular-nums">
          {temOsDois
            ? `${contarItens(totalLivros, "livros")} e ${contarItens(totalHqs, "hq")} de segunda mão`
            : contarItens(livros.length, totalHqs > 0 ? "hq" : "livros")}
          , com o estado de cada exemplar informado. Use a busca ou os filtros para achar o seu.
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
            // Abriu um livro no meio da digitação: a busca já fica no endereço, para o voltar encontrar.
            onEscolherLivro={levarTextoAoEndereco}
            onEscolherAutor={(autor) => aplicar((f) => ({ ...f, q: autor }))}
            onEscolherCategoria={(c) =>
              aplicar((f) =>
                c.tipo === "genero" && c.slug === "hq"
                  ? { ...trocarTipo(f, "hq", sagas), q: "" }
                  : c.tipo === "genero"
                  ? { ...f, q: "", tipo: f.tipo === "hq" ? null : f.tipo, genero: f.genero.includes(c.slug) ? f.genero : [...f.genero, c.slug] }
                  : { ...f, q: "", idade: f.idade.includes(c.slug) ? f.idade : [...f.idade, c.slug] },
              )
            }
          />
        </div>

        {/* Desligado, o botão é neutro: pintado, parecia que a pessoa já estava dentro das sagas. */}
        {sagas.length > 0 && (
          <button
            type="button"
            aria-pressed={filtros.saga === "todas"}
            onClick={() => aplicar((f) => ({ ...f, saga: f.saga === "todas" ? null : "todas" }))}
            className={`alvo-toque pressionavel mt-4 inline-flex h-9 items-center rounded-pilula border px-3.5 text-sm font-medium tabular-nums ${
              filtros.saga === "todas"
                ? "border-verde-acao bg-verde-acao text-superficie"
                : "border-borda bg-superficie text-texto-2 hover:border-verde-acao hover:text-texto"
            }`}
          >
            Sagas e kits ({sagas.length})
          </button>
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
            <PainelFiltros livros={livros} filtros={filtros} contagens={numeros} sagas={sagas} onMudar={aplicar} />
          </div>
        </aside>

        <section id="acervo" aria-labelledby={`${uid}-resultados`} className="min-w-0">
          <h2 id={`${uid}-resultados`} className="sr-only">
            Livros
          </h2>
          {/* No computador, a mesma escolha é o primeiro grupo da coluna de filtros, sempre à vista. */}
          {temOsDois && (
            <div role="group" aria-label="Mostrar livros ou HQs" className="mb-4 flex rounded-pilula border border-borda bg-superficie p-1 lg:hidden">
              {[{ slug: null, nome: "Todos" }, ...TIPOS].map((t) => {
                const ativo = filtros.tipo === t.slug;
                return (
                  <button
                    key={t.nome}
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => aplicar((f) => trocarTipo(f, t.slug, sagas))}
                    className={`pressionavel h-11 min-w-0 flex-1 rounded-pilula px-2 text-[15px] font-semibold whitespace-nowrap ${
                      ativo ? "bg-verde-acao text-superficie" : "text-texto-2 hover:text-texto"
                    }`}
                  >
                    {t.nome}
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            {/* No computador não há botões: os filtros são a coluna ao lado e a ordem é a caixa à direita. */}
            <div className="flex w-full gap-2 sm:w-auto lg:hidden">
              <button
                ref={botaoFolha}
                type="button"
                onClick={() => setFolha("filtros")}
                aria-haspopup="dialog"
                className={BOTAO_FOLHA}
              >
                <IconeFiltro />
                Filtrar
                {chips.length > 0 && (
                  <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-pilula bg-verde-acao px-1.5 text-[13px] text-superficie tabular-nums">
                    <span className="sr-only">(</span>
                    {chips.length}
                    <span className="sr-only">{chips.length === 1 ? " ativo)" : " ativos)"}</span>
                  </span>
                )}
              </button>
              <button
                ref={botaoOrdem}
                type="button"
                onClick={() => setFolha("ordem")}
                aria-haspopup="dialog"
                className={BOTAO_FOLHA}
              >
                <IconeOrdem />
                Ordenar
              </button>
            </div>
            <p
              ref={contagem}
              tabIndex={-1}
              aria-live="polite"
              className="rounded-p text-sm text-texto-2 tabular-nums md:text-base"
            >
              {filtrado
                ? resultado.length === 0
                  ? tipoNaTela === "hq"
                    ? "Nenhuma HQ encontrada"
                    : "Nenhum livro encontrado"
                  : `Mostrando ${contarItens(resultado.length, tipoNaTela)}`
                : `${contarItens(livros.length, tipoNaTela)} no acervo`}
              {/* O botão "Ordenar" não diz a ordem escolhida; no computador, a caixa diz. */}
              {tela.ordem !== ORDEM_PADRAO && resultado.length > 0 && (
                <span className="lg:hidden"> · {ORDENS.find((o) => o.slug === tela.ordem)?.nome}</span>
              )}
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

          <div className="mt-6 md:mt-8" onClickCapture={segurarToque}>
            {resultado.length > 0 ? (
              <GradeLivros key={versaoGrade} livros={visiveis} sagasValidas={sagasValidas} />
            ) : (
              <div className="flex flex-col items-center py-10 text-center md:py-14">
                <Simbolo className="h-16 w-auto" />
                <p role="status" className="mt-4 max-w-full text-lg [overflow-wrap:anywhere]">
                  {!termo
                    ? `${filtros.tipo === "hq" ? "Nenhuma HQ" : "Nenhum livro"} com esses filtros por enquanto.`
                    : semOsFiltros.length > 0
                      ? `“${semAspas(termo)}” está no acervo, mas não com esses filtros.`
                      : `${filtros.tipo === "hq" ? "Nenhuma HQ encontrada" : "Nenhum livro encontrado"} para “${semAspas(termo)}”.`}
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
                  {termo && semOsFiltros.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => aplicar((f) => ({ ...FILTROS_VAZIOS, ordem: f.ordem, q: f.q }), { tipo: "contagem" })}
                      className="pressionavel inline-flex h-12 items-center rounded-m bg-verde-acao px-5 font-semibold text-superficie tabular-nums hover:bg-verde-acao-hover"
                    >
                      Ver {contarItens(semOsFiltros.length, tipoDaLista(semOsFiltros))} sem os filtros
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={(e) => {
                      mexeuEm.current = e.timeStamp;
                      aplicar((f) => ({ ...FILTROS_VAZIOS, ordem: f.ordem }), { tipo: "contagem" });
                    }}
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

            {/* Só para leitor de tela: quantos há na lista depois de carregar mais. */}
            <p role="status" className="sr-only">
              {limite > LIVROS_POR_PAGINA && resultado.length > LIVROS_POR_PAGINA
                ? `Mostrando ${visiveis.length} de ${contarItens(resultado.length, tipoNaTela)}`
                : ""}
            </p>

            {temMais && (
              <div className="mt-12 flex flex-col items-center gap-3 border-t border-borda pt-8">
                <p className="text-texto-2 tabular-nums">
                  Você viu {visiveis.length} de {contarItens(resultado.length, tipoNaTela)}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    mexeuEm.current = e.timeStamp;
                    // Mouse, toque ou teclado: o foco vai para o primeiro livro novo.
                    focoDepois.current = { tipo: "livro", indice: visiveis.length };
                    setLimite((l) => l + LIVROS_POR_PAGINA);
                  }}
                  className="pressionavel inline-flex h-12 w-full items-center justify-center rounded-m bg-verde-acao px-6 font-semibold text-superficie tabular-nums hover:bg-verde-acao-hover sm:w-auto"
                >
                  {resultado.length - visiveis.length > LIVROS_POR_PAGINA
                    ? `Carregar mais ${LIVROS_POR_PAGINA}`
                    : resultado.length - visiveis.length === 1
                      ? "Carregar o último"
                      : `Carregar os últimos ${resultado.length - visiveis.length}`}
                </button>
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
        {folha === "filtros" && (
          <FolhaFiltros
            key="filtros"
            livros={livros}
            filtros={{ ...tela, q: texto }}
            sagas={sagas}
            onAplicar={(f, porLayout) => {
              // Virou computador: o botão da folha some, então o foco vai para a contagem.
              aplicar(f, porLayout ? { tipo: "contagem" } : undefined);
              if (porLayout) setFolha(null);
              else fecharFolha(botaoFolha);
            }}
            onFechar={() => fecharFolha(botaoFolha)}
          />
        )}
        {folha === "ordem" && (
          <FolhaOrdem
            key="ordem"
            ordem={tela.ordem}
            onEscolher={(ordem) => {
              aplicar((f) => ({ ...f, ordem }));
              fecharFolha(botaoOrdem);
            }}
            onFechar={(porLayout) => {
              if (!porLayout) return fecharFolha(botaoOrdem);
              setFolha(null);
              focoDepois.current = { tipo: "contagem" };
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

const BOTAO_FOLHA =
  "pressionavel inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-m border-[1.5px] border-verde-acao bg-superficie px-3 font-semibold text-verde-acao hover:bg-verde-suave sm:flex-none sm:px-4";

function IconeOrdem() {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8 5v14M4.5 15.5 8 19l3.5-3.5M16 19V5M12.5 8.5 16 5l3.5 3.5" />
    </svg>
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
