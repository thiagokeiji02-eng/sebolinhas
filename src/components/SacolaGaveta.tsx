"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { Copy, Trash2, Undo2 } from "lucide-react";
import { separarEstado, type Livro } from "@/data/livros";
import {
  formatarCep,
  formatarPrecoSacola,
  linkWhatsappSacola,
  montarMensagemSacola,
  resumoPrecosSacola,
  useSacola,
} from "@/lib/sacola";
import { formatarPreco } from "@/data/livros";
import { useModal } from "@/lib/useModal";
import { IconeCheck, IconeFechar, IconeSacola, IconeSeta } from "./Icones";
import { EtapaPagamento } from "./sacola/EtapaPagamento";
import { PARCELAS_MAXIMAS } from "@/data/loja";
import { EASE_MARCA } from "./movimento";

type ContextoSacolaUi = {
  aberta: boolean;
  abrirSacola: (origem?: HTMLElement | null) => void;
  fecharSacola: (devolverFoco?: boolean) => void;
  registrarCatalogo: (livros: Livro[], abrirLivro: (livro: Livro) => void) => void;
};

const SacolaUiContext = createContext<ContextoSacolaUi>({
  aberta: false,
  abrirSacola: () => {},
  fecharSacola: () => {},
  registrarCatalogo: () => {},
});

export function useSacolaUi() {
  return useContext(SacolaUiContext);
}

export function ProvedorSacola({
  pagina,
  livros: livrosProp,
  onAbrirLivro,
  children,
}: {
  pagina: "inicio" | "acervo";
  livros?: Livro[];
  onAbrirLivro?: (livro: Livro) => void;
  children: ReactNode;
}) {
  const { ids, remover, restaurar, limpar, sincronizarDisponiveis } = useSacola();
  const [aberta, setAberta] = useState(false);
  const [catalogoExtra, setCatalogoExtra] = useState<Livro[]>([]);
  const [retiradosAviso, setRetiradosAviso] = useState(0);
  const origemFocoRef = useRef<HTMLElement | null>(null);
  const devolverFocoRef = useRef(true);
  const abrirExtraRef = useRef<((livro: Livro) => void) | undefined>(undefined);
  const abrirPropRef = useRef(onAbrirLivro);

  useEffect(() => {
    abrirPropRef.current = onAbrirLivro;
  }, [onAbrirLivro]);

  const catalogo = livrosProp ?? catalogoExtra;

  const registrarCatalogo = useCallback((lista: Livro[], abrirLivro: (livro: Livro) => void) => {
    abrirExtraRef.current = abrirLivro;
    setCatalogoExtra((atual) => (atual === lista ? atual : lista));
  }, []);

  // Assim que o catálogo chega, tira da sacola o que foi vendido ou saiu do estoque. Sem isto o
  // contador do cabeçalho contava livros indisponíveis até a pessoa abrir a sacola.
  // O aviso fica guardado e aparece na próxima vez que ela abrir.
  useEffect(() => {
    if (catalogo.length === 0) return;
    const retirados = sincronizarDisponiveis(new Set(catalogo.map((l) => l.id)));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reflete uma sincronização externa (localStorage × catálogo)
    if (retirados.length > 0) setRetiradosAviso((n) => n + retirados.length);
  }, [catalogo, ids, sincronizarDisponiveis]);

  const abrirSacola = useCallback(
    (origem?: HTMLElement | null) => {
      origemFocoRef.current = origem ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      devolverFocoRef.current = true;
      if (catalogo.length > 0) {
        const retirados = sincronizarDisponiveis(new Set(catalogo.map((l) => l.id)));
        if (retirados.length > 0) setRetiradosAviso((n) => n + retirados.length);
      }
      setAberta(true);
    },
    [catalogo, sincronizarDisponiveis],
  );

  const fecharSacola = useCallback((devolverFoco = true) => {
    devolverFocoRef.current = devolverFoco;
    setAberta(false);
    setRetiradosAviso(0);
  }, []);

  const abrirLivro = useCallback((livro: Livro) => {
    const fn = abrirPropRef.current ?? abrirExtraRef.current;
    fn?.(livro);
  }, []);

  const aoSairCompletamente = useCallback(() => {
    if (!devolverFocoRef.current) return;
    const alvo = origemFocoRef.current;
    if (alvo && document.contains(alvo)) {
      alvo.focus({ preventScroll: true });
    }
  }, []);

  const valor = useMemo<ContextoSacolaUi>(
    () => ({ aberta, abrirSacola, fecharSacola, registrarCatalogo }),
    [aberta, abrirSacola, fecharSacola, registrarCatalogo],
  );

  return (
    <SacolaUiContext.Provider value={valor}>
      {children}
      <AnimatePresence>
        {aberta && (
          <SacolaGaveta
            key="gaveta-sacola"
            pagina={pagina}
            ids={ids}
            catalogo={catalogo}
            retiradosAviso={retiradosAviso}
            onDispensarAviso={() => setRetiradosAviso(0)}
            onFechar={fecharSacola}
            onRemover={remover}
            onRestaurar={restaurar}
            onLimpar={limpar}
            onAbrirLivro={abrirLivro}
            aoSairCompletamente={aoSairCompletamente}
          />
        )}
      </AnimatePresence>
    </SacolaUiContext.Provider>
  );
}

