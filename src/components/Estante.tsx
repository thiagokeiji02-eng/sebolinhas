"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { formatarPrecoLivro, type Livro } from "@/data/livros";
import { Capa } from "./Capa";
import { SeloEstado, SeloNovidade, SeloReservado } from "./SeloEstado";
import { IconeSeta } from "./Icones";
import { EASE_MARCA } from "./movimento";

const LinkMovel = motion.create(Link);

/** O cartão "Ver todos os livros" no fim da prateleira, com o tamanho de um livro. */
const FIM = { id: "fim", proporcao: 472 / 684, altura: 1 };

/** O que está em destaque na etiqueta: um livro, o cartão do fim ou nada. */
type Destaque = Livro | "fim" | null;

/** Quanto o livro sob o mouse cresce em relação ao tamanho de repouso. */
const AUMENTO = 1.85;
/** Distância (px) em que os vizinhos ainda sentem o efeito de lupa. */
const ALCANCE = 260;
/** Altura de repouso no computador; encolhe se a tela for estreita. */
const ALTURA_BASE_MAX = 138;
/** Altura fixa no celular, onde o efeito vem da rolagem e não do mouse. */
const ALTURA_TOQUE = 170;
const ESPACO = 12;
/** Espaçamento entre os livros na fileira do celular (gap-6). */
const ESPACO_TOQUE = 24;
/** Padding lateral da fileira no computador (px-6). */
const MARGEM = 24;
/**
 * Mola sem quique (amortecimento acima do crítico): segue o mouse com suavidade,
 * é interrompível a qualquer momento e nunca passa do ponto.
 */
const MOLA = { stiffness: 320, damping: 42, mass: 1 };

/** true em telas de toque ou estreitas (< 768 px), onde a estante vira carrossel horizontal. */
function useToque() {
  const [toque, setToque] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)");
    const atualizar = () => setToque(!mq.matches);
    atualizar();
    mq.addEventListener("change", atualizar);
    return () => mq.removeEventListener("change", atualizar);
  }, []);
  return toque;
}

/**
 * "Reduzir movimento" do sistema. Como o useToque, começa falso no servidor e na primeira
 * renderização do navegador e só depois assume a preferência: assim o HTML do servidor
 * e o do navegador batem (sem aviso de hidratação).
 */
function useReduzirMovimento() {
  const [reduzir, setReduzir] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const atualizar = () => setReduzir(mq.matches);
    atualizar();
    mq.addEventListener("change", atualizar);
    return () => mq.removeEventListener("change", atualizar);
  }, []);
  return reduzir;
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
  /** Último "livro" da prateleira: um cartão que leva ao acervo completo. */
  fim?: { href: string; total: number };
};

