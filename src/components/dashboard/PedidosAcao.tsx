"use client";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CircleCheck, TriangleAlert } from "lucide-react";
import { precisaDaEquipe, usePedidos } from "@/lib/pedidos/painel";
import { Abas, idAba } from "./Abas";
import { emReais } from "./formato";
import { MOLA_RAPIDA, SAIDA, linhaTabela } from "./movimento";
import { EntrarDeNovo } from "./pedidos/AvisosPedidos";
import { PROBLEMAS, destino, diaMes, diasDesde, relativo } from "./pedidos/textos";
import "./pedidos/pedidos.css";

type Filtro = "resolver" | "pagamento";
/** O resto está na tela Pedidos. */
const NO_CARTAO = 6;

/** Pedidos de verdade que esperam a equipe. As ações ficam no detalhe, na tela Pedidos. */
export function PedidosAcao({ ordem = 0 }: { ordem?: number }) {
  const { pedidos, carregado, erro, bancoAntigo, semSessao, recarregar } = usePedidos();
  const [filtro, setFiltroBruto] = useState<Filtro>("resolver");
  // Na primeira montagem as linhas chegam com o cartão; depois de trocar de aba, em cascata.
  const [trocas, setTrocas] = useState(0);
  const setFiltro = (f: Filtro) => {
    if (f === filtro) return;
    setTrocas((t) => t + 1);
    setFiltroBruto(f);
  };

  // Os com problema primeiro; depois, os que esperam há mais tempo.
  const resolver = pedidos
    .filter(precisaDaEquipe)
    .sort(
      (a, b) =>
        Number(b.problema !== null) - Number(a.problema !== null) ||
        Date.parse(a.pagoEm ?? a.criadoEm) - Date.parse(b.pagoEm ?? b.criadoEm),
    );
  const aguardando = pedidos.filter((p) => p.situacao === "Aguardando pagamento").reverse();
  const lista = filtro === "resolver" ? resolver : aguardando;

  let vazio: ReactNode = null;
  if (semSessao) {
    vazio = (
      <div className="vazio-curto vazio-curto--coluna">
        <p>Sua sessão terminou. Entre de novo para ver os pedidos.</p>
        <EntrarDeNovo className="botao botao--secundario botao--p" />
      </div>
    );
  } else if (!carregado && erro) {
    vazio = (
      <div className="vazio-curto vazio-curto--coluna">
        <p>Não conseguimos carregar os pedidos.</p>
        <button type="button" className="botao botao--secundario botao--p" onClick={() => void recarregar()}>
          Tentar de novo
        </button>
      </div>
    );
  } else if (!carregado && !bancoAntigo) {
    vazio = <p className="vazio-curto">Carregando os pedidos...</p>;
  } else if (lista.length === 0) {
    vazio = (
      <p className="vazio-curto">
        <CircleCheck size={20} strokeWidth={1.75} aria-hidden="true" />
        {filtro === "resolver" ? "Nenhum pedido para resolver." : "Nenhum pedido esperando pagamento."}
      </p>
    );
  }

  return (
    <section
      className="cartao cartao--tabela entra pd-resolver"
      style={{ "--i": ordem } as CSSProperties}
      aria-labelledby="titulo-acao"
    >
      <header className="cartao__cabeca">
        <div>
          <h2 id="titulo-acao" className="cartao__titulo">
            Pedidos para resolver
          </h2>
          <p className="cartao__sub">Pedidos de verdade. Primeiro os com problema, depois os mais antigos.</p>
        </div>
        <Link href="/dashboard/pedidos" className="botao botao--discreto botao--p">
          Ver todos
          <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </header>

      <div className="pd-abas">
        <Abas
          grupo="acao"
          idBase="aba-acao"
          rotulo="Tipo de pendência"
          controla="painel-acao"
          ativa={filtro}
          aoTrocar={setFiltro}
          abas={[
            { id: "resolver", rotulo: "Pagos e com problema", contador: resolver.length },
            { id: "pagamento", rotulo: "Aguardando pagamento", contador: aguardando.length },
          ]}
        />
      </div>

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
            {vazio ?? (
              <table className="tabela">
                <caption className="sr-only">
                  {filtro === "resolver" ? "Pedidos pagos ou com problema" : "Pedidos aguardando pagamento"}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">{filtro === "resolver" ? "Pago em" : "Feito em"}</th>
                    <th scope="col">Cliente</th>
                    <th scope="col" className="col-opcional">
                      Livros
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
                    {lista.slice(0, NO_CARTAO).map((p, i) => {
                      const data = (filtro === "resolver" && p.pagoEm) || p.criadoEm;
                      return (
                        <motion.tr
                          key={p.id}
                          {...linhaTabela(i)}
                          exit={{ opacity: 0, x: 12, transition: MOLA_RAPIDA }}
                        >
                          <td>
                            <span className="data-col">
                              <span className={`data-col__dia${diasDesde(data) > 1 ? " data-col__dia--antigo" : ""}`}>
                                {diaMes(data)}
                              </span>
                              <span className="data-col__rel">{relativo(data)}</span>
                            </span>
                          </td>
                          <td>
                            <span className="celula-dupla">
                              <span>{p.nome}</span>
                              <span className="texto-2">
                                {p.codigo} · {destino(p)}
                              </span>
                              {p.problema && (
                                <span className="pd-aviso-linha">
                                  <TriangleAlert size={14} strokeWidth={1.75} aria-hidden="true" />
                                  {PROBLEMAS[p.problema]}
                                </span>
                              )}
                            </span>
                          </td>
                          <td className="col-opcional">
                            <span className="itens-lista">
                              {p.itens.map((x) => `${x.livroId} ${x.titulo}`).join(", ")}
                            </span>
                          </td>
                          <td className="num">{emReais(p.total)}</td>
                          <td className="acoes">
                            <Link
                              href={`/dashboard/pedidos?pedido=${p.codigo}`}
                              className="botao botao--secundario botao--p"
                              aria-label={`Abrir pedido ${p.codigo}`}
                            >
                              Abrir
                            </Link>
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
      {lista.length > NO_CARTAO && (
        <p className="pd-mais texto-2">
          Mais {lista.length - NO_CARTAO} em{" "}
          <Link href="/dashboard/pedidos" className="pd-link">
            Pedidos
          </Link>
        </p>
      )}
    </section>
  );
}
