"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChartColumn, Table2 } from "lucide-react";
import { semana } from "@/data/dashboard";
import { CURVA, SAIDA, trocaVista } from "./movimento";

export function CartaoSemana({ ordem = 0 }: { ordem?: number }) {
  const [tabela, setTabela] = useState(false);
  const [ativo, setAtivo] = useState<number | null>(null);
  const graficoRef = useRef<HTMLElement>(null);
  const maior = Math.max(...semana.seisSemanas.map((s) => s.valor));
  const atual = semana.seisSemanas.at(-1)!;
  const semanaAtiva = ativo !== null ? semana.seisSemanas[ativo] : null;

  useEffect(() => {
    if (ativo === null) return;
    const fora = (e: PointerEvent) => {
      if (!graficoRef.current?.contains(e.target as Node)) setAtivo(null);
    };
    document.addEventListener("pointerdown", fora);
    return () => document.removeEventListener("pointerdown", fora);
  }, [ativo]);

  return (
    <section className="cartao semana entra" style={{ "--i": ordem } as CSSProperties} aria-labelledby="titulo-semana">
      <header className="cartao__cabeca">
        <div>
          <h2 id="titulo-semana" className="cartao__titulo">
            Últimos 7 dias
          </h2>
          <p className="cartao__sub">{semana.periodo}, comparado aos 7 dias antes</p>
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
            <ChartColumn size={16} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Table2 size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
          {tabela ? "Ver como gráfico" : "Ver como tabela"}
        </button>
      </header>

      <dl className="semana__numeros">
        {semana.numeros.map((n) => (
          <div key={n.rotulo} className="semana__numero">
            <dt>{n.rotulo}</dt>
            <dd>
              <span className="semana__valor">{n.valor}</span>
              <span className="semana__antes">antes {n.anterior}</span>
            </dd>
          </div>
        ))}
      </dl>

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={tabela ? "tabela" : "grafico"} className="semana__rodape" {...trocaVista}>
          {tabela ? (
            <table className="tabela tabela--compacta">
              <caption className="sr-only">Livros vendidos por semana, últimas 6 semanas</caption>
              <thead>
                <tr>
                  <th scope="col">Semana</th>
                  <th scope="col" className="num">
                    Livros vendidos
                  </th>
                </tr>
              </thead>
              <tbody>
                {semana.seisSemanas.map((s) => (
                  <tr key={s.rotulo}>
                    <td>{s === atual ? `${s.rotulo} (esta semana)` : s.rotulo}</td>
                    <td className="num">{s.valor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <figure ref={graficoRef} className="mini-barras">
              <figcaption>Livros vendidos, 6 semanas</figcaption>
              <div className="mini-barras__area">
                <ol aria-label="Livros vendidos por semana">
                  {semana.seisSemanas.map((s, j) => {
                    const eAtual = s === atual;
                    const mostraValor = ativo === j || (ativo === null && eAtual);
                    return (
                      <li key={s.rotulo}>
                        <button
                          type="button"
                          className="mini-barras__botao"
                          aria-label={`${s.rotulo}: ${s.valor} livros${eAtual ? " (esta semana)" : ""}`}
                          aria-pressed={ativo === j}
                          onPointerEnter={() => setAtivo(j)}
                          onPointerLeave={() => setAtivo((a) => (a === j ? null : a))}
                          onPointerDown={() => setAtivo(j)}
                          onFocus={() => setAtivo(j)}
                          onBlur={() => setAtivo((a) => (a === j ? null : a))}
                          onKeyDown={(e) => {
                            if (e.key === "Escape") setAtivo(null);
                          }}
                        >
                          {mostraValor && (
                            <span className="mini-barras__valor" aria-hidden="true">
                              {s.valor}
                            </span>
                          )}
                          <span
                            className={`mini-barras__barra${eAtual ? " mini-barras__barra--atual" : ""}`}
                            style={{ "--escala": s.valor / maior, "--j": j } as CSSProperties}
                            aria-hidden="true"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <AnimatePresence>
                  {semanaAtiva && ativo !== null && (
                    <div
                      className="mini-barras__dica-ancora"
                      aria-hidden="true"
                      style={{
                        left: `${Math.min(80, Math.max(20, ((ativo + 0.5) / semana.seisSemanas.length) * 100))}%`,
                      }}
                    >
                      <motion.div
                        key={semanaAtiva.rotulo}
                        className="dica"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, transition: SAIDA }}
                        transition={{ duration: 0.15, ease: CURVA }}
                      >
                        <span className="dica__titulo">{semanaAtiva.rotulo}</span>
                        <span className="dica__valor">{semanaAtiva.valor} livros</span>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </div>
              <div className="mini-barras__eixo" aria-hidden="true">
                <span>{semana.seisSemanas[0].rotulo}</span>
                <span>esta semana</span>
              </div>
            </figure>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
