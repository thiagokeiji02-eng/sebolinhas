"use client";

import { useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChartBarBig, Table2 } from "lucide-react";
import { vendasPorCategoria } from "@/data/dashboard";
import { emReais, emReaisInteiro } from "./formato";
import { CURVA } from "./movimento";

// Ordenadas da maior para a menor; "Outros" sempre por último.
const dados = [...vendasPorCategoria].sort((a, b) =>
  a.categoria === "Outros" ? 1 : b.categoria === "Outros" ? -1 : b.valor - a.valor,
);
const total = dados.reduce((s, d) => s + d.valor, 0);
const maior = Math.max(...dados.map((d) => d.valor));

export function GraficoCategorias({ ordem = 0 }: { ordem?: number }) {
  const [tabela, setTabela] = useState(false);

  return (
    <section
      className="cartao entra"
      style={{ "--i": ordem } as CSSProperties}
      aria-labelledby="titulo-categorias"
    >
      <header className="cartao__cabeca">
        <div>
          <h2 id="titulo-categorias" className="cartao__titulo">
            Vendas por categoria
          </h2>
          <p className="cartao__sub">Dezembro, em reais</p>
        </div>
        <button
          type="button"
          className="botao botao--discreto botao--p"
          aria-pressed={tabela}
          onClick={() => setTabela((t) => !t)}
        >
          {tabela ? (
            <ChartBarBig size={16} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Table2 size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
          {tabela ? "Ver como gráfico" : "Ver como tabela"}
        </button>
      </header>

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={tabela ? "t" : "g"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: CURVA }}
        >
          {tabela ? (
            <table className="tabela tabela--compacta">
              <caption className="sr-only">Vendas por categoria em dezembro</caption>
              <thead>
                <tr>
                  <th scope="col">Categoria</th>
                  <th scope="col" className="num">
                    Livros
                  </th>
                  <th scope="col" className="num">
                    Vendas
                  </th>
                </tr>
              </thead>
              <tbody>
                {dados.map((d) => (
                  <tr key={d.categoria}>
                    <td>{d.categoria}</td>
                    <td className="num">{d.livros}</td>
                    <td className="num">{emReais(d.valor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <ul className="barras" aria-label="Vendas por categoria em dezembro">
              {dados.map((d, j) => {
                const pct = Math.round((d.valor / total) * 100);
                return (
                  <li
                    key={d.categoria}
                    className="barras__linha"
                    title={`${d.categoria}: ${emReais(d.valor)} em ${d.livros} livros (${pct}%)`}
                  >
                    <span className="barras__rotulo">{d.categoria}</span>
                    <span className="barras__valor">
                      {emReaisInteiro(d.valor)}
                      <span className="barras__pct">{pct}%</span>
                    </span>
                    <span className="barras__trilho" aria-hidden="true">
                      <span
                        className="barras__barra"
                        style={
                          {
                            "--escala": d.valor / maior,
                            "--j": j,
                          } as CSSProperties
                        }
                      />
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
