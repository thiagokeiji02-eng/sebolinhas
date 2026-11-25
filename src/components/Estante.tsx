"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { formatarPreco, type Livro } from "@/data/livros";
import { Capa } from "./Capa";

/** Quanto o livro sob o mouse cresce em relação ao tamanho de repouso. */
const AUMENTO = 1.85;
/** Distância (px) em que os vizinhos ainda sentem o efeito de lupa. */
const ALCANCE = 240;
/** Altura de repouso no computador; encolhe se a tela for estreita. */
const ALTURA_BASE_MAX = 138;
/** Altura fixa no celular, onde o efeito vem da rolagem e não do mouse. */
const ALTURA_TOQUE = 170;
const ESPACO = 12;
const MOLA = { mass: 0.12, stiffness: 190, damping: 17 };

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

type Props = {
  livros: Livro[];
  abertoId: string | null;
  onAbrir: (livro: Livro, origem: HTMLButtonElement) => void;
};

export function Estante({ livros, abertoId, onAbrir }: Props) {
  const toque = useToque();
  const reduzir = useReducedMotion() ?? false;
  const focoX = useMotionValue(Infinity);
  const [destaque, setDestaque] = useState<Livro | null>(null);
  const [base, setBase] = useState(ALTURA_BASE_MAX);
  const area = useRef<HTMLDivElement>(null);
  const fileira = useRef<HTMLDivElement>(null);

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

  // No celular: o "foco" é o centro da fileira, e o livro mais próximo dele cresce.
  useEffect(() => {
    const el = fileira.current;
    if (!toque || !el) {
      focoX.set(Infinity);
      return;
    }
    const atualizar = () => {
      const r = el.getBoundingClientRect();
      const centro = r.left + r.width / 2;
      focoX.set(centro);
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
  }, [toque, livros, focoX]);

  const lupaAtiva = !toque && !reduzir;

  return (
    <section aria-label="Estante" ref={area} className="w-full">
      <div className={toque ? "relative -mx-6" : "relative mx-auto w-fit"}>
        <div
          ref={fileira}
          onMouseMove={(e) => lupaAtiva && focoX.set(e.clientX)}
          onMouseLeave={() => {
            focoX.set(Infinity);
            if (!toque) setDestaque(null);
          }}
          className={
            toque
              ? "sem-barra flex snap-x snap-mandatory items-end gap-6 overflow-x-auto pt-20"
              : "flex items-end px-6"
          }
          style={
            toque
              ? { paddingInline: `calc(50% - ${(ALTURA_TOQUE * livros[0].proporcao) / 2}px)` }
              : { gap: ESPACO, height: base * AUMENTO + 8 }
          }
        >
          {livros.map((livro) => (
            <LivroNaEstante
              key={livro.id}
              livro={livro}
              focoX={focoX}
              base={base}
              toque={toque}
              lupaAtiva={lupaAtiva}
              oculto={abertoId === livro.id}
              onAbrir={onAbrir}
              onDestaque={setDestaque}
            />
          ))}
        </div>
        <Prateleira />
      </div>
      <Etiqueta livro={destaque} toque={toque} />
    </section>
  );
}

type ItemProps = {
  livro: Livro;
  focoX: MotionValue<number>;
  base: number;
  toque: boolean;
  lupaAtiva: boolean;
  oculto: boolean;
  onAbrir: Props["onAbrir"];
  onDestaque: (livro: Livro) => void;
};

function LivroNaEstante({ livro, focoX, base, toque, lupaAtiva, oculto, onAbrir, onDestaque }: ItemProps) {
  const ref = useRef<HTMLButtonElement>(null);

  const distancia = useTransform(focoX, (x) => {
    const r = ref.current?.getBoundingClientRect();
    return r ? x - (r.left + r.width / 2) : Infinity;
  });

  // Computador: a altura (e a largura junto) cresce como no Dock do Mac.
  const alturaAlvo = useTransform(distancia, [-ALCANCE, 0, ALCANCE], [base, base * AUMENTO, base]);
  const alturaMola = useSpring(alturaAlvo, MOLA);
  const altura = useTransform(alturaMola, (a) => a * livro.altura);
  const largura = useTransform(altura, (a) => a * livro.proporcao);

  // Celular: escala sem mudar o layout, para não brigar com a rolagem.
  const escalaAlvo = useTransform(distancia, [-180, 0, 180], [0.86, 1.12, 0.86]);
  const escala = useSpring(escalaAlvo, MOLA);

  const estilo = toque
    ? {
        height: ALTURA_TOQUE * livro.altura,
        width: ALTURA_TOQUE * livro.altura * livro.proporcao,
        scale: escala,
      }
    : lupaAtiva
      ? { height: altura, width: largura }
      : { height: base * livro.altura, width: base * livro.altura * livro.proporcao };

  return (
    <motion.button
      ref={ref}
      type="button"
      data-livro={livro.id}
      aria-label={`${livro.titulo}, ${livro.autor}, ${formatarPreco(livro.preco)}`}
      onClick={() => ref.current && onAbrir(livro, ref.current)}
      onMouseEnter={() => onDestaque(livro)}
      onFocus={() => {
        onDestaque(livro);
        const r = ref.current?.getBoundingClientRect();
        if (lupaAtiva && r) focoX.set(r.left + r.width / 2);
      }}
      style={{ ...estilo, transformOrigin: "50% 100%" }}
      className={`relative shrink-0 cursor-pointer rounded-r-[4px] ${toque ? "snap-center" : ""}`}
    >
      {oculto ? (
        <span aria-hidden className="block h-full w-full rounded-r-[4px] bg-black/25" />
      ) : (
        <Capa
          livro={livro}
          className="h-full w-full shadow-[0_14px_22px_-10px_rgb(0_0_0/0.75),0_2px_4px_rgb(0_0_0/0.35)]"
        />
      )}
    </motion.button>
  );
}

function Prateleira() {
  return (
    <div aria-hidden className="relative -mx-3 h-4">
      <div className="absolute inset-0 rounded-[2px] bg-madeira shadow-[0_18px_30px_-8px_rgb(0_0_0/0.7)]" />
      <div className="absolute inset-x-0 top-0 h-[3px] rounded-t-[2px] bg-[#7a5236]" />
      <div className="absolute inset-x-0 bottom-0 h-1 bg-black/25" />
    </div>
  );
}

function Etiqueta({ livro, toque }: { livro: Livro | null; toque: boolean }) {
  return (
    <div aria-live="polite" className="mx-auto mt-10 flex h-28 max-w-md flex-col items-center text-center">
      <AnimatePresence mode="wait" initial={false}>
        {livro ? (
          <motion.div
            key={livro.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.14 }}
          >
            <p className="font-serif text-2xl leading-tight">{livro.titulo}</p>
            <p className="mt-1 text-papel/60">
              {livro.autor}, {livro.ano}
            </p>
            <p className="mt-2 -rotate-2 font-lapis text-2xl font-light text-papel/85">
              {formatarPreco(livro.preco)}
            </p>
          </motion.div>
        ) : (
          <motion.p
            key="dica"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="pt-3 text-papel/55"
          >
            {toque
              ? "Deslize pela estante e toque num livro para abrir."
              : "Passe o mouse pelos livros e clique num deles para abrir."}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
