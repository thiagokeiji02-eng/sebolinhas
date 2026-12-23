"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { LogIn, Search, TriangleAlert, WifiOff } from "lucide-react";
import type { SituacaoPedido } from "@/data/dashboard";
import { LIMITE_PEDIDOS, usePedidos, type PedidoPainel } from "@/lib/pedidos/painel";
import { travarRolagem } from "@/lib/travaRolagem";
import { Abas, idAba } from "./Abas";
import { EstadoVazio } from "./CabecalhoPagina";
import { ChipSituacao } from "./Selos";
import { emReais } from "./formato";
import { CURVA, MOLA_RAPIDA, SAIDA, linhaTabela } from "./movimento";
import { EntrarDeNovo } from "./pedidos/AvisosPedidos";
import { DetalhePedido } from "./pedidos/DetalhePedido";
import { fecharAvisos } from "./pedidos/avisos";
import { PERIODOS, destino, diaMes, hora, noPeriodo, nomeDaSituacao, type PeriodoPedidos } from "./pedidos/textos";
import "./pedidos/pedidos.css";

type Aba = "atencao" | "todos" | SituacaoPedido;
const SITUACOES: SituacaoPedido[] = ["Aguardando pagamento", "Pago", "Enviado", "Entregue", "Cancelado", "Devolvido"];
/** Linhas mostradas de cada vez: com centenas de pedidos, desenhar tudo travaria o celular. */
const POR_VEZ = 50;

const normalizar = (s: string) =>
  s
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const daAba = (p: PedidoPainel, aba: Aba) =>
  aba === "todos" || (aba === "atencao" ? p.problema !== null : p.situacao === aba);