export function Estante({ livros, abertoId, onAbrir, fim }: Props) {
  const toque = useToque();
  const reduzir = useReduzirMovimento();
  const [destaque, setDestaque] = useState<Destaque>(null);
  // Livros + cartão do fim, para a lupa tratar o cartão como mais um volume.
  const itens = useMemo(() => (fim ? [...livros, FIM] : livros), [livros, fim]);
  const [base, setBase] = useState(ALTURA_BASE_MAX);
  const [larguraFileira, setLarguraFileira] = useState(0);
  const area = useRef<HTMLDivElement>(null);
  const fileira = useRef<HTMLDivElement>(null);

  // Computador: posição do mouse (relativa à fileira) e intensidade da lupa (0 a 1), ambas com mola.
  const focoAlvo = useMotionValue(0);
  const foco = useSpring(focoAlvo, MOLA);
  const intensidadeAlvo = useMotionValue(0);
  const intensidade = useSpring(intensidadeAlvo, MOLA);

  // Celular: scrollLeft e largura visível da fileira em MotionValues (zero getBoundingClientRect por quadro).
  const rolagem = useMotionValue(0);
  const larguraVisivel = useMotionValue(0);

  // No computador: ajusta o tamanho de repouso para a estante caber na tela,
  // deixando folga para o livro aumentado.
  useEffect(() => {
    if (toque || !area.current) return;
    const el = area.current;
    const medir = () => {
      const largura = el.clientWidth;
      const proporcaoMedia = itens.reduce((s, l) => s + l.proporcao * l.altura, 0);
      if (proporcaoMedia <= 0) return;
      const folgaLupa = ALTURA_BASE_MAX * (AUMENTO - 1) * 1.4;
      const cabe = (largura - folgaLupa - ESPACO * (itens.length - 1) - 48) / proporcaoMedia;
      setBase(Math.max(56, Math.min(ALTURA_BASE_MAX, cabe)));
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [toque, itens]);

  // No celular: mede a largura visível da fileira só quando o container muda de tamanho.
  useEffect(() => {
    const el = fileira.current;
    if (!toque || !el) {
      larguraVisivel.set(0);
      return;
    }
    const medir = () => {
      const w = el.clientWidth;
      setLarguraFileira(w);
      larguraVisivel.set(w);
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [toque, larguraVisivel]);

  // Centros de repouso de cada livro, calculados (não medidos): o layout nunca muda com a lupa.
  const geometria = useMemo<Geometria>(() => {
    const alturaBase = toque ? ALTURA_TOQUE : base;
    const espaco = toque ? ESPACO_TOQUE : ESPACO;
    const primeiraProporcao = livros[0]?.proporcao ?? 0.69;
    const larguras = itens.map((l) => alturaBase * l.altura * l.proporcao);
    const centros: number[] = [];
    let x = toque ? Math.max(0, larguraFileira / 2 - (ALTURA_TOQUE * primeiraProporcao) / 2) : MARGEM;
    for (const w of larguras) {
      centros.push(x + w / 2);
      x += w + espaco;
    }
    return { larguras, centros };
  }, [itens, base, toque, larguraFileira, livros]);

  // No celular: atualiza scrollLeft passivamente e destaca o livro mais próximo do centro.
  useEffect(() => {
    const el = fileira.current;
    if (!toque || !el) return;
    const atualizar = () => {
      const sl = el.scrollLeft;
      rolagem.set(sl);
      const centro = sl + el.clientWidth / 2;
      let maisPerto = -1;
      let menor = Infinity;
      for (let i = 0; i < geometria.centros.length; i++) {
        const d = Math.abs(geometria.centros[i] - centro);
        if (d < menor) {
          menor = d;
          maisPerto = i;
        }
      }
      if (maisPerto < 0) setDestaque(null);
      else if (fim && maisPerto === livros.length) setDestaque("fim");
      else setDestaque(livros[maisPerto] ?? null);
    };
    atualizar();
    el.addEventListener("scroll", atualizar, { passive: true });
    return () => el.removeEventListener("scroll", atualizar);
  }, [toque, livros, fim, geometria, rolagem]);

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
              ? { paddingInline: `calc(50% - ${(ALTURA_TOQUE * (livros[0]?.proporcao ?? 0.69)) / 2}px)` }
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
              rolagem={rolagem}
              larguraVisivel={larguraVisivel}
              base={base}
              toque={toque}
              reduzir={reduzir}
              lupaAtiva={lupaAtiva}
              oculto={abertoId === livro.id}
              onAbrir={onAbrir}
              onDestaque={setDestaque}
              onFoco={() => lupaAtiva && mirar(geometria.centros[i])}
              onSaida={() => intensidadeAlvo.set(0)}
            />
          ))}
          {fim && (
            <CartaoFim
              href={fim.href}
              total={fim.total}
              indice={livros.length}
              geometria={geometria}
              foco={foco}
              intensidade={intensidade}
              rolagem={rolagem}
              larguraVisivel={larguraVisivel}
              base={base}
              toque={toque}
              reduzir={reduzir}
              lupaAtiva={lupaAtiva}
              onDestaque={() => setDestaque("fim")}
              onFoco={() => lupaAtiva && mirar(geometria.centros[livros.length])}
              onSaida={() => intensidadeAlvo.set(0)}
            />
          )}
        </div>
        {/* A base da fileira: uma faixa neutra no lugar da antiga prateleira de madeira. */}
        <div aria-hidden className="-mx-3 h-1 rounded-pilula bg-borda" />
      </div>
      <Etiqueta destaque={destaque} total={fim?.total ?? 0} />
    </section>
  );
}

type Transformacao = {
  indice: number;
  geometria: Geometria;
  foco: MotionValue<number>;
  intensidade: MotionValue<number>;
  rolagem: MotionValue<number>;
  larguraVisivel: MotionValue<number>;
  base: number;
  toque: boolean;
  reduzir: boolean;
  lupaAtiva: boolean;
};

/**
 * Tamanho e movimento de um volume da prateleira (livro ou cartão do fim).
 * Computador: escala e deslocamento saem direto das duas molas, sem medir nada por quadro.
 * Celular: escala pela distância calculada entre scrollLeft + largura/2 e geometria.centros[indice].
 */
function useVolume(
  { indice, geometria, foco, intensidade, rolagem, larguraVisivel, base, toque, reduzir, lupaAtiva }: Transformacao,
  forma: { proporcao: number; altura: number },
) {
  const escalaLupa = useTransform([foco, intensidade], ([x, k]: number[]) =>
    indice < geometria.larguras.length ? lupa(x, k, geometria, indice).escala : 1,
  );
  const xLupa = useTransform([foco, intensidade], ([x, k]: number[]) =>
    indice < geometria.larguras.length ? lupa(x, k, geometria, indice).x : 0,
  );

  const centroItem = useMotionValue(geometria.centros[indice] ?? 0);
  useEffect(() => {
    centroItem.set(geometria.centros[indice] ?? 0);
  }, [centroItem, geometria, indice]);

  const distancia = useTransform([rolagem, larguraVisivel, centroItem], ([sl, w, c]: number[]) => {
    if (w <= 0) return indice === 0 ? 0 : 180;
    return sl + w / 2 - c;
  });
  const escalaToqueAlvo = useTransform(distancia, [-180, 0, 180], [0.86, 1.12, 0.86]);
  const escalaToque = useSpring(escalaToqueAlvo, MOLA);

  const alturaRepouso = (toque ? ALTURA_TOQUE : base) * forma.altura;
  return {
    height: alturaRepouso,
    width: alturaRepouso * forma.proporcao,
    transformOrigin: "50% 100%",
    ...(reduzir ? {} : toque ? { scale: escalaToque } : lupaAtiva ? { scale: escalaLupa, x: xLupa } : {}),
  };
}

