"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { formatarPreco, type Livro } from "@/data/livros";
import { Capa } from "./Capa";
import { SeloEstado, SeloNovidade } from "./SeloEstado";

/** Quanto o livro sob o mouse cresce em relação ao tamanho de repouso. */
const AUMENTO = 1.85;
/** Distância (px) em que os vizinhos ainda sentem o efeito de lupa. */
const ALCANCE = 260;
/** Altura de repouso no computador; encolhe se a tela for estreita. */
const ALTURA_BASE_MAX = 138;
/** Altura fixa no celular, onde o efeito vem da rolagem e não do mouse. */
const ALTURA_TOQUE = 170;
const ESPACO = 12;
/** Padding lateral da fileira no computador (px-6). */
const MARGEM = 24;
/**
 * Mola sem quique (amortecimento acima do crítico): segue o mouse com suavidade,
 * é interrompível a qualquer momento e nunca passa do ponto.
 */
const MOLA = { stiffness: 320, damping: 42, mass: 1 };

/** true em telas de toque, onde não existe "passar o mouse". */
function useToque() {
  const [toque, setToque] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const atualizar = () => setToque(!mq.matches);
    atualizar();
    mq.addEventListener("change", atualizar);
    return () => mq.removeEventListener("change", atualizar);
  }, []);
  return toque;
}

/** Curva em sino: 1 no centro do mouse, 0 a partir de ALCANCE. */
function sino(d: number) {
  const a = Math.abs(d);
  return a >= ALCANCE ? 0 : (Math.cos((Math.PI * a) / ALCANCE) + 1) / 2;
}

type Geometria = { larguras: number[]; centros: number[] };

/**
 * Lupa só com transform: cada livro mantém o tamanho de repouso no layout e cresce
 * com scale (a partir da base); os vizinhos abrem espaço com translateX. Assim
 * nada de largura/altura é animado e o navegador não refaz o layout a cada quadro.
 */
function lupa(x: number, k: number, g: Geometria, i: number) {
  let antes = 0;
  let total = 0;
  let proprio = 0;
  for (let j = 0; j < g.larguras.length; j++) {
    const extra = g.larguras[j] * (AUMENTO - 1) * k * sino(x - g.centros[j]);
    total += extra;
    if (j < i) antes += extra;
    if (j === i) proprio = extra;
  }
  return {
    escala: 1 + proprio / g.larguras[i],
    x: antes + proprio / 2 - total / 2,
  };
}

type Props = {
  livros: Livro[];
  abertoId: string | null;
  onAbrir: (livro: Livro, origem: HTMLButtonElement) => void;
};