async function copiarTexto(texto: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      // Tenta fallback simples abaixo.
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const ta = document.createElement("textarea");
    ta.value = texto;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function SacolaGaveta({
  pagina,
  ids,
  catalogo,
  retiradosAviso,
  onDispensarAviso,
  onFechar,
  onRemover,
  onRestaurar,
  onLimpar,
  onAbrirLivro,
  aoSairCompletamente,
}: {
  pagina: "inicio" | "acervo";
  ids: string[];
  catalogo: Livro[];
  retiradosAviso: number;
  onDispensarAviso: () => void;
  onFechar: (devolverFoco?: boolean) => void;
  onRemover: (id: string) => void;
  onRestaurar: (id: string, indice?: number) => void;
  onLimpar: () => void;
  onAbrirLivro: (livro: Livro) => void;
  aoSairCompletamente: () => void;
}) {
  const router = useRouter();
  const reduzir = useReducedMotion() ?? false;
  const presente = useIsPresent();
  const caixaRef = useRef<HTMLDivElement>(null);
  const botaoFecharRef = useRef<HTMLButtonElement>(null);
  const desfazerRef = useRef<HTMLButtonElement>(null);
  const idTitulo = useId();
  const idCep = useId();

  const [cep, setCep] = useState("");
  const [etapa, setEtapa] = useState<"sacola" | "pagamento">("sacola");
  const [confirmarLimpar, setConfirmarLimpar] = useState(false);
  const [avisoCopia, setAvisoCopia] = useState<null | "copiada" | "sem-numero" | "erro">(null);
  // Removidos nos últimos 5 s (em ordem). "Desfazer" devolve todos, cada um na posição de antes.
  const [removidos, setRemovidos] = useState<{ livro: Livro; indice: number }[]>([]);
  const timerRemovidoRef = useRef<number | undefined>(undefined);
  const timerCopiaRef = useRef<number | undefined>(undefined);
  const timerLimparRef = useRef<number | undefined>(undefined);

  useModal(caixaRef, presente);

  // Foca o botão Fechar ao abrir — nunca o campo de CEP, para não abrir o teclado no celular.
  useEffect(() => {
    botaoFecharRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    return () => {
      window.clearTimeout(timerRemovidoRef.current);
      window.clearTimeout(timerCopiaRef.current);
      window.clearTimeout(timerLimparRef.current);
      aoSairCompletamente();
    };
  }, [aoSairCompletamente]);

  useEffect(() => {
    if (!presente) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onFechar(true);
      }
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [presente, onFechar]);

  const porId = useMemo(() => new Map(catalogo.map((l) => [l.id, l])), [catalogo]);
  const itens = useMemo(
    () => ids.map((id) => porId.get(id)).filter((l): l is Livro => Boolean(l)),
    [ids, porId],
  );
  const carregandoCatalogo = ids.length > 0 && catalogo.length === 0;

  const { soma, comPreco, semPreco } = useMemo(() => resumoPrecosSacola(itens), [itens]);
  const urlWhatsapp = useMemo(() => linkWhatsappSacola(itens, cep), [itens, cep]);
  // Pagamento online só quando todos os livros têm preço; "A combinar" segue pelo WhatsApp.
  const pagavel = itens.length > 0 && comPreco === itens.length;
  const emPagamento = etapa === "pagamento" && !carregandoCatalogo;

  const handleRemoverItem = (livro: Livro, indice: number) => {
    onRemover(livro.id);
    setConfirmarLimpar(false);
    setRemovidos((atual) => [...atual, { livro, indice }]);
    window.clearTimeout(timerRemovidoRef.current);
    timerRemovidoRef.current = window.setTimeout(() => setRemovidos([]), 5000);
    requestAnimationFrame(() => desfazerRef.current?.focus({ preventScroll: true }));
  };

  const handleDesfazer = () => {
    if (removidos.length === 0) return;
    window.clearTimeout(timerRemovidoRef.current);
    // Do último para o primeiro: cada índice foi medido na lista daquele momento.
    for (const { livro, indice } of [...removidos].reverse()) onRestaurar(livro.id, indice);
    setRemovidos([]);
  };

  // "Limpar sacola" pede um segundo toque; se ele não vier em 4 s, desarma.
  const handleLimpar = () => {
    window.clearTimeout(timerLimparRef.current);
    if (!confirmarLimpar) {
      setConfirmarLimpar(true);
      timerLimparRef.current = window.setTimeout(() => setConfirmarLimpar(false), 4000);
      return;
    }
    setConfirmarLimpar(false);
    setRemovidos([]);
    onLimpar();
  };

  const handleCopiar = async (origemSemNumero = false) => {
    const ok = await copiarTexto(montarMensagemSacola(itens, cep));
    window.clearTimeout(timerCopiaRef.current);
    if (!ok) {
      setAvisoCopia("erro");
    } else {
      setAvisoCopia(origemSemNumero ? "sem-numero" : "copiada");
    }
    timerCopiaRef.current = window.setTimeout(() => setAvisoCopia(null), 4500);
  };

  const handleVerLivro = (livro: Livro) => {
    onFechar(false);
    window.setTimeout(() => onAbrirLivro(livro), 40);
  };

  const handleExplorar = () => {
    if (pagina === "inicio") {
      onFechar(false);
      router.push("/acervo");
    } else {
      onFechar(true);
    }
  };

  const duracaoPainel = reduzir ? 0.16 : 0.24;

  return (
    <div
      ref={caixaRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={presente ? idTitulo : undefined}
      aria-hidden={presente ? undefined : true}
      data-lenis-prevent
      className={`fixed inset-0 z-50 ${presente ? "" : "pointer-events-none"}`}
    >
      <motion.div
        aria-hidden
        onClick={() => onFechar(true)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: EASE_MARCA }}
        className="fixed inset-0 bg-tinta/55"
      />

      <motion.div
        initial={reduzir ? { opacity: 0 } : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0, x: 0 }}
        exit={reduzir ? { opacity: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: duracaoPainel, ease: EASE_MARCA }}
        className="fixed inset-x-0 bottom-0 flex max-h-[90dvh] flex-col rounded-t-g border-t border-borda bg-superficie shadow-3 md:inset-y-0 md:right-0 md:bottom-0 md:left-auto md:max-h-none md:w-full md:max-w-[440px] md:rounded-none md:rounded-l-g md:border-t-0 md:border-l"
      >
        {/* Cabeçalho fixo */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-borda px-5 py-4">
          <div className="flex items-baseline gap-2.5">
            <h2 id={idTitulo} className="titulo text-[22px] leading-[30px] text-texto">
              {emPagamento ? "Finalizar pedido" : "Sua sacola"}
            </h2>
            <span className="text-sm font-medium text-texto-3 tabular-nums">
              {ids.length === 0 ? "vazia" : ids.length === 1 ? "1 livro" : `${ids.length} livros`}
            </span>
          </div>
          <button
            ref={botaoFecharRef}
            type="button"
            onClick={() => onFechar(true)}
            aria-label="Fechar sacola"
            className="pressionavel inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-m px-3 font-medium text-texto hover:bg-superficie-2"
          >
            <IconeFechar />
            <span className="sr-only sm:not-sr-only">Fechar</span>
          </button>
        </header>

        {/* Avisos discretos (exemplares vendidos retirados ou desfazer remoção) */}
        {(retiradosAviso > 0 || removidos.length > 0) && (
          <div className="shrink-0 space-y-2 border-b border-borda bg-superficie-2 px-5 py-3">
            {retiradosAviso > 0 && (
              <div role="status" className="flex items-start justify-between gap-3 rounded-m bg-aviso-fundo px-3 py-2 text-sm text-aviso">
                <p>
                  {retiradosAviso === 1
                    ? "Um livro que estava na sua sacola não está mais disponível e foi retirado."
                    : `${retiradosAviso} livros que estavam na sua sacola não estão mais disponíveis e foram retirados.`}
                </p>
                <button
                  type="button"
                  onClick={onDispensarAviso}
                  className="-my-2 -mr-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-p px-2 font-semibold underline underline-offset-2"
                >
                  Ok
                </button>
              </div>
            )}
            {removidos.length > 0 && (
              <div role="status" className="flex items-center justify-between gap-3 rounded-m bg-superficie px-3 py-2 text-sm text-texto-2 ring-1 ring-borda">
                <span className="min-w-0 truncate">
                  {removidos.length === 1 ? (
                    <>
                      Removido: <strong className="font-medium text-texto">{removidos[0].livro.titulo}</strong>
                    </>
                  ) : (
                    <>
                      Removidos: <strong className="font-medium text-texto">{removidos.length} livros</strong>
                    </>
                  )}
                </span>
                <button
                  ref={desfazerRef}
                  type="button"
                  onClick={handleDesfazer}
                  className="-my-1 inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-p px-2.5 font-semibold text-verde-acao hover:bg-verde-suave"
                >
                  <Undo2 size={15} strokeWidth={1.75} aria-hidden />
                  Desfazer
                </button>
              </div>
            )}
          </div>
        )}

        {emPagamento && (
          <EtapaPagamento
            itens={itens}
            onVoltar={() => setEtapa("sacola")}
            onRemover={onRemover}
          />
        )}

        {/* Lista de exemplares ou estado vazio */}
        <div
          data-lenis-prevent
          hidden={emPagamento}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4"
        >
          {carregandoCatalogo ? (
            <div aria-busy="true" className="space-y-3 py-4">
              {ids.map((id) => (
                <div key={id} className="h-24 rounded-m bg-superficie-2" />
              ))}
            </div>
          ) : itens.length === 0 ? (
            <div className="flex flex-col items-center px-2 py-12 text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-pilula bg-superficie-2 text-texto-2">
                <IconeSacola />
              </span>
              <p className="titulo mt-4 text-[22px] leading-7 text-texto">Sua sacola está vazia</p>
              <p className="mt-2 max-w-[30ch] text-sm leading-6 text-texto-2">
                Cada exemplar aqui é único. Quando encontrar um livro, adicione para reservar pelo WhatsApp.
              </p>
              <button
                type="button"
                onClick={handleExplorar}
                className="pressionavel mt-6 inline-flex h-12 items-center gap-2 rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover"
              >
                Explorar o acervo
                <IconeSeta />
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-borda">
              {itens.map((livro, indice) => {
                const { categoria } = separarEstado(livro.estado);
                return (
                  <li key={livro.id} className="flex items-start gap-3.5 py-3.5 first:pt-1 last:pb-1">
                    <button
                      type="button"
                      onClick={() => handleVerLivro(livro)}
                      aria-label={`Abrir detalhes de ${livro.titulo}`}
                      className="relative aspect-[472/684] w-14 shrink-0 overflow-hidden rounded-p bg-superficie-2 shadow-1"
                    >
                      <Image
                        src={livro.capa}
                        alt=""
                        fill
                        sizes="64px"
                        unoptimized={livro.capa.startsWith("/api/capa")}
                        className="object-cover"
                      />
                    </button>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => handleVerLivro(livro)}
                        className="-my-3 inline-flex min-h-11 items-center text-left font-medium leading-5 text-texto hover:underline"
                      >
                        <span className="line-clamp-2">{livro.titulo}</span>
                      </button>
                      <p className="mt-0.5 truncate text-sm text-texto-2">{livro.autor}</p>
                      <p className="mt-1 text-xs text-texto-3 tabular-nums">
                        {livro.id} · {categoria}
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-texto tabular-nums">
                        {formatarPrecoSacola(livro.preco)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoverItem(livro, indice)}
                      aria-label={`Remover ${livro.titulo} da sacola`}
                      className="pressionavel -mr-1 inline-flex h-11 min-w-11 shrink-0 items-center justify-center rounded-m text-texto-3 hover:bg-superficie-2 hover:text-erro"
                    >
                      <Trash2 size={18} strokeWidth={1.75} aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Rodapé com subtotal e "Pagar agora" (todos os livros com preço) */}
        {itens.length > 0 && !emPagamento && pagavel && (
          <footer className="shrink-0 space-y-3 border-t border-borda bg-superficie-2 px-5 py-4">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-medium text-texto-2">Subtotal</span>
              <p className="text-lg font-semibold text-texto tabular-nums">{formatarPreco(soma)}</p>
            </div>
            <p className="text-xs leading-5 text-texto-3">
              Frete ou retirada na próxima etapa. Pix, cartão em até {PARCELAS_MAXIMAS}x ou boleto pelo Mercado Pago.
            </p>
            <button
              type="button"
              onClick={() => {
                setRemovidos([]);
                setEtapa("pagamento");
              }}
              className="pressionavel inline-flex h-12 w-full items-center justify-center gap-2 rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover"
            >
              Pagar agora
              <IconeSeta />
            </button>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => void handleCopiar(false)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-m px-2 text-sm font-medium text-texto-2 hover:bg-superficie hover:text-texto"
              >
                {avisoCopia === "copiada" ? (
                  <>
                    <IconeCheck width={16} height={16} />
                    Lista copiada
                  </>
                ) : (
                  <>
                    <Copy size={15} strokeWidth={1.75} aria-hidden />
                    Copiar lista do pedido
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleLimpar}
                className={`inline-flex min-h-11 items-center rounded-m px-2.5 text-sm font-medium ${
                  confirmarLimpar
                    ? "bg-erro-fundo font-semibold text-erro"
                    : "text-texto-3 hover:bg-superficie hover:text-erro"
                }`}
              >
                {confirmarLimpar ? "Confirmar limpeza" : "Limpar sacola"}
              </button>
            </div>
          </footer>
        )}

        {/* Rodapé antigo (algum livro "A combinar"): pedido pelo WhatsApp, com CEP opcional */}
        {itens.length > 0 && !emPagamento && !pagavel && (
          <footer className="shrink-0 space-y-3 border-t border-borda bg-superficie-2 px-5 py-4">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-medium text-texto-2">
                {comPreco === 0 ? "Valor total" : semPreco > 0 ? "Subtotal parcial" : "Subtotal"}
              </span>
              <div className="text-right">
                <p className="text-lg font-semibold text-texto tabular-nums">
                  {comPreco === 0 ? "A combinar" : formatarPreco(soma)}
                </p>
                {comPreco > 0 && semPreco > 0 && (
                  <p className="text-xs text-texto-3 tabular-nums">
                    + {semPreco === 1 ? "1 livro a combinar" : `${semPreco} livros a combinar`}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label htmlFor={idCep} className="text-sm text-texto-2">
                CEP para frete <span className="text-texto-3">(opcional)</span>
              </label>
              <input
                id={idCep}
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                placeholder="00000-000"
                value={cep}
                aria-describedby={cep.length > 0 && cep.replace(/\D/g, "").length < 8 ? `${idCep}-dica` : undefined}
                onChange={(e) => setCep(formatarCep(e.target.value))}
                className="h-11 w-36 rounded-m border border-borda-campo bg-superficie px-3 text-base text-texto tabular-nums placeholder:text-texto-3 focus:border-verde-acao focus:outline-2 focus:outline-offset-1 focus:outline-foco"
              />
            </div>

            {cep.length > 0 && cep.replace(/\D/g, "").length < 8 ? (
              <p id={`${idCep}-dica`} className="text-xs text-aviso">
                Falta completar o CEP (8 números). Sem ele, o frete é combinado no WhatsApp.
              </p>
            ) : (
              <p className="text-xs text-texto-3">
                {comPreco > 0
                  ? "Livros “a combinar” não têm pagamento online: o pedido segue pelo WhatsApp."
                  : "Frete e entrega combinados no WhatsApp."}
              </p>
            )}

            {urlWhatsapp ? (
              <a
                href={urlWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="pressionavel inline-flex h-12 w-full items-center justify-center gap-2 rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover"
              >
                Pedir pelo WhatsApp
                <IconeSeta />
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => void handleCopiar(true)}
                className="pressionavel inline-flex h-12 w-full items-center justify-center gap-2 rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover"
              >
                Pedir pelo WhatsApp
                <IconeSeta />
              </button>
            )}

            {avisoCopia && (
              <p
                role="status"
                className={`rounded-m px-3 py-2 text-xs leading-5 ${
                  avisoCopia === "erro" ? "bg-erro-fundo text-erro" : "bg-sucesso-fundo text-sucesso"
                }`}
              >
                {avisoCopia === "sem-numero" &&
                  "Número do WhatsApp da loja ainda não configurado — a lista foi copiada para você colar no @sebolinhas_."}
                {avisoCopia === "copiada" && "Lista do pedido copiada. Agora é só colar na mensagem."}
                {avisoCopia === "erro" && "Não consegui copiar automaticamente neste navegador."}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => void handleCopiar(false)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-m px-2 text-sm font-medium text-texto-2 hover:bg-superficie hover:text-texto"
              >
                {avisoCopia === "copiada" ? (
                  <>
                    <IconeCheck width={16} height={16} />
                    Lista copiada
                  </>
                ) : (
                  <>
                    <Copy size={15} strokeWidth={1.75} aria-hidden />
                    Copiar lista do pedido
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleLimpar}
                className={`inline-flex min-h-11 items-center rounded-m px-2.5 text-sm font-medium ${
                  confirmarLimpar
                    ? "bg-erro-fundo font-semibold text-erro"
                    : "text-texto-3 hover:bg-superficie hover:text-erro"
                }`}
              >
                {confirmarLimpar ? "Confirmar limpeza" : "Limpar sacola"}
              </button>
            </div>
          </footer>
        )}
      </motion.div>
    </div>
  );
}
