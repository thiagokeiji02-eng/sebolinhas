"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Circle,
  Copy,
  MessageCircle,
  Printer,
  Search,
  StickyNote,
  Truck,
  X,
} from "lucide-react";
import { livroPorId, pedidos, type Pedido, type SituacaoPedido } from "@/data/dashboard";
import { Abas, idAba } from "./Abas";
import { CapaMini } from "./CapaMini";
import { ChipSituacao, SeloEstado } from "./Selos";
import { diaMes, emReais, relativo, subtotal, totalPedido } from "./formato";
import { CURVA, SAIDA, linhaTabela } from "./movimento";
import { Periodo, dentroDoPeriodo, type PeriodoId } from "./Periodo";

type Aba = "todos" | SituacaoPedido;
const ABAS: Aba[] = ["todos", "Aguardando pagamento", "Pago", "Enviado", "Entregue", "Cancelado"];

const normalizar = (s: string) =>
  s
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

export function PedidosTela() {
  const [aba, setAba] = useState<Aba>("todos");
  const [busca, setBusca] = useState("");
  const [periodo, setPeriodo] = useState<PeriodoId>("tudo");
  const [selecionado, setSelecionado] = useState<number | null>(1057);
  const [gaveta, setGaveta] = useState(false);
  const [ehGaveta, setEhGaveta] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const listaSectionRef = useRef<HTMLElement>(null);
  const detalheAsideRef = useRef<HTMLElement>(null);
  const ultimoFocoRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const atualizar = () => {
      const estreito = el.clientWidth < 1000;
      setEhGaveta(estreito);
      if (!estreito) setGaveta(false);
    };
    const obs = new ResizeObserver(atualizar);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const fechar = useCallback(() => {
    const emDesktop = (containerRef.current?.clientWidth ?? 0) >= 1000;
    setGaveta(false);
    if (emDesktop) {
      setSelecionado(null);
    } else {
      requestAnimationFrame(() => ultimoFocoRef.current?.focus());
    }
  }, []);

  useEffect(() => {
    const listaEl = listaSectionRef.current;
    const modalAtivo = ehGaveta && gaveta;
    if (listaEl) listaEl.inert = modalAtivo;
    if (!modalAtivo) return;

    const frame = requestAnimationFrame(() => {
      const alvo = detalheAsideRef.current?.querySelector<HTMLElement>(
        'button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])',
      );
      alvo?.focus();
    });

    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        fechar();
        return;
      }
      if (e.key !== "Tab" || !detalheAsideRef.current) return;
      const focaveis = Array.from(
        detalheAsideRef.current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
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
      if (listaEl) listaEl.inert = false;
      window.removeEventListener("keydown", aoTeclar);
    };
  }, [ehGaveta, gaveta, fechar]);

  const ordenados = [...pedidos].sort((a, b) => b.numero - a.numero);
  const base = ordenados.filter((p) => {
    const termo = normalizar(busca.trim().replace("#", ""));
    if (
      termo &&
      !normalizar(`${p.numero} ${p.cliente} ${p.cidade} ${p.itens.map((i) => livroPorId(i).titulo).join(" ")}`).includes(termo)
    )
      return false;
    return dentroDoPeriodo(p.data, periodo);
  });
  const lista = aba === "todos" ? base : base.filter((p) => p.situacao === aba);
  const pedido = pedidos.find((p) => p.numero === selecionado) ?? null;

  const abrir = (n: number) => {
    ultimoFocoRef.current = document.activeElement as HTMLElement | null;
    setSelecionado(n);
    setGaveta(true);
  };

  const modalAtivo = ehGaveta && gaveta && pedido !== null;
  const mostrarSelecionado = !ehGaveta || gaveta;

  return (
    <div
      ref={containerRef}
      className="pedidos"
      data-detalhe={pedido ? "sim" : "nao"}
      data-gaveta={gaveta ? "aberta" : "fechada"}
    >
      <section
        ref={listaSectionRef}
        className="cartao cartao--tabela entra"
        style={{ "--i": 1 } as CSSProperties}
        aria-label="Lista de pedidos"
        inert={modalAtivo || undefined}
      >
        <div className="filtros">
          <div className="campo campo--busca">
            <label htmlFor="busca-pedidos">Buscar</label>
            <span className="campo__caixa">
              <Search size={18} strokeWidth={1.75} aria-hidden="true" />
              <input
                id="busca-pedidos"
                type="search"
                placeholder="Número, cliente ou livro"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </span>
          </div>
          <Periodo rotulo="Período" valor={periodo} aoTrocar={setPeriodo} />
        </div>

        <div className="tabela-topo">
          <Abas
            grupo="pedidos"
            idBase="aba-pedidos"
            rotulo="Situação do pedido"
            controla="painel-pedidos"
            ativa={aba}
            aoTrocar={setAba}
            abas={ABAS.map((a) => ({
              id: a,
              rotulo: a === "todos" ? "Todos" : a,
              contador: a === "todos" ? base.length : base.filter((p) => p.situacao === a).length,
            }))}
          />
        </div>

        <div id="painel-pedidos" role="tabpanel" aria-labelledby={idAba("aba-pedidos", aba)} className="tabela-rolagem">
          {lista.length === 0 ? (
            <p className="vazio-curto">Nenhum pedido nesse filtro.</p>
          ) : (
            <table className="tabela tabela--clicavel">
              <caption className="sr-only">Pedidos, do mais recente para o mais antigo</caption>
              <thead>
                <tr>
                  <th scope="col">Pedido</th>
                  <th scope="col" className="col-opcional">
                    Data
                  </th>
                  <th scope="col">Cliente</th>
                  <th scope="col" className="num col-opcional">
                    Itens
                  </th>
                  <th scope="col" className="num">
                    Total
                  </th>
                  <th scope="col">Situação</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {lista.map((p, i) => {
                    const estaSelecionado = mostrarSelecionado && p.numero === selecionado;
                    return (
                    <motion.tr
                      key={p.numero}
                      {...linhaTabela(i)}
                      data-selecionado={estaSelecionado ? "sim" : undefined}
                      onClick={() => abrir(p.numero)}
                    >
                      <td>
                        <button
                          type="button"
                          className="link-pedido"
                          aria-pressed={estaSelecionado}
                          onClick={(e) => {
                            e.stopPropagation();
                            abrir(p.numero);
                          }}
                          aria-label={`Ver pedido ${p.numero} de ${p.cliente}`}
                        >
                          #{p.numero}
                        </button>
                      </td>
                      <td className="col-opcional">
                        <span className="celula-dupla">
                          <span className="tabular">{diaMes(p.data)}</span>
                          <span className="texto-3">{p.hora}</span>
                        </span>
                      </td>
                      <td>
                        <span className="celula-dupla">
                          <span>{p.cliente}</span>
                          <span className="texto-2">
                            <span className="so-estreito-inline tabular">{diaMes(p.data)} · </span>
                            {p.cidade}
                          </span>
                        </span>
                      </td>
                      <td className="num col-opcional">{p.itens.length}</td>
                      <td className="num">{emReais(totalPedido(p))}</td>
                      <td>
                        <ChipSituacao situacao={p.situacao} />
                      </td>
                    </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          )}
        </div>
      </section>

      <div className="pedidos__veu" aria-hidden="true" onClick={fechar} />

      <aside
        ref={detalheAsideRef}
        className="pedidos__detalhe"
        role={modalAtivo ? "dialog" : undefined}
        aria-modal={modalAtivo || undefined}
        aria-hidden={ehGaveta && !gaveta ? true : undefined}
        aria-label={pedido ? `Detalhe do pedido #${pedido.numero}` : "Detalhe do pedido"}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {pedido && (
            <motion.div
              key={pedido.numero}
              className="cartao detalhe"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: SAIDA }}
              transition={{ duration: 0.22, ease: CURVA }}
            >
              <Detalhe pedido={pedido} fechar={fechar} />
            </motion.div>
          )}
        </AnimatePresence>
      </aside>
    </div>
  );
}

function Detalhe({ pedido: p, fechar }: { pedido: Pedido; fechar: () => void }) {
  const etapas = [
    { rotulo: "Pedido feito", data: p.data },
    { rotulo: "Pagamento confirmado", data: p.pagoEm },
    { rotulo: "Enviado", data: p.enviadoEm },
    { rotulo: "Entregue", data: p.entregueEm },
  ];
  const cancelado = p.situacao === "Cancelado";

  return (
    <>
      <header className="detalhe__cabeca">
        <div>
          <h2 className="detalhe__titulo">Pedido #{p.numero}</h2>
          <p className="texto-2">
            {diaMes(p.data)} às {p.hora} · {relativo(p.data)}
          </p>
        </div>
        <button type="button" className="botao-icone" onClick={fechar} aria-label="Fechar detalhe do pedido">
          <X size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </header>

      <div className="detalhe__situacao">
        <ChipSituacao situacao={p.situacao} />
        <span className="texto-2">{p.pagamento}</span>
      </div>

      {p.nota && (
        <p className="nota">
          <StickyNote size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>{p.nota}</span>
        </p>
      )}

      <section className="detalhe__bloco" aria-label="Cliente">
        <h3 className="detalhe__subtitulo">Cliente</h3>
        <p>{p.cliente}</p>
        <p className="texto-2">{p.email}</p>
        <p className="texto-2">
          {p.cidade} · {p.envio}
        </p>
      </section>

      <section className="detalhe__bloco" aria-label="Itens">
        <h3 className="detalhe__subtitulo">
          {p.itens.length} {p.itens.length === 1 ? "exemplar" : "exemplares"}
        </h3>
        <ul className="detalhe__itens">
          {p.itens.map((id) => {
            const l = livroPorId(id);
            return (
              <li key={id}>
                <CapaMini livro={l} tamanho="m" />
                <span className="celula-dupla">
                  <span>{l.titulo}</span>
                  <span className="texto-2">{l.autor}</span>
                  <SeloEstado estado={l.estado} />
                </span>
                <span className="num">{emReais(l.preco)}</span>
              </li>
            );
          })}
        </ul>
        <dl className="detalhe__contas">
          <div>
            <dt>Subtotal</dt>
            <dd>{emReais(subtotal(p))}</dd>
          </div>
          <div>
            <dt>Frete ({p.envio})</dt>
            <dd>{emReais(p.frete)}</dd>
          </div>
          <div className="detalhe__total">
            <dt>Total</dt>
            <dd>{emReais(totalPedido(p))}</dd>
          </div>
        </dl>
      </section>

      {!cancelado && (
        <section className="detalhe__bloco" aria-label="Andamento">
          <h3 className="detalhe__subtitulo">Andamento</h3>
          <ol className="andamento">
            {etapas.map((e) => (
              <li key={e.rotulo} className={e.data ? "andamento__feito" : undefined}>
                <span className="andamento__marca" aria-hidden="true">
                  {e.data ? <Check size={12} strokeWidth={2.5} /> : <Circle size={8} strokeWidth={2} />}
                </span>
                <span>{e.rotulo}</span>
                <span className="texto-3 tabular">{e.data ? diaMes(e.data) : "pendente"}</span>
              </li>
            ))}
          </ol>
          {p.rastreio && (
            <p className="rastreio texto-2">
              Rastreio <span className="tabular">{p.rastreio}</span>
            </p>
          )}
        </section>
      )}

      <div className="detalhe__acoes">
        {p.situacao === "Pago" && (
          <>
            <button type="button" className="botao botao--principal">
              <Truck size={20} strokeWidth={1.75} aria-hidden="true" />
              Marcar como enviado
            </button>
            <button type="button" className="botao botao--secundario">
              <Printer size={20} strokeWidth={1.75} aria-hidden="true" />
              Imprimir etiqueta
            </button>
          </>
        )}
        {p.situacao === "Aguardando pagamento" && (
          <button type="button" className="botao botao--secundario">
            <MessageCircle size={20} strokeWidth={1.75} aria-hidden="true" />
            Lembrar do Pix
          </button>
        )}
        {p.situacao === "Enviado" && (
          <button type="button" className="botao botao--secundario">
            <Copy size={20} strokeWidth={1.75} aria-hidden="true" />
            Copiar rastreio
          </button>
        )}
        <button type="button" className="botao botao--discreto">
          <MessageCircle size={20} strokeWidth={1.75} aria-hidden="true" />
          Falar com o cliente
        </button>
      </div>
    </>
  );
}