export function PedidosTela() {
  const { pedidos, carregando, carregado, erro, bancoAntigo, semSessao, recarregar } = usePedidos();
  const caminho = usePathname();
  const codigo = useSearchParams().get("pedido")?.trim().toUpperCase() || null;

  const [abaPedida, setAba] = useState<Aba>("todos");
  const [busca, setBusca] = useState("");
  const [periodo, setPeriodo] = useState<PeriodoPedidos>("tudo");
  const [quantos, setQuantos] = useState(POR_VEZ);
  const [tentando, setTentando] = useState(false);
  /** Detalhe ao lado da lista (telas largas) ou por cima dela. `null` até medir a tela. */
  const [modo, setModo] = useState<"lado" | "gaveta" | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const ultimoFocoRef = useRef<HTMLElement | null>(null);
  const empurrouRef = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new ResizeObserver(() => setModo(el.clientWidth < 1000 ? "gaveta" : "lado"));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!codigo) empurrouRef.current = false;
    // Já está vendo o pedido: o aviso com "Ver pedido" não serve mais.
    else fecharAvisos((a) => a.pedido === codigo);
  }, [codigo]);

  // Ao lado da lista, o detalhe começa mais embaixo e só depois gruda no alto: a altura acompanha a
  // posição dele, para os botões de baixo nunca ficarem fora da tela.
  const ladoRef = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const medir = () => el.style.setProperty("--pd-topo", `${Math.max(88, el.getBoundingClientRect().top)}px`);
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    const obs = new ResizeObserver(medir);
    obs.observe(document.body);
    return () => {
      window.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
      obs.disconnect();
    };
  }, []);

  // O pedido aberto fica no endereço: dá para mandar o link, e o "voltar" do celular fecha o detalhe.
  const abrir = (c: string) => {
    if (c === codigo) return;
    ultimoFocoRef.current = document.activeElement as HTMLElement | null;
    const url = `${caminho}?pedido=${encodeURIComponent(c)}`;
    if (modo === "gaveta" && !codigo) {
      empurrouRef.current = true;
      window.history.pushState(null, "", url);
    } else {
      window.history.replaceState(null, "", url);
    }
  };

  const devolverFoco = useCallback(() => ultimoFocoRef.current?.focus(), []);

  const fechar = useCallback(() => {
    if (empurrouRef.current) {
      empurrouRef.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, "", caminho);
    }
    requestAnimationFrame(devolverFoco);
  }, [caminho, devolverFoco]);

  const textos = useMemo(
    () =>
      new Map(
        pedidos.map((p) => [
          p.id,
          normalizar(`${p.codigo} ${p.nome} ${destino(p)} ${p.itens.map((i) => `${i.livroId} ${i.titulo} ${i.autor}`).join(" ")}`),
        ]),
      ),
    [pedidos],
  );
  const termos = normalizar(busca.replace("#", " ")).split(/\s+/).filter(Boolean);
  const base = pedidos.filter(
    (p) => termos.every((t) => textos.get(p.id)?.includes(t)) && noPeriodo(p.criadoEm, periodo),
  );
  const temProblema = pedidos.some((p) => p.problema);
  // A aba "Precisa de atenção" some quando o último problema é resolvido.
  const aba: Aba = abaPedida === "atencao" && !temProblema ? "todos" : abaPedida;
  const lista = base.filter((p) => daAba(p, aba));
  const visiveis = lista.slice(0, quantos);
  const aberto = codigo ? (pedidos.find((p) => p.codigo === codigo) ?? null) : null;

  const tentarDeNovo = async () => {
    setTentando(true);
    await recarregar();
    setTentando(false);
  };

  const botaoTentar = (
    <button type="button" className="botao botao--secundario" onClick={tentarDeNovo} disabled={tentando}>
      {tentando ? "Tentando..." : "Tentar de novo"}
    </button>
  );

  const abas: { id: Aba; rotulo: string }[] = [
    ...(temProblema ? [{ id: "atencao" as const, rotulo: "Precisa de atenção" }] : []),
    { id: "todos", rotulo: "Todos" },
    ...SITUACOES.map((s) => ({ id: s, rotulo: s })),
  ];

  let conteudo;
  if (!carregado && semSessao) {
    conteudo = null;
  } else if (!carregado && carregando) {
    conteudo = (
      <p className="cartao pd-carregando" role="status">
        Carregando os pedidos...
      </p>
    );
  } else if (!carregado && erro) {
    conteudo = <EstadoVazio frase="Não conseguimos carregar os pedidos." acao={botaoTentar} />;
  } else if (pedidos.length === 0) {
    conteudo = bancoAntigo ? null : (
      <EstadoVazio frase="Nenhum pedido ainda." detalhe="Quando alguém comprar pelo site, ele aparece aqui." />
    );
  } else {
    conteudo = (
      <div className="pedidos" data-detalhe={aberto && modo === "lado" ? "sim" : "nao"}>
        <section
          className="cartao cartao--tabela entra"
          style={{ "--i": 1 } as CSSProperties}
          aria-label="Lista de pedidos"
        >
          <div className="filtros">
            <div className="campo campo--busca">
              <label htmlFor="busca-pedidos">Buscar</label>
              <span className="campo__caixa">
                <Search size={18} strokeWidth={1.75} aria-hidden="true" />
                <input
                  id="busca-pedidos"
                  type="search"
                  placeholder="Código, cliente ou livro"
                  value={busca}
                  onChange={(e) => {
                    setBusca(e.target.value);
                    setQuantos(POR_VEZ);
                  }}
                />
              </span>
            </div>
            <fieldset className="periodo">
              <legend>Período</legend>
              <div className="periodo__pilulas">
                {PERIODOS.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    className="pilula"
                    aria-pressed={periodo === o.id}
                    onClick={() => {
                      setPeriodo(o.id);
                      setQuantos(POR_VEZ);
                    }}
                  >
                    {o.rotulo}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="tabela-topo pd-abas">
            <Abas
              grupo="pedidos"
              idBase="aba-pedidos"
              rotulo="Situação do pedido"
              controla="painel-pedidos"
              ativa={aba}
              aoTrocar={(a) => {
                setAba(a);
                setQuantos(POR_VEZ);
              }}
              abas={abas.map((a) => ({ ...a, contador: base.filter((p) => daAba(p, a.id)).length }))}
            />
          </div>

          <p className="sr-only" role="status">
            {busca.trim() !== "" || periodo !== "tudo" || aba !== "todos"
              ? `${lista.length} ${lista.length === 1 ? "pedido encontrado" : "pedidos encontrados"}`
              : ""}
          </p>
          <div
            id="painel-pedidos"
            role="tabpanel"
            aria-labelledby={idAba("aba-pedidos", aba)}
            className="tabela-rolagem"
          >
            {lista.length === 0 ? (
              <p className="vazio-curto">Nenhum pedido nesse filtro.</p>
            ) : (
              // Os papéis (role) repetem os da tabela: no celular o CSS troca as linhas por blocos, e sem
              // eles o leitor de tela deixaria de anunciar a tabela.
              <table className="tabela tabela--clicavel pd-tabela" role="table">
                <caption className="sr-only">Pedidos, do mais novo para o mais antigo</caption>
                <thead role="rowgroup">
                  <tr role="row">
                    <th scope="col" role="columnheader">Pedido</th>
                    <th scope="col" role="columnheader">Cliente</th>
                    <th scope="col" role="columnheader">Livros</th>
                    <th scope="col" role="columnheader" className="num">Total</th>
                    <th scope="col" role="columnheader">Situação</th>
                  </tr>
                </thead>
                <tbody role="rowgroup">
                  <AnimatePresence initial={false}>
                    {visiveis.map((p, i) => (
                      <motion.tr
                        key={p.id}
                        role="row"
                        {...linhaTabela(i)}
                        data-selecionado={p.codigo === aberto?.codigo ? "sim" : undefined}
                        onClick={() => abrir(p.codigo)}
                      >
                        <td role="cell" className="pd-celula-pedido">
                          <span className="celula-dupla">
                            <button
                              type="button"
                              className="link-pedido"
                              aria-pressed={p.codigo === aberto?.codigo}
                              aria-label={`Ver pedido ${p.codigo} de ${p.nome}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                // O Safari não dá foco ao botão no toque: sem isto, o foco não teria para onde voltar.
                                e.currentTarget.focus();
                                abrir(p.codigo);
                              }}
                            >
                              {p.codigo}
                            </button>
                            <span className="texto-3 tabular">
                              {diaMes(p.criadoEm)}, {hora(p.criadoEm)}
                            </span>
                          </span>
                        </td>
                        <td role="cell" className="pd-celula-cliente">
                          <span className="celula-dupla">
                            <span>{p.nome}</span>
                            <span className="texto-2">{destino(p)}</span>
                          </span>
                        </td>
                        <td role="cell" className="pd-celula-livros">
                          <span className="pd-codigos" title={p.itens.map((x) => `${x.livroId} ${x.titulo}`).join("\n")}>
                            {p.itens.slice(0, 3).map((x) => (
                              <span key={x.livroId} className="pd-codigo">
                                {x.livroId}
                              </span>
                            ))}
                            {p.itens.length > 3 && <span className="texto-2">e mais {p.itens.length - 3}</span>}
                          </span>
                        </td>
                        <td role="cell" className="num pd-celula-total">{emReais(p.total)}</td>
                        <td role="cell" className="pd-celula-situacao">
                          <span className="pd-situacao">
                            <ChipSituacao situacao={p.situacao} rotulo={nomeDaSituacao(p)} />
                            {p.problema && (
                              <span className="chip chip--erro">
                                <TriangleAlert size={16} strokeWidth={1.75} aria-hidden="true" />
                                Atenção
                              </span>
                            )}
                          </span>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            )}
          </div>

          {lista.length > visiveis.length && (
            <div className="pd-mais">
              <button type="button" className="botao botao--secundario" onClick={() => setQuantos((q) => q + POR_VEZ)}>
                Mostrar mais
              </button>
              <span className="texto-2">
                {visiveis.length} de {lista.length}
              </span>
            </div>
          )}
          {pedidos.length >= LIMITE_PEDIDOS && lista.length <= visiveis.length && (
            <p className="pd-mais texto-2">A tela mostra os {LIMITE_PEDIDOS} pedidos mais novos.</p>
          )}
        </section>

        {modo === "lado" && aberto && (
          <aside ref={ladoRef} className="pedidos__detalhe" aria-label={`Pedido ${aberto.codigo}`}>
            <motion.div
              key={aberto.id}
              className="cartao pd-detalhe"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: CURVA }}
            >
              <DetalhePedido pedido={aberto} bancoAntigo={bancoAntigo} porCima={false} fechar={fechar} />
            </motion.div>
          </aside>
        )}
      </div>
    );
  }

  return (
    <div ref={containerRef}>
      {bancoAntigo && (
        <div className="pd-faixa" role="status">
          <TriangleAlert size={20} strokeWidth={1.75} aria-hidden="true" />
          <span>
            O banco ainda não foi atualizado. Dá para ver os pedidos, mas não mudar nada. Falta rodar no Supabase o SQL{" "}
            <strong>20261222120000_venda_ponta_a_ponta.sql</strong>.
          </span>
        </div>
      )}
      {semSessao && (
        <div className="pd-faixa" role="status">
          <LogIn size={20} strokeWidth={1.75} aria-hidden="true" />
          <span>
            Sua sessão terminou.{" "}
            {carregado ? "Você está vendo a última lista que chegou." : "Entre de novo para ver os pedidos."}
          </span>
          <EntrarDeNovo className="botao botao--secundario" />
        </div>
      )}
      {erro && carregado && !semSessao && (
        <div className="pd-faixa" role="status">
          <WifiOff size={20} strokeWidth={1.75} aria-hidden="true" />
          <span>Não conseguimos atualizar os pedidos. Você está vendo a última lista que chegou.</span>
          {botaoTentar}
        </div>
      )}
      {codigo && carregado && !aberto && (
        <div className="pd-faixa" role="status">
          <Search size={20} strokeWidth={1.75} aria-hidden="true" />
          <span>Não encontramos o pedido {codigo.slice(0, 20)} nesta lista.</span>
          <button type="button" className="botao botao--secundario" onClick={fechar}>
            Fechar
          </button>
        </div>
      )}
      {conteudo}
      {modo === "gaveta" && (
        <Gaveta aberto={aberto} bancoAntigo={bancoAntigo} fechar={fechar} aoFechar={devolverFoco} />
      )}
    </div>
  );
}

const FOCAVEIS =
  'button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/** Detalhe por cima da lista: painel lateral no tablet, tela inteira no celular. */
function Gaveta({
  aberto,
  bancoAntigo,
  fechar,
  aoFechar,
}: {
  aberto: PedidoPainel | null;
  bancoAntigo: boolean;
  fechar: () => void;
  aoFechar: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const estaAberto = aberto !== null;

  useEffect(() => {
    if (!estaAberto) return;
    const soltar = travarRolagem();
    // O resto do painel fica fora do alcance, menos os avisos, onde está o "Desfazer".
    const fundo = document.querySelectorAll<HTMLElement>(".painel > .coluna, .painel > .menu");
    const estavam = Array.from(fundo, (el) => el.inert);
    fundo.forEach((el) => (el.inert = true));
    const quadro = requestAnimationFrame(() => ref.current?.focus());

    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") return fechar();
      if (e.key !== "Tab" || !ref.current) return;
      const focaveis = [ref.current, document.querySelector(".pd-avisos")]
        .flatMap((el) => Array.from(el?.querySelectorAll<HTMLElement>(FOCAVEIS) ?? []))
        .filter((el) => el.getClientRects().length > 0);
      if (focaveis.length === 0) return;
      const atual = focaveis.indexOf(document.activeElement as HTMLElement);
      const alvo = e.shiftKey
        ? atual <= 0
          ? focaveis.length - 1
          : atual - 1
        : (atual + 1) % focaveis.length;
      e.preventDefault();
      focaveis[alvo].focus();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("keydown", aoTeclar);
      fundo.forEach((el, i) => (el.inert = estavam[i]));
      soltar();
      // Vale também para o "voltar" do navegador, que fecha sem passar pelos botões.
      requestAnimationFrame(aoFechar);
    };
  }, [estaAberto, fechar, aoFechar]);

  const raiz = document.querySelector(".painel");
  if (!raiz) return null;
  return createPortal(
    <AnimatePresence>
      {aberto && (
        <motion.div key="gaveta" className="pd-gaveta" exit={{ opacity: 1 }}>
          <motion.div
            className="pd-gaveta__veu"
            onClick={fechar}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: SAIDA }}
            transition={{ duration: 0.2, ease: CURVA }}
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={`Pedido ${aberto.codigo}`}
            tabIndex={-1}
            className="pd-gaveta__caixa pd-detalhe"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={MOLA_RAPIDA}
          >
            <DetalhePedido key={aberto.id} pedido={aberto} bancoAntigo={bancoAntigo} porCima fechar={fechar} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    raiz,
  );
}