type ItemProps = Transformacao & {
  livro: Livro;
  oculto: boolean;
  onAbrir: Props["onAbrir"];
  onDestaque: (livro: Livro) => void;
  onFoco: () => void;
  onSaida: () => void;
};

function LivroNaEstante({ livro, oculto, onAbrir, onDestaque, onFoco, onSaida, ...volume }: ItemProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const estilo = useVolume(volume, livro);

  return (
    <motion.button
      ref={ref}
      type="button"
      data-livro={livro.id}
      aria-label={`${livro.titulo}, ${livro.autor}, ${formatarPrecoLivro(livro.preco)}${livro.novidade ? ", chegou agora" : ""}${livro.reservado ? ", reservado" : ""}`}
      onClick={() => ref.current && onAbrir(livro, ref.current)}
      onMouseEnter={() => onDestaque(livro)}
      onFocus={() => {
        onDestaque(livro);
        onFoco();
      }}
      onBlur={onSaida}
      style={estilo}
      className={`relative shrink-0 cursor-pointer rounded-p will-change-transform ${volume.toque ? "snap-center" : ""}`}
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

type CartaoFimProps = Transformacao & {
  href: string;
  total: number;
  onDestaque: () => void;
  onFoco: () => void;
  onSaida: () => void;
};

/** O último "livro" da prateleira: leva ao acervo completo. */
function CartaoFim({ href, total, onDestaque, onFoco, onSaida, ...volume }: CartaoFimProps) {
  const estilo = useVolume(volume, FIM);
  return (
    <LinkMovel
      href={href}
      data-livro={FIM.id}
      aria-label={`Ver todos os livros: ${total} no acervo completo`}
      onMouseEnter={onDestaque}
      onFocus={() => {
        onDestaque();
        onFoco();
      }}
      onBlur={onSaida}
      style={estilo}
      className={`relative flex shrink-0 flex-col items-center justify-center gap-1.5 rounded-p border border-borda bg-verde-suave p-2 text-center text-verde-acao will-change-transform transition-colors duration-150 hover:border-verde-acao ${volume.toque ? "snap-center" : ""}`}
    >
      <span className={`leading-tight font-semibold ${volume.toque ? "text-base" : "text-[13px]"}`}>Ver todos os livros</span>
      <IconeSeta width={volume.toque ? 20 : 16} height={volume.toque ? 20 : 16} />
    </LinkMovel>
  );
}

function Etiqueta({ destaque, total }: { destaque: Destaque; total: number }) {
  const livro = destaque === "fim" ? null : destaque;
  // Sem AnimatePresence "wait": cada troca só remonta com um fade curto, então passar
  // o mouse rápido por vários livros nunca acumula animações na fila.
  return (
    <div aria-live="polite" className="mx-auto mt-8 flex min-h-32 max-w-md flex-col items-center text-center">
      {livro ? (
        <motion.div
          key={livro.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.18, ease: EASE_MARCA }}
          className="flex flex-col items-center"
        >
          <p className="text-[20px] leading-7 font-medium md:text-[22px] md:leading-7">{livro.titulo}</p>
          <p className="mt-1 text-sm text-texto-2">
            {livro.autor}
            {livro.ano && (
              <>
                , <span className="tabular-nums">{livro.ano}</span>
              </>
            )}
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            {/* Um dos dois, para tudo caber numa linha no celular: aqui a novidade já é o título da seção. */}
            {livro.reservado ? <SeloReservado /> : livro.novidade && <SeloNovidade />}
            <SeloEstado estado={livro.estado} />
            <p className="text-lg font-semibold tabular-nums">{formatarPrecoLivro(livro.preco)}</p>
          </div>
        </motion.div>
      ) : destaque === "fim" ? (
        <motion.div
          key="fim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.18, ease: EASE_MARCA }}
          className="flex flex-col items-center"
        >
          <p className="text-[20px] leading-7 font-medium md:text-[22px] md:leading-7">O acervo completo</p>
          <p className="mt-1 text-sm text-texto-2 tabular-nums">
            {total} livros, com filtros por gênero, idade do leitor, estado e preço.
          </p>
        </motion.div>
      ) : (
        <motion.p
          key="dica"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.18, ease: EASE_MARCA }}
          className="pt-3 text-texto-3"
        >
          {/* Decidido no CSS (globals.css): o texto certo já vem no HTML, sem trocar na
              hidratação, e a região aria-live não anuncia "passe o mouse" no celular. */}
          <span className="so-toque">Deslize pela estante e toque num livro para ver de perto.</span>
          <span className="so-mouse">Passe o mouse pelos livros e clique num deles para abrir.</span>
        </motion.p>
      )}
    </div>
  );
}
