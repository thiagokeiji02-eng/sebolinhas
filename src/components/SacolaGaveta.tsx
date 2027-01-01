"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { Copy, Trash2, Undo2 } from "lucide-react";
import { contarItens, tipoDaLista } from "@/data/categorias";
import { separarEstado, type Livro } from "@/data/livros";
import {
  esquecerPedidoAberto,
  foiGravadoAqui,
  formatarCep,
  lerPedidoAberto,
  linkWhatsappSacola,
  montarMensagemSacola,
  resumoPrecosSacola,
  usePedidoAberto,
  useSacola,
  type PedidoAberto,
} from "@/lib/sacola";
import { formatarPreco, formatarPrecoLivro } from "@/data/livros";
import { autorNaVitrine } from "@/lib/autor";
import { capaRecortada, imagemPronta } from "@/lib/fotos";
import { linkLivro } from "@/lib/linkLivro";
import { useModal } from "@/lib/useModal";
import type { Pagina } from "./Cabecalho";
import { IconeCheck, IconeFechar, IconeSacola, IconeSeta } from "./Icones";
import { EtapaPagamento } from "./sacola/EtapaPagamento";
import { INSTAGRAM } from "./Secoes";
import { SeloReservado } from "./SeloEstado";
import { LIVROS_POR_PEDIDO, PAGAMENTO_ONLINE, PARCELAS_MAXIMAS, RETIRADA } from "@/data/loja";
import { EASE_MARCA } from "./movimento";

/** Quanto o "Desfazer" fica na tela, no mínimo. Com o mouse ou o foco nele, não some. */
const TEMPO_DESFAZER_MS = 10000;

/** Quanto a gaveta espera o catálogo antes de trocar o esqueleto pelo aviso de que não carregou. */
const ESPERA_CATALOGO_MS = 6000;

const BOTAO_PRINCIPAL =
  "pressionavel inline-flex h-12 w-full items-center justify-center gap-2 rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover";