export function Estante({ livros, abertoId, onAbrir }: Props) {
  const toque = useToque();
  const reduzir = useReducedMotion() ?? false;
  const [destaque, setDestaque] = useState<Livro | null>(null);
  const [base, setBase] = useState(ALTURA_BASE_MAX);
  const area = useRef<HTMLDivElement>(null);
  const fileira = useRef<HTMLDivElement>(null);

  // Computador: posição do mouse (relativa à fileira) e intensidade da lupa (0 a 1), ambas com mola.
  const focoAlvo = useMotionValue(0);
  const foco = useSpring(focoAlvo, MOLA);
  const intensidadeAlvo = useMotionValue(0);
  const intensidade = useSpring(intensidadeAlvo, MOLA);

  // Celular: centro da fileira em coordenadas da tela.
  const focoToque = useMotionValue(Infinity);

  // No computador: ajusta o tamanho de repouso para a estante caber na tela,
  // deixando folga para o livro aumentado.
  useEffect(() => {
    if (toque || !area.current) return;
    const el = area.current;
    const medir = () => {
      const largura = el.clientWidth;
      const proporcaoMedia = livros.reduce((s, l) => s + l.proporcao * l.altura, 0);
      const folgaLupa = ALTURA_BASE_MAX * (AUMENTO - 1) * 1.4;
      const cabe = (largura - folgaLupa - ESPACO * (livros.length - 1) - 48) / proporcaoMedia;
      setBase(Math.max(70, Math.min(ALTURA_BASE_MAX, cabe)));
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [toque, livros]);

  // Centros de repouso de cada livro, calculados (não medidos): o layout nunca muda com a lupa.
  const geometria = useMemo<Geometria>(() => {
    const larguras = livros.map((l) => base * l.altura * l.proporcao);
    const centros: number[] = [];
    let x = MARGEM;
    for (const w of larguras) {
      centros.push(x + w / 2);
      x += w + ESPACO;
    }
    return { larguras, centros };
  }, [livros, base]);

  // No celular: o "foco" é o centro da fileira, e o livro mais próximo dele cresce.
  useEffect(() => {
    const el = fileira.current;
    if (!toque || !el) {
      focoToque.set(Infinity);
      return;
    }
    const atualizar = () => {
      const r = el.getBoundingClientRect();
      const centro = r.left + r.width / 2;
      focoToque.set(centro);
      let maisPerto: string | undefined;
      let menor = Infinity;
      el.querySelectorAll<HTMLElement>("[data-livro]").forEach((b) => {
        const br = b.getBoundingClientRect();
        const d = Math.abs(br.left + br.width / 2 - centro);
        if (d < menor) {
          menor = d;
          maisPerto = b.dataset.livro;
        }
      });
      setDestaque(livros.find((l) => l.id === maisPerto) ?? null);
    };
    atualizar();
    el.addEventListener("scroll", atualizar, { passive: true });
    window.addEventListener("resize", atualizar);
    return () => {
      el.removeEventListener("scroll", atualizar);
      window.removeEventListener("resize", atualizar);
    };
  }, [toque, livros, focoToque]);

  const lupaAtiva = !toque && !reduzir;

  /** Leva a lupa até x. Se ela estava apagada, pula direto para lá em vez de varrer a fileira. */
  const mirar = (x: number) => {
    if (intensidade.get() < 0.02) foco.jump(x);
    focoAlvo.set(x);
    intensidadeAlvo.set(1);
  };

  return (
    <section aria-label="Estante" ref={area} className="w-full">
      <div className={toque ? "relative -mx-6" : "relative mx-auto w-fit"}>
        <div
          ref={fileira}
          onMouseMove={(e) => {
            if (!lupaAtiva || !fileira.current) return;
            mirar(e.clientX - fileira.current.getBoundingClientRect().left);
          }}
          onMouseLeave={() => {
            intensidadeAlvo.set(0);
            if (!toque) setDestaque(null);
          }}
          className={
            toque
              ? "sem-barra flex snap-x snap-mandatory items-end gap-6 overflow-x-auto pt-16 pb-1"
              : "flex items-end px-6"
          }
          style={
            toque
              ? { paddingInline: `calc(50% - ${(ALTURA_TOQUE * livros[0].proporcao) / 2}px)` }
              : { gap: ESPACO, height: base * AUMENTO + 8 }
          }
        >
          {livros.map((livro, i) => (
            <LivroNaEstante
              key={livro.id}
              livro={livro}
              indice={i}
              geometria={geometria}
              foco={foco}
              intensidade={intensidade}
              focoToque={focoToque}
              base={base}
              toque={toque}
              lupaAtiva={lupaAtiva}
              oculto={abertoId === livro.id}
              onAbrir={onAbrir}
              onDestaque={setDestaque}
              onFoco={() => lupaAtiva && mirar(geometria.centros[i])}
              onSaida={() => intensidadeAlvo.set(0)}
            />
          ))}
        </div>
        {/* A base da fileira: uma faixa neutra no lugar da antiga prateleira de madeira. */}
        <div aria-hidden className="-mx-3 h-1 rounded-pilula bg-borda" />
      </div>
      <Etiqueta livro={destaque} toque={toque} />
    </section>
  );
}

type ItemProps = {
  livro: Livro;
  indice: number;
  geometria: Geometria;
  foco: MotionValue<number>;
  intensidade: MotionValue<number>;
  focoToque: MotionValue<number>;
  base: number;
  toque: boolean;
  lupaAtiva: boolean;
  oculto: boolean;
  onAbrir: Props["onAbrir"];
  onDestaque: (livro: Livro) => void;
  onFoco: () => void;
  onSaida: () => void;
};

function LivroNaEstante({
  livro,
  indice,
  geometria,
  foco,
  intensidade,
  focoToque,
  base,
  toque,
  lupaAtiva,
  oculto,
  onAbrir,
  onDestaque,
  onFoco,
  onSaida,
}: ItemProps) {
  const ref = useRef<HTMLButtonElement>(null);

  // Computador: escala e deslocamento saem direto das duas molas, sem medir nada por quadro.
  const escalaLupa = useTransform([foco, intensidade], ([x, k]: number[]) =>
    indice < geometria.larguras.length ? lupa(x, k, geometria, indice).escala : 1,
  );
  const xLupa = useTransform([foco, intensidade], ([x, k]: number[]) =>
    indice < geometria.larguras.length ? lupa(x, k, geometria, indice).x : 0,
  );

  // Celular: escala pela distância ao centro da fileira, para não brigar com a rolagem.
  const distancia = useTransform(focoToque, (x) => {
    const r = ref.current?.getBoundingClientRect();
    return r ? x - (r.left + r.width / 2) : Infinity;
  });
  const escalaToqueAlvo = useTransform(distancia, [-180, 0, 180], [0.86, 1.12, 0.86]);
  const escalaToque = useSpring(escalaToqueAlvo, MOLA);

  const alturaRepouso = (toque ? ALTURA_TOQUE : base) * livro.altura;
  const estilo = {
    height: alturaRepouso,
    width: alturaRepouso * livro.proporcao,
    ...(toque ? { scale: escalaToque } : lupaAtiva ? { scale: escalaLupa, x: xLupa } : {}),
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      data-livro={livro.id}
      aria-label={`${livro.titulo}, ${livro.autor}, ${formatarPreco(livro.preco)}${livro.novidade ? ", chegou agora" : ""}`}
      onClick={() => ref.current && onAbrir(livro, ref.current)}
      onMouseEnter={() => onDestaque(livro)}
      onFocus={() => {
        onDestaque(livro);
        onFoco();
      }}
      onBlur={onSaida}
      style={{ ...estilo, transformOrigin: "50% 100%" }}
      className={`relative shrink-0 cursor-pointer rounded-p will-change-transform ${toque ? "snap-center" : ""}`}
    >
      {oculto ? (
        <span aria-hidden className="block h-full w-full rounded-p border border-dashed border-borda-campo bg-superficie-2" />
      ) : (
        <Capa livro={livro} raio={6} className="h-full w-full" />
      )}
      {/* Recém-chegado: um ponto cobre acima da capa (só gráfico; o texto vem na etiqueta). */}
      {livro.novidade && !oculto && (
        <span aria-hidden className="absolute -top-3 left-1/2 size-1.5 -translate-x-1/2 rounded-pilula bg-cobre" />
      )}
    </motion.button>
  );
}

function Etiqueta({ livro, toque }: { livro: Livro | null; toque: boolean }) {
  // Sem AnimatePresence "wait": cada troca só remonta com um fade curto, então passar
  // o mouse rápido por vários livros nunca acumula animações na fila.
  return (
    <div aria-live="polite" className="mx-auto mt-8 flex min-h-32 max-w-md flex-col items-center text-center">
      {livro ? (
        <motion.div
          key={livro.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
          className="flex flex-col items-center"
        >
          <p className="titulo text-[22px] leading-[30px] md:text-2xl md:leading-8">{livro.titulo}</p>
          <p className="mt-1 text-sm text-texto-2">
            {livro.autor}, {livro.ano}
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            {livro.novidade && <SeloNovidade />}
            <SeloEstado estado={livro.estado} />
            <p className="text-lg font-semibold tabular-nums">{formatarPreco(livro.preco)}</p>
          </div>
        </motion.div>
      ) : (
        <motion.p
          key="dica"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.18 }}
          className="pt-3 text-texto-3"
        >
          {toque
            ? "Deslize pela estante e toque num livro para abrir."
            : "Passe o mouse pelos livros e clique num deles para abrir."}
        </motion.p>
      )}
    </div>
  );
}
