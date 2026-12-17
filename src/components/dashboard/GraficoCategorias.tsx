"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChartBarBig, Table2 } from "lucide-react";
import { vendasPorCategoria } from "@/data/dashboard";
import { emReais, emReaisInteiro } from "./formato";
import { CURVA, SAIDA, trocaVista } from "./movimento";

// Ordenadas da maior para a menor; "Outros" sempre por último.
const dados = [...vendasPorCategoria].sort((a, b) =>
  a.categoria === "Outros" ? 1 : b.categoria === "Outros" ? -1 : b.valor - a.valor,
);
const total = dados.reduce((s, d) => s + d.valor, 0);
const maior = Math.max(...dados.map((d) => d.valor));

export function GraficoCategorias({ ordem = 0 }: { ordem?: number }) {
  const [tabela, setTabela] = useState(false);
  const [ativo, setAtivo] = useState<number | null>(null);
  const listaRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (ativo === null) return;
    const fora = (e: PointerEvent) => {
      if (!listaRef.current?.contains(e.target as Node)) setAtivo(null);
    };
    document.addEventListener("pointerdown", fora);
    return () => document.removeEventListener("pointerdown", fora);
  }, [ativo]);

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
          onClick={() => {
            setTabela((t) => !t);
            setAtivo(null);
          }}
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
          {...trocaVista}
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
            <ul ref={listaRef} className="barras" aria-label="Vendas por categoria em dezembro">
              {dados.map((d, j) => {
                const pct = Math.round((d.valor / total) * 100);
                const aberta = ativo === j;
                return (
                  <li key={d.categoria} className="barras__item">
                    <button
                      type="button"
                      className="barras__linha"
                      aria-label={`${d.categoria}: ${emReais(d.valor)}, ${d.livros} ${d.livros === 1 ? "livro" : "livros"} (${pct}%)`}
                      aria-pressed={aberta}
                      onPointerEnter={() => setAtivo(j)}
                      onPointerLeave={() => setAtivo((a) => (a === j ? null : a))}
                      onPointerDown={() => setAtivo(j)}
                      onFocus={() => setAtivo(j)}
                      onBlur={() => setAtivo((a) => (a === j ? null : a))}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") setAtivo(null);
                      }}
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
                    </button>
                    <AnimatePresence>
                      {aberta && (
                        <div className="barras__dica-ancora" aria-hidden="true">
                          <motion.div
                            className="dica"
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, transition: SAIDA }}
                            transition={{ duration: 0.15, ease: CURVA }}
                          >
                            <span className="dica__titulo">{d.categoria}</span>
                            <span className="dica__valor">
                              {emReais(d.valor)} · {d.livros} {d.livros === 1 ? "livro" : "livros"}
                            </span>
                          </motion.div>
                        </div>
                      )}
                    </AnimatePresence>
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