type ContextoSacolaUi = {
  aberta: boolean;
  abrirSacola: (origem?: HTMLElement | null) => void;
  fecharSacola: (devolverFoco?: boolean) => void;
  /** O acervo INTEIRO desta página: é por ele que a sacola sabe o que ainda está à venda. */
  registrarCatalogo: (livros: Livro[]) => void;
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
  children,
}: {
  pagina: Pagina;
  livros?: Livro[];
  children: ReactNode;
}) {
  const { ids, remover, restaurar, limpar, sincronizarDisponiveis } = useSacola();
  const [aberta, setAberta] = useState(false);
  const [visita, setVisita] = useState(0);
  // null: o catálogo ainda não chegou. Lista vazia: chegou, mas não há livro à venda.
  const [catalogoExtra, setCatalogoExtra] = useState<Livro[] | null>(null);
  const [retiradosAviso, setRetiradosAviso] = useState(0);
  const [catalogoDemorou, setCatalogoDemorou] = useState(false);
  const router = useRouter();
  const origemFocoRef = useRef<HTMLElement | null>(null);
  const devolverFocoRef = useRef(true);

  // Ao trocar de página, o Next guarda esta escondida. A gaveta sai junto, sem esperar a animação, para a
  // página voltar com ela fechada.
  useLayoutEffect(
    () => () => {
      setAberta(false);
      setVisita((n) => n + 1);
    },
    [],
  );

  // Último catálogo lido da vitrine. Se uma nova leitura falhar (livros nulo), a sacola segue com ele.
  const [catalogoGuardado, setCatalogoGuardado] = useState(livrosProp);
  if (livrosProp && livrosProp !== catalogoGuardado) setCatalogoGuardado(livrosProp);
  const catalogoLido = livrosProp ?? catalogoGuardado ?? catalogoExtra;
  const catalogo = useMemo(() => catalogoLido ?? [], [catalogoLido]);
  const catalogoVistoRef = useRef<Livro[] | null>(null);
  const leituraPedidaRef = useRef("");
  const pedidoAberto = usePedidoAberto();
  const pedidoNaAberturaRef = useRef<string | null>(null);
  const pedidoVistoRef = useRef<{ codigo: string; catalogo: Livro[] | null } | null>(null);

  const registrarCatalogo = useCallback((lista: Livro[]) => {
    setCatalogoExtra((atual) => (atual === lista ? atual : lista));
  }, []);

  // Só um catálogo recém-lido tira da sacola o que foi vendido ou saiu do estoque (o aviso aparece na
  // próxima vez que ela abrir). Livro que outra aba pôs e este catálogo não conhece não sai: a vitrine
  // é lida de novo, e quem decide é o catálogo novo. Acervo vazio nunca esvazia a sacola sozinho.
  useEffect(() => {
    if (!catalogoLido) return;
    const conhecidos = new Set(catalogo.map((l) => l.id));
    if (catalogoVistoRef.current !== catalogo) {
      catalogoVistoRef.current = catalogo;
      leituraPedidaRef.current = "";
      if (catalogo.length === 0) return;
      const retirados = sincronizarDisponiveis(conhecidos);
      // Livro do pedido deste aparelho que saiu do catálogo foi pago: sai sem o aviso de indisponível.
      const doPedido = lerPedidoAberto()?.livros ?? [];
      const avisar = retirados.filter((id) => !doPedido.includes(id)).length;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reflete uma sincronização externa (localStorage × catálogo)
      if (avisar > 0) setRetiradosAviso((n) => n + avisar);
      return;
    }
    const desconhecidos = ids.filter((id) => !conhecidos.has(id)).join(",");
    if (!desconhecidos || leituraPedidaRef.current === desconhecidos) return;
    leituraPedidaRef.current = desconhecidos;
    router.refresh();
  }, [catalogo, catalogoLido, ids, sincronizarDisponiveis, router]);

  useEffect(() => {
    pedidoNaAberturaRef.current = lerPedidoAberto()?.codigo ?? null;
  }, []);

  // Pedido deste aparelho esperando pagamento: vale até o prazo e enquanto algum livro dele estiver
  // reservado. Quem decide é um catálogo lido depois do pedido: com os livros vendidos (pago) ou de volta
  // à venda (cancelado, vencido), o pedido sai daqui. Catálogo que não chegou não decide nada.
  useEffect(() => {
    if (!pedidoAberto) {
      pedidoVistoRef.current = null;
      return;
    }
    const restante = pedidoAberto.prazo - Date.now();
    if (restante <= 0) {
      esquecerPedidoAberto();
      return;
    }
    if (pedidoVistoRef.current?.codigo !== pedidoAberto.codigo) {
      // Já guardado quando a página abriu: o catálogo daqui é de depois dele. Se chegou com a página
      // aberta (feito em outra aba), o catálogo daqui é de antes, e a vitrine é lida de novo.
      const chegouDepois = pedidoNaAberturaRef.current !== pedidoAberto.codigo;
      pedidoVistoRef.current = { codigo: pedidoAberto.codigo, catalogo: chegouDepois ? catalogoLido : null };
      if (chegouDepois && !foiGravadoAqui(pedidoAberto.codigo)) router.refresh();
    }
    const vence = window.setTimeout(esquecerPedidoAberto, restante);
    if (catalogoLido && catalogoLido !== pedidoVistoRef.current.catalogo) {
      const reservados = new Set(catalogoLido.filter((l) => l.reservado).map((l) => l.id));
      if (!pedidoAberto.livros.some((id) => reservados.has(id))) esquecerPedidoAberto();
    }
    return () => window.clearTimeout(vence);
  }, [pedidoAberto, catalogoLido, router]);

  // A sacola só fala do pedido de antes enquanto algum livro dele aparece reservado no catálogo.
  const pedidoNaSacola = useMemo(
    () =>
      // Recém-criado nesta página: vale já, antes de a vitrine ser lida de novo.
      pedidoAberto &&
      (foiGravadoAqui(pedidoAberto.codigo) || catalogo.some((l) => l.reservado && pedidoAberto.livros.includes(l.id)))
        ? pedidoAberto
        : null,
    [pedidoAberto, catalogo],
  );

  // O catálogo pode não chegar (banco fora do ar). A sacola guarda só os ids e fica como está; a gaveta
  // avisa e oferece tentar de novo.
  useEffect(() => {
    if (catalogoLido || catalogoDemorou) return;
    const t = window.setTimeout(() => setCatalogoDemorou(true), ESPERA_CATALOGO_MS);
    return () => window.clearTimeout(t);
  }, [catalogoLido, catalogoDemorou]);

  const abrirSacola = useCallback(
    (origem?: HTMLElement | null) => {
      origemFocoRef.current = origem ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      devolverFocoRef.current = true;
      // Algum livro que este catálogo não conhece (veio de outra aba): lê a vitrine de novo.
      if (catalogoLido && ids.some((id) => !catalogo.some((l) => l.id === id))) router.refresh();
      setAberta(true);
    },
    [catalogo, catalogoLido, ids, router],
  );

  const fecharSacola = useCallback((devolverFoco = true) => {
    devolverFocoRef.current = devolverFoco;
    setAberta(false);
    setRetiradosAviso(0);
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
      <AnimatePresence key={visita}>
        {aberta && (
          <SacolaGaveta
            key="gaveta-sacola"
            pagina={pagina}
            ids={ids}
            catalogo={catalogo}
            acervoVazio={catalogoLido?.length === 0}
            pedido={pedidoNaSacola}
            catalogoDemorou={catalogoDemorou}
            onTentarCatalogo={() => {
              setCatalogoDemorou(false);
              router.refresh();
            }}
            retiradosAviso={retiradosAviso}
            onDispensarAviso={() => setRetiradosAviso(0)}
            onFechar={fecharSacola}
            onRemover={remover}
            onRestaurar={restaurar}
            onLimpar={limpar}
            aoSairCompletamente={aoSairCompletamente}
          />
        )}
      </AnimatePresence>
    </SacolaUiContext.Provider>
  );
}

export async function copiarTexto(texto: string): Promise<boolean> {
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
    const foco = document.activeElement;
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    if (foco instanceof HTMLElement) foco.focus({ preventScroll: true });
    return ok;
  } catch {
    return false;
  }
}

