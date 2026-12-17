"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, animate, motion, useReducedMotion, useSpring } from "motion/react";
import { ChartLine, Table2 } from "lucide-react";
import { vendasPorMes } from "@/data/dashboard";
import { Abas, idAba, type Aba } from "./Abas";
import { emReaisInteiro } from "./formato";
import { CURVA, MOLA, SAIDA, linhaTabela, trocaVista } from "./movimento";
import { Numero, Roleta } from "./Numeros";

const ALTURA = 248;
const M = { topo: 16, dir: 16, base: 28, esq: 64 };
const MAXIMO = 5000;
const MARCAS = [0, 1000, 2000, 3000, 4000, 5000];
const LARG_DICA = 168;
const N = vendasPorMes.length;

type Janela = "6" | "12";
const JANELAS: Aba<Janela>[] = [
  { id: "6", rotulo: "6 meses" },
  { id: "12", rotulo: "12 meses" },
];

const rotuloEixo = (v: number) => (v === 0 ? "R$ 0" : `R$ ${v / 1000} mil`);

/** Escalas do gráfico para uma largura e uma janela (quantos meses aparecem). */
function escalas(largura: number, meses: number) {
  const areaL = largura - M.esq - M.dir;
  const areaA = ALTURA - M.topo - M.base;
  return {
    areaL,
    areaA,
    px: (i: number) => M.esq + (areaL * i) / (meses - 1),
    py: (v: number) => M.topo + areaA * (1 - v / MAXIMO),
  };
}

/**
 * Sempre 12 pontos, um por mês, para a linha poder morfar entre as janelas:
 * os meses fora da janela ficam empilhados no primeiro ponto visível.
 */
function pontosPara(largura: number, meses: number): [number, number][] {
  const { px, py } = escalas(largura, meses);
  const inicio = N - meses;
  return vendasPorMes.map((m, k) =>
    k < inicio ? [px(0), py(vendasPorMes[inicio].valor)] : [px(k - inicio), py(m.valor)],
  );
}

