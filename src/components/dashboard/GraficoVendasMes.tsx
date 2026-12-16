"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion, useSpring } from "motion/react";
import { ChartLine, Table2 } from "lucide-react";
import { vendasPorMes } from "@/data/dashboard";
import { emReais } from "./formato";
import { CURVA } from "./movimento";

const ALTURA = 248;
const M = { topo: 16, dir: 16, base: 28, esq: 64 };
const MAXIMO = 5000;
const MARCAS = [0, 1000, 2000, 3000, 4000, 5000];
const LARG_DICA = 168;

const rotuloEixo = (v: number) => (v === 0 ? "R$ 0" : `R$ ${v / 1000} mil`);

export function GraficoVendasMes({ ordem = 0 }: { ordem?: number }) {
  const [tabela, setTabela] = useState(false);

  return (
    <section
      className="cartao grafico entra"
      style={{ "--i": ordem } as CSSProperties}
      aria-labelledby="titulo-vendas-mes"
    >
      <header className="cartao__cabeca">
        <div>
          <h2 id="titulo-vendas-mes" className="cartao__titulo">
            Vendas por mês
          </h2>
          <p className="cartao__sub">Últimos 12 meses, em reais. Dezembro vai até hoje.</p>
        </div>
        <button
          type="button"
          className="botao botao--discreto botao--p"
          aria-pressed={tabela}
          onClick={() => setTabela((t) => !t)}
        >
          {tabela ? (
            <ChartLine size={16} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Table2 size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
          {tabela ? "Ver como gráfico" : "Ver como tabela"}
        </button>
      </header>

      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={tabela ? "tabela" : "grafico"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: CURVA }}
        >
          {tabela ? <TabelaVendas /> : <Linha />}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

function TabelaVendas() {
  return (
    <div className="tabela-rolagem tabela-rolagem--baixa">
      <table className="tabela tabela--compacta">
        <caption className="sr-only">Vendas por mês, últimos 12 meses</caption>
        <thead>
          <tr>
            <th scope="col">Mês</th>
            <th scope="col" className="num">
              Vendas
            </th>
          </tr>
        </thead>
        <tbody>
          {vendasPorMes.map((m) => (
            <tr key={m.mes}>
              <td className="capitalizar">{m.mesLongo}</td>
              <td className="num">{emReais(m.valor)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Linha() {
  const caixa = useRef<HTMLDivElement>(null);
  const [largura, setLargura] = useState(640);
  const [indice, setIndice] = useState<number | null>(null);
  const x = useSpring(0, { duration: 0.28, bounce: 0 });
  const xDica = useSpring(0, { duration: 0.28, bounce: 0 });

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const obs = new ResizeObserver(([e]) => setLargura(Math.max(280, e.contentRect.width)));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const n = vendasPorMes.length;
  const areaL = largura - M.esq - M.dir;
  const areaA = ALTURA - M.topo - M.base;
  const px = (i: number) => M.esq + (areaL * i) / (n - 1);
  const py = (v: number) => M.topo + areaA * (1 - v / MAXIMO);
  const caminho = vendasPorMes
    .map((m, i) => `${i ? "L" : "M"}${px(i).toFixed(1)} ${py(m.valor).toFixed(1)}`)
    .join(" ");

  // Rótulos do eixo: no celular, um mês sim, outro não.
  const passo = largura < 480 ? 2 : 1;

  const mostrar = (i: number, pular: boolean) => {
    const alvo = px(i);
    const alvoDica = Math.min(Math.max(alvo - LARG_DICA / 2, 0), largura - LARG_DICA);
    if (pular) {
      x.jump(alvo);
      xDica.jump(alvoDica);
    } else {
      x.set(alvo);
      xDica.set(alvoDica);
    }
    setIndice(i);
  };

  const aoMover = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const rel = e.clientX - r.left - M.esq;
    const i = Math.round((rel / areaL) * (n - 1));
    const limitado = Math.min(n - 1, Math.max(0, i));
    if (limitado !== indice) mostrar(limitado, indice === null);
  };

  const aoTeclar = (e: KeyboardEvent<SVGSVGElement>) => {
    const atual = indice ?? n - 1;
    if (e.key === "ArrowRight") mostrar(Math.min(n - 1, atual + 1), indice === null);
    else if (e.key === "ArrowLeft") mostrar(Math.max(0, atual - 1), indice === null);
    else if (e.key === "Home") mostrar(0, indice === null);
    else if (e.key === "End") mostrar(n - 1, indice === null);
    else return;
    e.preventDefault();
  };

  const ponto = indice !== null ? vendasPorMes[indice] : null;
  const ultimo = vendasPorMes[n - 1];

  return (
    <div className="linha" ref={caixa}>
      <svg
        width={largura}
        height={ALTURA}
        viewBox={`0 0 ${largura} ${ALTURA}`}
        role="img"
        aria-label={`Vendas por mês: de ${emReais(vendasPorMes[0].valor)} em janeiro a ${emReais(ultimo.valor)} em dezembro até agora. Use as setas para ler cada mês.`}
        tabIndex={0}
        onPointerMove={aoMover}
        onPointerLeave={() => setIndice(null)}
        onFocus={() => indice === null && mostrar(n - 1, true)}
        onBlur={() => setIndice(null)}
        onKeyDown={aoTeclar}
      >
        <g className="linha__grade">
          {MARCAS.map((v) => (
            <g key={v}>
              <line x1={M.esq} x2={largura - M.dir} y1={py(v)} y2={py(v)} />
              <text x={M.esq - 10} y={py(v)} dy="0.32em" textAnchor="end">
                {rotuloEixo(v)}
              </text>
            </g>
          ))}
        </g>
        <g className="linha__meses">
          {vendasPorMes.map((m, i) =>
            i % passo === (n - 1) % passo ? (
              <text key={m.mes} x={px(i)} y={ALTURA - 8} textAnchor="middle">
                {m.mes}
              </text>
            ) : null,
          )}
        </g>

        <motion.line
          className="linha__guia"
          y1={M.topo}
          y2={M.topo + areaA}
          x1={0}
          x2={0}
          style={{ x }}
          initial={false}
          animate={{ opacity: ponto ? 1 : 0 }}
          transition={{ duration: 0.15, ease: CURVA }}
        />

        <path className="linha__serie" d={caminho} pathLength={1} />

        <circle className="linha__fim" cx={px(n - 1)} cy={py(ultimo.valor)} r={4} />

        <motion.circle
          className="linha__ponto"
          cx={0}
          r={5}
          style={{ x }}
          initial={false}
          animate={{
            cy: py((ponto ?? ultimo).valor),
            opacity: ponto ? 1 : 0,
          }}
          transition={{
            cy: { type: "spring", duration: 0.28, bounce: 0 },
            opacity: { duration: 0.15, ease: CURVA },
          }}
        />
      </svg>

      <motion.div
        className="dica"
        aria-hidden="true"
        style={{ x: xDica, width: LARG_DICA }}
        initial={false}
        animate={{ opacity: ponto ? 1 : 0, y: ponto ? 0 : 4 }}
        transition={{ duration: 0.15, ease: CURVA }}
      >
        {ponto && (
          <>
            <span className="dica__titulo capitalizar">{ponto.mesLongo}</span>
            <span className="dica__valor">{emReais(ponto.valor)}</span>
          </>
        )}
      </motion.div>

      <p className="sr-only" aria-live="polite">
        {ponto ? `${ponto.mesLongo}: ${emReais(ponto.valor)}` : ""}
      </p>
    </div>
  );
}
