"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CircleCheck, MessageCircle, Truck, X } from "lucide-react";
import { livroPorId, pedidos } from "@/data/dashboard";
import { Abas, idAba } from "./Abas";
import { diaMes, emReais, relativo, totalPedido } from "./formato";
import { MOLA_RAPIDA, SAIDA, linhaTabela } from "./movimento";

type Filtro = "enviar" | "pagamento";

export function PedidosAcao({ ordem = 0 }: { ordem?: number }) {
  const [filtro, setFiltroBruto] = useState<Filtro>("enviar");
  // Na primeira montagem as linhas chegam com o cartão; depois de trocar de aba, em cascata.
  const [trocas, setTrocas] = useState(0);
  const setFiltro = (f: Filtro) => {
    if (f === filtro) return;
    setTrocas((t) => t + 1);
    setFiltroBruto(f);
  };
  const [enviados, setEnviados] = useState<number[]>([]);
  const [aviso, setAviso] = useState<number | null>(null);
  const [raizAviso, setRaizAviso] = useState<HTMLElement | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- monta o portal dentro de .painel só no cliente
    setRaizAviso(document.querySelector<HTMLElement>(".painel") ?? document.body);
  }, []);

  // O aviso some sozinho em 5 s, como pede o guia.
  useEffect(() => {
    if (aviso === null) return;
    const t = window.setTimeout(() => setAviso(null), 5000);
    return () => window.clearTimeout(t);
  }, [aviso]);

  const paraEnviar = pedidos
    .filter((p) => p.situacao === "Pago" && !enviados.includes(p.numero))
    .sort((a, b) => (a.pagoEm! < b.pagoEm! ? -1 : 1));
  const aguardando = pedidos.filter((p) => p.situacao === "Aguardando pagamento");
  const lista = filtro === "enviar" ? paraEnviar : aguardando;

  return (
    <section
      className="cartao cartao--tabela entra"
      style={{ "--i": ordem } as CSSProperties}
      aria-labelledby="titulo-acao"
    >
      <header className="cartao__cabeca">
        <div>
          <h2 id="titulo-acao" className="cartao__titulo">
            Pedidos que precisam de ação
          </h2>
          <p className="cartao__sub">Os mais antigos primeiro. A coleta dos Correios passa às 16h.</p>
        </div>
        <Link href="/dashboard/pedidos" className="botao botao--discreto botao--p">
          Ver todos
          <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </header>

      <Abas
        grupo="acao"
        idBase="aba-acao"
        rotulo="Tipo de pendência"
        controla="painel-acao"
        ativa={filtro}
        aoTrocar={setFiltro}
        abas={[
          { id: "enviar", rotulo: "Pagos, para enviar", contador: paraEnviar.length },
          { id: "pagamento", rotulo: "Aguardando pagamento", contador: aguardando.length },
        ]}
      />

      <div id="painel-acao" role="tabpanel" aria-labelledby={idAba("aba-acao", filtro)} className="tabela-rolagem">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={filtro}
            // O quadro (cabeçalho da tabela) troca seco; quem entra em cascata são as linhas.
            // O antigo sai em 120 ms com 4 px para cima, já fora do fluxo (popLayout).
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4, transition: SAIDA }}
          >
            {lista.length === 0 ? (
              <p className="vazio-curto">
                <CircleCheck size={20} strokeWidth={1.75} aria-hidden="true" />
                Tudo enviado por hoje.
              </p>
            ) : (
              <table className="tabela">
                <caption className="sr-only">
                  {filtro === "enviar" ? "Pedidos pagos esperando envio" : "Pedidos aguardando pagamento"}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">{filtro === "enviar" ? "Pago em" : "Feito em"}</th>
                    <th scope="col" className="col-opcional">
                      Pedido
                    </th>
                    <th scope="col">Cliente</th>
                    <th scope="col" className="col-opcional">
                      Itens
                    </th>
                    <th scope="col" className="num">
                      Total
                    </th>
                    <th scope="col" className="acoes">
                      <span className="sr-only">Ações</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence initial={trocas > 0}>
                    {lista.map((p, i) => {
                      const data = filtro === "enviar" ? p.pagoEm! : p.data;
                      const antigo = relativo(data) !== "hoje" && relativo(data) !== "ontem";
                      return (
                        <motion.tr
                          key={p.numero}
                          {...linhaTabela(i)}
                          exit={{ opacity: 0, x: 12, transition: MOLA_RAPIDA }}
                        >
                          <td>
                            <span className="data-col">
                              <span className={`data-col__dia${antigo ? " data-col__dia--antigo" : ""}`}>
                                {diaMes(data)}
                              </span>
                              <span className="data-col__rel">{relativo(data)}</span>
                            </span>
                          </td>
                          <td className="num-pedido col-opcional">#{p.numero}</td>
                          <td>
                            <span className="celula-dupla">
                              <span className="sem-quebra">{p.cliente}</span>
                              <span className="texto-2">
                                <span className="so-estreito-inline">#{p.numero} · </span>
                                {p.cidade} · {p.envio}
                              </span>
                            </span>
                          </td>
                          <td className="col-opcional">
                            <span className="itens-lista">
                              {p.itens.map((id) => livroPorId(id).titulo).join(", ")}
                            </span>
                          </td>
                          <td className="num">{emReais(totalPedido(p))}</td>
                          <td className="acoes">
                            {filtro === "enviar" ? (
                              <button
                                type="button"
                                className="botao botao--secundario botao--p"
                                aria-label={`Marcar pedido ${p.numero} como enviado`}
                                onClick={() => {
                                  setEnviados((e) => [...e, p.numero]);
                                  setAviso(p.numero);
                                }}
                              >
                                <Truck size={16} strokeWidth={1.75} aria-hidden="true" />
                                <span className="so-largo">Marcar enviado</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="botao botao--discreto botao--p"
                                aria-label={`Lembrar ${p.cliente} do pagamento`}
                              >
                                <MessageCircle size={16} strokeWidth={1.75} aria-hidden="true" />
                                <span className="so-largo">Lembrar</span>
                              </button>
                            )}
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {raizAviso &&
        createPortal(
          <div className="avisos" aria-live="polite">
            <AnimatePresence>
              {aviso !== null && (
                <motion.div
                  key={aviso}
                  className="aviso aviso--sucesso"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0, transition: MOLA_RAPIDA }}
                  exit={{ opacity: 0, y: 8, transition: SAIDA }}
                  role="status"
                >
                  <CircleCheck size={20} strokeWidth={1.75} aria-hidden="true" />
                  <span>Pedido #{aviso} marcado como enviado.</span>
                  <button
                    type="button"
                    className="botao botao--discreto botao--p"
                    onClick={() => {
                      setEnviados((e) => e.filter((n) => n !== aviso));
                      setAviso(null);
                    }}
                  >
                    Desfazer
                  </button>
                  <button
                    type="button"
                    className="botao-icone botao-icone--p"
                    aria-label="Fechar aviso"
                    onClick={() => setAviso(null)}
                  >
                    <X size={16} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>,
          raizAviso,
        )}
    </section>
  );
}