const caminhoDe = (pts: [number, number][]) =>
  pts.map(([x, y], k) => `${k ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

export function GraficoVendasMes({ ordem = 0 }: { ordem?: number }) {
  const [tabela, setTabela] = useState(false);
  const [janela, setJanela] = useState<Janela>("12");
  const meses = Number(janela);
  const visiveis = vendasPorMes.slice(-meses);
  const total = visiveis.reduce((s, m) => s + m.valor, 0);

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
          <p className="cartao__sub">
            R$ <Numero valor={total} formato="reais-inteiro" id="vendas-janela" /> em{" "}
            <Roleta valor={meses} /> meses. Dezembro vai até hoje.
          </p>
        </div>
        <div className="cartao__ferramentas">
          <Abas
            grupo="vendas-janela"
            idBase="aba-vendas"
            rotulo="Período do gráfico"
            controla="painel-vendas-mes"
            ativa={janela}
            aoTrocar={setJanela}
            abas={JANELAS}
          />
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
        </div>
      </header>

      <div id="painel-vendas-mes" role="tabpanel" aria-labelledby={idAba("aba-vendas", janela)}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={tabela ? "tabela" : "grafico"} {...trocaVista}>
            {tabela ? <TabelaVendas meses={meses} /> : <Linha meses={meses} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

function TabelaVendas({ meses }: { meses: number }) {
  const visiveis = vendasPorMes.slice(-meses);
  return (
    <div className="tabela-rolagem tabela-rolagem--baixa">
      <table className="tabela tabela--compacta">
        <caption className="sr-only">Vendas por mês, últimos {meses} meses</caption>
        <thead>
          <tr>
            <th scope="col">Mês</th>
            <th scope="col" className="num">
              Vendas
            </th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false}>
            {visiveis.map((m, i) => (
              <motion.tr key={m.mes} {...linhaTabela(i)}>
                <td className="capitalizar">{m.mesLongo}</td>
                <td className="num">{emReaisInteiro(m.valor)}</td>
              </motion.tr>
            ))}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}

function Linha({ meses }: { meses: number }) {
  const caixa = useRef<HTMLDivElement>(null);
  const serie = useRef<SVGPathElement>(null);
  const atual = useRef<[number, number][] | null>(null);
  const janelaAnterior = useRef(meses);
  const reduzir = useReducedMotion();
  const [largura, setLargura] = useState(640);
  const [indice, setIndice] = useState<number | null>(null);
  const [mesesVistos, setMesesVistos] = useState(meses);
  // O "d" inicial vai no HTML; depois quem desenha a linha é o efeito abaixo (sem re-render por quadro).
  const [dInicial] = useState(() => caminhoDe(pontosPara(640, meses)));
  const x = useSpring(0, { duration: 0.28, bounce: 0 });
  const xDica = useSpring(0, { duration: 0.28, bounce: 0 });

  // Trocou a janela: a dica de leitura fecha (o índice antigo não vale mais).
  if (mesesVistos !== meses) {
    setMesesVistos(meses);
    setIndice(null);
  }

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const obs = new ResizeObserver(([e]) => setLargura(Math.max(280, e.contentRect.width)));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // A linha morfa da forma anterior para a nova, ponto a ponto (spring sem quique).
  // Interrompível: a próxima troca parte da forma que está na tela.
  useEffect(() => {
    const path = serie.current;
    if (!path) return;
    const alvo = pontosPara(largura, meses);
    const desenha = (pts: [number, number][]) => {
      atual.current = pts;
      path.setAttribute("d", caminhoDe(pts));
    };
    const de = atual.current;
    const trocouJanela = janelaAnterior.current !== meses;
    janelaAnterior.current = meses;
    if (!de || !trocouJanela || reduzir) {
      desenha(alvo);
      return;
    }
    const controle = animate(0, 1, {
      ...MOLA,
      duration: 0.55,
      onUpdate: (t) =>
        desenha(de.map(([x0, y0], k) => [x0 + (alvo[k][0] - x0) * t, y0 + (alvo[k][1] - y0) * t])),
    });
    return () => controle.stop();
  }, [largura, meses, reduzir]);

  const visiveis = vendasPorMes.slice(-meses);
  const n = visiveis.length;
  const { areaL, areaA, px, py } = escalas(largura, meses);

  // Rótulos do eixo: no celular, com 12 meses, um mês sim, outro não.
  const passo = largura < 480 && meses > 6 ? 2 : 1;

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
    const atualI = indice ?? n - 1;
    if (e.key === "ArrowRight") mostrar(Math.min(n - 1, atualI + 1), indice === null);
    else if (e.key === "ArrowLeft") mostrar(Math.max(0, atualI - 1), indice === null);
    else if (e.key === "Home") mostrar(0, indice === null);
    else if (e.key === "End") mostrar(n - 1, indice === null);
    else return;
    e.preventDefault();
  };

  useEffect(() => {
    if (indice === null) return;
    const fora = (e: globalThis.PointerEvent) => {
      if (!caixa.current?.contains(e.target as Node)) setIndice(null);
    };
    document.addEventListener("pointerdown", fora);
    return () => document.removeEventListener("pointerdown", fora);
  }, [indice]);

  const ponto = indice !== null ? visiveis[indice] : null;
  const ultimo = visiveis[n - 1];

  return (
    <div className="linha" ref={caixa}>
      <svg
        width={largura}
        height={ALTURA}
        viewBox={`0 0 ${largura} ${ALTURA}`}
        role="img"
        aria-label={`Vendas por mês: de ${emReaisInteiro(visiveis[0].valor)} em ${visiveis[0].mesLongo} a ${emReaisInteiro(ultimo.valor)} em dezembro até agora. Use as setas para ler cada mês.`}
        tabIndex={0}
        onPointerDown={aoMover}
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
        <g className="linha__eixo-x">
          <AnimatePresence initial={false}>
            <motion.g
              key={meses}
              className="linha__meses"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.3, ease: CURVA, delay: 0.08 } }}
              exit={{ opacity: 0, transition: SAIDA }}
            >
              {visiveis.map((m, i) =>
                i % passo === (n - 1) % passo ? (
                  <text key={m.mes} x={px(i)} y={ALTURA - 8} textAnchor="middle">
                    {m.mes}
                  </text>
                ) : null,
              )}
            </motion.g>
          </AnimatePresence>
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

        <path ref={serie} className="linha__serie" d={dInicial} pathLength={1} />

        <circle className="linha__fim" cx={px(n - 1)} cy={py(ultimo.valor)} r={5} />
        <text
          className="linha__atual"
          x={px(n - 1)}
          y={py(ultimo.valor) - 12}
          textAnchor="end"
          aria-hidden="true"
          data-oculto={ponto ? "sim" : "nao"}
        >
          {emReaisInteiro(ultimo.valor)}
        </text>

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
            <span className="dica__valor">{emReaisInteiro(ponto.valor)}</span>
          </>
        )}
      </motion.div>

      <p className="sr-only" aria-live="polite">
        {ponto ? `${ponto.mesLongo}: ${emReaisInteiro(ponto.valor)}` : ""}
      </p>
    </div>
  );
}