function SacolaGaveta({
  pagina,
  ids,
  catalogo,
  acervoVazio,
  pedido,
  catalogoDemorou,
  onTentarCatalogo,
  retiradosAviso,
  onDispensarAviso,
  onFechar,
  onRemover,
  onRestaurar,
  onLimpar,
  aoSairCompletamente,
}: {
  pagina: Pagina;
  ids: string[];
  catalogo: Livro[];
  /** O acervo abriu, mas sem nenhum livro à venda. */
  acervoVazio: boolean;
  /** Pedido deste aparelho esperando pagamento, com algum livro ainda reservado. */
  pedido: PedidoAberto | null;
  catalogoDemorou: boolean;
  onTentarCatalogo: () => void;
  retiradosAviso: number;
  onDispensarAviso: () => void;
  onFechar: (devolverFoco?: boolean) => void;
  onRemover: (id: string) => void;
  onRestaurar: (id: string, indice?: number) => void;
  onLimpar: () => void;
  aoSairCompletamente: () => void;
}) {
  const router = useRouter();
  const reduzir = useReducedMotion() ?? false;
  const presente = useIsPresent();
  const caixaRef = useRef<HTMLDivElement>(null);
  const botaoFecharRef = useRef<HTMLButtonElement>(null);
  const desfazerRef = useRef<HTMLButtonElement>(null);
  const avisoRemovidoRef = useRef<HTMLDivElement>(null);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const motivoRef = useRef<HTMLParagraphElement>(null);
  const avisoPedidoRef = useRef<HTMLParagraphElement>(null);
  const idTitulo = useId();
  const idCep = useId();

  const [cep, setCep] = useState("");
  const [etapa, setEtapa] = useState<"sacola" | "pagamento">("sacola");
  /** O pedido está sendo criado: a gaveta não fecha até a resposta chegar. */
  const [ocupada, setOcupada] = useState(false);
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
        if (!ocupada) onFechar(true);
      }
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [presente, onFechar, ocupada]);

  const porId = useMemo(() => new Map(catalogo.map((l) => [l.id, l])), [catalogo]);
  const itens = useMemo(
    () => ids.map((id) => porId.get(id)).filter((l): l is Livro => Boolean(l)),
    [ids, porId],
  );
  /** "39 HQs", "2 livros" ou "3 livros e HQs". Enquanto o catálogo não chega, "livros". */
  const tipoDaSacola = itens.length > 0 ? tipoDaLista(itens) : "livros";
  const carregandoCatalogo = ids.length > 0 && catalogo.length === 0 && !acervoVazio;
  // Sem livro à venda, os da sacola também não estão. A sacola não se apaga sozinha: a pessoa decide.
  const foraDeVenda = ids.length > 0 && acervoVazio;

  // O livro reservado continua na lista, mas fora do pedido: total, mensagem e pagamento só veem estes.
  // Durante o pagamento, o pedido que acabou de ser criado não tira os livros da etapa.
  const doPedido = useCallback((l: Livro) => Boolean(pedido?.livros.includes(l.id)), [pedido]);
  const disponiveis = useMemo(
    () => itens.filter((l) => !l.reservado && (etapa === "pagamento" || !doPedido(l))),
    [itens, etapa, doPedido],
  );
  const todosNoPedido = disponiveis.length === 0 && itens.length > 0 && itens.every(doPedido);
  // Sem livro para pedir e com um pedido esperando pagamento: o caminho é continuar esse pedido.
  const focarPedido = Boolean(pedido) && disponiveis.length === 0;
  const { soma, comPreco, semPreco } = useMemo(() => resumoPrecosSacola(disponiveis), [disponiveis]);
  const urlWhatsapp = useMemo(() => linkWhatsappSacola(disponiveis, cep), [disponiveis, cep]);
  // Sem o número da loja configurado, o pedido segue pelo Instagram, com a lista copiada.
  const canal = urlWhatsapp ? "WhatsApp" : "Instagram";
  /** Com o pagamento pelo site ligado: por que esta sacola, mesmo assim, segue pelo WhatsApp. */
  const motivoSemPagamento =
    semPreco > 0
      ? "Livro “a combinar” ainda não tem preço, então este pedido não pode ser pago pelo site."
      : disponiveis.length > LIVROS_POR_PEDIDO
        ? `O pagamento pelo site vai até ${LIVROS_POR_PEDIDO} livros por pedido.`
        : null;
  const pagavel = PAGAMENTO_ONLINE && !motivoSemPagamento && disponiveis.length > 0;
  const emPagamento = etapa === "pagamento" && !carregandoCatalogo && pagavel;
  const cepIncompleto = cep.length > 0 && cep.replace(/\D/g, "").length < 8;

  // O pedido deixou de poder ser pago pelo site no meio do caminho (livro sem preço, mais de 12, todos
  // reservados): volta para a sacola, que mostra o motivo e o caminho pelo WhatsApp. O foco vai para o motivo
  // (ou para o pedido esperando pagamento, quando os livros estão nele).
  useEffect(() => {
    if (etapa !== "pagamento" || carregandoCatalogo || pagavel) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reflete uma mudança que veio do catálogo
    setEtapa("sacola");
    requestAnimationFrame(() =>
      ((focarPedido ? avisoPedidoRef.current : null) ?? motivoRef.current ?? tituloRef.current)?.focus({
        preventScroll: true,
      }),
    );
  }, [etapa, carregandoCatalogo, pagavel, focarPedido]);

  // Ao trocar de etapa, o foco vai para o título da gaveta, que diz onde a pessoa está.
  const irParaEtapa = (nova: "sacola" | "pagamento") => {
    setRemovidos([]);
    setEtapa(nova);
    requestAnimationFrame(() => tituloRef.current?.focus({ preventScroll: true }));
  };

  const handleRemoverItem = (livro: Livro, indice: number) => {
    onRemover(livro.id);
    setConfirmarLimpar(false);
    setAvisoCopia(null);
    setRemovidos((atual) => [...atual, { livro, indice }]);
    contarDesfazer();
    requestAnimationFrame(() => desfazerRef.current?.focus({ preventScroll: true }));
  };

  // O "Desfazer" some sozinho só quando ninguém está nele: com o mouse ou o foco no aviso, espera, e
  // volta a contar do zero quando a pessoa sai.
  function contarDesfazer() {
    window.clearTimeout(timerRemovidoRef.current);
    timerRemovidoRef.current = window.setTimeout(() => {
      const aviso = avisoRemovidoRef.current;
      if (aviso && (aviso.matches(":hover") || aviso.contains(document.activeElement))) return;
      setRemovidos([]);
    }, TEMPO_DESFAZER_MS);
  }
  const pausarDesfazer = () => window.clearTimeout(timerRemovidoRef.current);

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
    const ok = await copiarTexto(montarMensagemSacola(disponiveis, cep));
    window.clearTimeout(timerCopiaRef.current);
    if (!ok) {
      setAvisoCopia("erro");
    } else {
      setAvisoCopia(origemSemNumero ? "sem-numero" : "copiada");
    }
    // O aviso com o link do Instagram fica na tela: é por ele que o pedido segue.
    if (ok && origemSemNumero) return;
    timerCopiaRef.current = window.setTimeout(() => setAvisoCopia(null), 4500);
  };

  const handleExplorar = () => {
    if (pagina === "acervo") {
      onFechar(true);
    } else {
      onFechar(false);
      router.push("/acervo");
    }
  };

  const duracaoPainel = reduzir ? 0.16 : 0.24;

  return (
    <div
      ref={caixaRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={presente ? idTitulo : undefined}
      inert={!presente}
      data-lenis-prevent
      className={`fixed inset-0 z-50 ${presente ? "" : "pointer-events-none"}`}
    >
      <motion.div
        aria-hidden
        onClick={() => !ocupada && onFechar(true)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: EASE_MARCA }}
        className="fixed inset-0 bg-tinta/55"
      />

      {/* Em tela baixa (celular deitado, zoom de 200%), a gaveta inteira rola: a lista não some atrás do rodapé. */}
      <motion.div
        initial={reduzir ? { opacity: 0 } : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0, x: 0 }}
        exit={reduzir ? { opacity: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: duracaoPainel, ease: EASE_MARCA }}
        className="fixed inset-x-0 bottom-0 flex max-h-[90dvh] flex-col overscroll-contain rounded-t-g border-t border-borda bg-superficie shadow-3 [@media(max-height:580px)]:overflow-y-auto md:inset-y-0 md:right-0 md:bottom-0 md:left-auto md:max-h-none md:w-full md:max-w-[440px] md:rounded-none md:rounded-l-g md:border-t-0 md:border-l"
      >
        {/* Cabeçalho fixo */}
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-borda px-5 py-4">
          <div className="flex items-baseline gap-2.5">
            <h2
              ref={tituloRef}
              id={idTitulo}
              tabIndex={-1}
              className="text-[20px] leading-7 font-medium text-texto outline-none"
            >
              {emPagamento ? "Finalizar pedido" : "Sua sacola"}
            </h2>
            {!emPagamento && (
              <span className="text-sm font-medium text-texto-3 tabular-nums">
                {ids.length === 0 ? "vazia" : contarItens(ids.length, tipoDaSacola)}
              </span>
            )}
          </div>
          <button
            ref={botaoFecharRef}
            type="button"
            onClick={() => !ocupada && onFechar(true)}
            aria-label="Fechar sacola"
            aria-disabled={ocupada}
            className="pressionavel aria-disabled:opacity-50 inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-m px-3 font-medium text-texto hover:bg-superficie-2"
          >
            <IconeFechar />
            <span className="sr-only sm:not-sr-only">Fechar</span>
          </button>
        </header>

        {/* Avisos discretos (exemplares vendidos retirados ou desfazer remoção). A etapa de pagamento tem os dela. */}
        {!emPagamento && (pedido || retiradosAviso > 0 || removidos.length > 0) && (
          <div className="shrink-0 space-y-2 border-b border-borda bg-superficie-2 px-5 py-3">
            {pedido && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-m bg-superficie px-3 py-2.5 ring-1 ring-borda"
              >
                <p ref={avisoPedidoRef} tabIndex={-1} className="text-sm leading-5 text-texto outline-none">
                  Você tem um pedido esperando pagamento ({pedido.codigo}).
                </p>
                <Link
                  href={pedido.link}
                  prefetch={false}
                  className="pressionavel inline-flex min-h-11 items-center gap-1.5 rounded-m bg-verde-acao px-4 text-sm font-semibold text-superficie hover:bg-verde-acao-hover"
                >
                  Continuar o pagamento
                  <IconeSeta />
                </Link>
              </div>
            )}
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
              <div
                ref={avisoRemovidoRef}
                role="status"
                onMouseEnter={pausarDesfazer}
                onMouseLeave={contarDesfazer}
                onFocus={pausarDesfazer}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) contarDesfazer();
                }}
                className="flex items-center justify-between gap-3 rounded-m bg-superficie px-3 py-2 text-sm text-texto-2 ring-1 ring-borda"
              >
                <span className="min-w-0 truncate">
                  {removidos.length === 1 ? (
                    <>
                      Removido: <strong className="font-medium text-texto">{removidos[0].livro.titulo}</strong>
                    </>
                  ) : (
                    <>
                      Removidos: {" "}
                      <strong className="font-medium text-texto">
                        {contarItens(removidos.length, tipoDaLista(removidos.map((r) => r.livro)))}
                      </strong>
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
          <EtapaPagamento itens={disponiveis} onVoltar={() => irParaEtapa("sacola")} onOcupada={setOcupada} />
        )}

        {/* Lista de exemplares ou estado vazio */}
        <div
          data-lenis-prevent
          hidden={emPagamento}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 [@media(max-height:580px)]:flex-none [@media(max-height:580px)]:overflow-visible"
        >
          {carregandoCatalogo && catalogoDemorou ? (
            <div role="alert" className="flex flex-col items-center px-2 py-12 text-center">
              <p className="text-[20px] leading-7 font-medium text-texto">Não deu para carregar agora</p>
              <p className="mt-2 max-w-[32ch] text-sm leading-6 text-texto-2">
                Os livros que você escolheu continuam na sua sacola. Espere um instante e tente de novo.
              </p>
              <button
                type="button"
                onClick={() => {
                  onTentarCatalogo();
                  tituloRef.current?.focus({ preventScroll: true });
                }}
                className="pressionavel mt-6 inline-flex h-12 items-center rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover"
              >
                Tentar de novo
              </button>
            </div>
          ) : foraDeVenda ? (
            <div role="status" className="flex flex-col items-center px-2 py-12 text-center">
              <p className="text-[20px] leading-7 font-medium text-texto">
                {ids.length === 1 ? "Este livro não está mais à venda" : "Estes livros não estão mais à venda"}
              </p>
              <p className="mt-2 max-w-[32ch] text-sm leading-6 text-texto-2">
                {ids.length === 1 ? "O livro da sua sacola saiu do acervo." : "Os livros da sua sacola saíram do acervo."}{" "}
                Quando entrar livro novo, ele aparece no site.
              </p>
              <button
                type="button"
                onClick={handleLimpar}
                className={`pressionavel mt-6 inline-flex h-12 items-center rounded-m px-5 font-semibold ${
                  confirmarLimpar
                    ? "bg-erro-fundo text-erro"
                    : "border border-borda bg-superficie text-texto hover:bg-superficie-2"
                }`}
              >
                {confirmarLimpar ? "Confirmar limpeza" : "Limpar sacola"}
              </button>
            </div>
          ) : carregandoCatalogo ? (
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
              <p className="mt-4 text-[20px] leading-7 font-medium text-texto">Sua sacola está vazia</p>
              <p className="mt-2 max-w-[30ch] text-sm leading-6 text-texto-2">
                Cada exemplar aqui é único. Quando gostar de um livro, adicione aqui para fazer o pedido.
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
                    <Link
                      href={linkLivro(livro)}
                      onNavigate={() => onFechar(window.location.pathname === linkLivro(livro))}
                      aria-label={`Abrir a página de ${livro.titulo}`}
                      className="relative aspect-[472/684] w-14 shrink-0 overflow-hidden rounded-p bg-superficie-2 shadow-1"
                    >
                      <Image
                        src={capaRecortada(livro)}
                        alt=""
                        fill
                        sizes="64px"
                        unoptimized={imagemPronta(capaRecortada(livro))}
                        className="object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={linkLivro(livro)}
                        onNavigate={() => onFechar(window.location.pathname === linkLivro(livro))}
                        className="-my-3 inline-flex min-h-11 items-center text-left font-medium leading-5 text-texto hover:underline"
                      >
                        <span className="line-clamp-2">{livro.titulo}</span>
                      </Link>
                      {autorNaVitrine(livro) && (
                        <p className="mt-0.5 truncate text-sm text-texto-2">{autorNaVitrine(livro)}</p>
                      )}
                      <p className="mt-1 text-xs text-texto-3 tabular-nums">
                        {livro.id} · {categoria}
                      </p>
                      {livro.reservado || doPedido(livro) ? (
                        <>
                          <SeloReservado className="mt-1.5" />
                          <p className="mt-1.5 text-xs leading-[18px] text-texto-2">
                            {doPedido(livro)
                              ? "Reservado para o seu pedido."
                              : "Separado para quem pediu primeiro. Se for liberado, volta a valer aqui."}
                          </p>
                        </>
                      ) : (
                        <p className="mt-1.5 text-sm font-semibold text-texto tabular-nums">
                          {formatarPrecoLivro(livro.preco)}
                        </p>
                      )}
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

        {/* Rodapé: total e o próximo passo. Pelo site quando dá para pagar por lá; senão, pelo WhatsApp. */}
        {itens.length > 0 && !emPagamento && (
          <footer className="shrink-0 space-y-3 border-t border-borda bg-superficie-2 px-5 py-4">
            {disponiveis.length === 0 ? (
              <>
                <p ref={motivoRef} tabIndex={-1} className="text-sm leading-6 text-texto-2 outline-none">
                  {todosNoPedido
                    ? itens.length === 1
                      ? "O livro da sua sacola está no seu pedido."
                      : "Os livros da sua sacola estão no seu pedido."
                    : itens.length === 1
                      ? "O livro da sua sacola está reservado por enquanto."
                      : "Os livros da sua sacola estão todos reservados por enquanto."}{" "}
                  Que tal ver outros no acervo?
                </p>
                <button type="button" onClick={handleExplorar} className={BOTAO_PRINCIPAL}>
                  Explorar o acervo
                  <IconeSeta />
                </button>
              </>
            ) : (
              <>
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
                        + {contarItens(semPreco, tipoDaSacola)} a combinar
                      </p>
                    )}
                  </div>
                </div>

                {pagavel ? (
                  <>
                    <p className="text-xs leading-5 text-texto-3">
                      Frete ou retirada na próxima etapa. Pix, cartão em até {PARCELAS_MAXIMAS}x ou saldo do Mercado
                      Pago.
                    </p>
                    <button type="button" onClick={() => irParaEtapa("pagamento")} className={BOTAO_PRINCIPAL}>
                      Finalizar pedido
                      <IconeSeta />
                    </button>
                  </>
                ) : (
                  <>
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
                        aria-describedby={cep.length > 0 ? `${idCep}-dica` : undefined}
                        onChange={(e) => setCep(formatarCep(e.target.value))}
                        className="h-11 w-36 rounded-m border border-borda-campo bg-superficie px-3 text-base text-texto tabular-nums placeholder:text-texto-3 focus:border-verde-acao focus:outline-2 focus:outline-offset-1 focus:outline-foco"
                      />
                    </div>
                    {cep.length > 0 && (
                      <p id={`${idCep}-dica`} className={`text-xs ${cepIncompleto ? "text-aviso" : "text-texto-3"}`}>
                        {cepIncompleto
                          ? `Falta completar o CEP (8 números). Sem ele, o frete é combinado no ${canal}.`
                          : "O CEP vai junto na mensagem, para a gente calcular o frete."}
                      </p>
                    )}

                    <p ref={motivoRef} tabIndex={-1} className="text-sm leading-5 text-texto-2 outline-none">
                      {PAGAMENTO_ONLINE && motivoSemPagamento} Pelo {canal} a gente confirma a disponibilidade, o frete
                      e o pagamento; até lá, os livros não ficam reservados. Dá para receber pelos Correios ou retirar
                      de graça em {RETIRADA.cidade}.
                    </p>

                    {urlWhatsapp ? (
                      <a href={urlWhatsapp} target="_blank" rel="noopener noreferrer" className={BOTAO_PRINCIPAL}>
                        Pedir pelo WhatsApp
                        <IconeSeta />
                        <span className="sr-only"> (abre em nova aba)</span>
                      </a>
                    ) : (
                      <button type="button" onClick={() => void handleCopiar(true)} className={BOTAO_PRINCIPAL}>
                        Pedir pelo Instagram
                        <IconeSeta />
                      </button>
                    )}
                  </>
                )}

                {avisoCopia && (
                  <p
                    role="status"
                    className={`rounded-m px-3 py-2 text-xs leading-5 ${
                      avisoCopia === "erro" ? "bg-erro-fundo text-erro" : "bg-sucesso-fundo text-sucesso"
                    }`}
                  >
                    {avisoCopia === "sem-numero" && (
                      <>
                        Lista copiada. Agora é só colar numa mensagem para a gente no Instagram.
                        <a
                          href={INSTAGRAM}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-11 items-center font-semibold underline underline-offset-2"
                        >
                          Abrir @seboreando
                          <span className="sr-only"> (abre em nova aba)</span>
                        </a>
                      </>
                    )}
                    {avisoCopia === "copiada" && "Lista do pedido copiada. Agora é só colar na mensagem."}
                    {avisoCopia === "erro" && "Não consegui copiar automaticamente neste navegador."}
                  </p>
                )}
              </>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              {disponiveis.length > 0 && (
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
              )}
              <button
                type="button"
                onClick={handleLimpar}
                className={`ml-auto inline-flex min-h-11 items-center rounded-m px-2.5 text-sm font-medium ${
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
