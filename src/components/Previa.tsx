"use client";

import Image from "next/image";
import HTMLFlipBook from "react-pageflip";
import { forwardRef, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Livro } from "@/data/livros";
import { BotaoSacola } from "./BotaoSacola";
import { IconeSeta } from "./Icones";
import { EASE_MARCA } from "./movimento";

// Índices das folhas: 0 capa, 1 a 4 páginas, 5 contracapa.
const ULTIMA = 5;

type FlipApi = { pageFlip: () => { flipNext: () => void; flipPrev: () => void } | undefined };

const Folha = forwardRef<HTMLDivElement, { children: ReactNode; dura?: boolean }>(function Folha(
  { children, dura },
  ref,
) {
  return (
    <div ref={ref} data-density={dura ? "hard" : "soft"} className="overflow-hidden">
      {/* min-h-px: antes de o livro medir as folhas elas têm altura 0, e a capa que já
          veio do cache "carregava" com altura 0 (aviso do next/image no console). */}
      <div className="relative h-full min-h-px w-full">{children}</div>
    </div>
  );
});

function rotulo(pagina: number, retrato: boolean) {
  if (pagina <= 0) return "Capa";
  if (pagina >= ULTIMA) return "Fim da prévia";
  if (retrato) return `Página ${pagina} de 4`;
  const esquerda = pagina % 2 === 1 ? pagina : pagina - 1;
  return `Páginas ${esquerda} e ${esquerda + 1} de 4`;
}

type Props = {
  livro: Livro;
  naSacola: boolean;
  onAdicionar: () => void;
  onRemover?: () => void;
  onVerSacola?: () => void;
  onVoltar: () => void;
};

export default function Previa({ livro, naSacola, onAdicionar, onRemover, onVerSacola, onVoltar }: Props) {
  const reduzir = useReducedMotion() ?? false;
  const livroRef = useRef<FlipApi>(null);
  const aberturaTimer = useRef<number | undefined>(undefined);
  const [pagina, setPagina] = useState(0);
  const [retrato, setRetrato] = useState(false);

  const proxima = () => livroRef.current?.pageFlip()?.flipNext();
  const anterior = () => livroRef.current?.pageFlip()?.flipPrev();
  const noInicio = pagina <= 0;
  const noFim = pagina >= ULTIMA;

  useEffect(() => () => window.clearTimeout(aberturaTimer.current), []);

  // Abriu a prévia ("Folhear o livro"): o foco vai para o título desta vista.
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const teclas = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") proxima();
      if (e.key === "ArrowLeft") anterior();
    };
    window.addEventListener("keydown", teclas);
    return () => window.removeEventListener("keydown", teclas);
  }, []);

  // Enquanto o exemplar não tem fotos, um aviso junto da contagem acompanha a folha aberta.
  const temFoto = noInicio ? livro.capaReal : livro.paginasReais;

  // Com a capa fechada (ou só a contracapa), o livro ocupa metade do espaço;
  // desliza para ficar centralizado.
  const deslocamento = retrato ? "0%" : pagina === 0 ? "-25%" : pagina >= ULTIMA ? "25%" : "0%";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15, ease: EASE_MARCA } }}
      transition={{ duration: 0.3, ease: EASE_MARCA }}
      // Limita pela altura também, para os controles caberem na tela.
      className="flex w-full max-w-[min(820px,calc((100svh-260px)*1.38))] flex-col items-center"
    >
      <h2 ref={titulo} id="titulo-livro-previa" data-vista="previa" tabIndex={-1} className="sr-only">
        Prévia de {livro.titulo}
      </h2>

      <motion.div
        animate={{ x: deslocamento }}
        // Desliza junto com a virada da capa: mesma duração, curva de saída suave.
        transition={{ duration: reduzir ? 0.2 : 0.7, ease: EASE_MARCA }}
        className="w-full will-change-transform"
      >
        <HTMLFlipBook
          ref={livroRef}
          className=""
          style={{}}
          startPage={0}
          size="stretch"
          width={340}
          height={493}
          minWidth={200}
          maxWidth={400}
          minHeight={290}
          maxHeight={580}
          drawShadow
          flippingTime={reduzir ? 200 : 700}
          usePortrait
          startZIndex={0}
          autoSize
          maxShadowOpacity={0.25}
          showCover
          mobileScrollSupport
          clickEventForward
          useMouseEvents
          swipeDistance={30}
          showPageCorners
          disableFlipByClick={false}
          onFlip={(e) => setPagina(e.data)}
          onChangeOrientation={(e) => setRetrato(e.data === "portrait")}
          onInit={(e) => {
            setRetrato(e.data?.mode === "portrait");
            // Abre a capa sozinho, como quem pega o livro na mão.
            window.clearTimeout(aberturaTimer.current);
            aberturaTimer.current = window.setTimeout(proxima, reduzir ? 0 : 450);
          }}
        >
          <Folha dura>
            <div className="absolute inset-0 bg-superficie-2">
              <Image
                src={livro.capa}
                alt={`${livro.capaReal ? "Capa" : "Capa ilustrativa"} de ${livro.titulo}`}
                fill
                sizes="420px"
                unoptimized={livro.capa.startsWith("/api/capa")}
                className="object-cover"
              />
            </div>
          </Folha>

          {livro.paginas.map((src, i) => (
            <Folha key={i}>
              <div className="absolute inset-0 bg-superficie">
                <Image
                  src={src}
                  alt={`${livro.paginasReais ? "Página" : "Página de exemplo"} ${i + 1}`}
                  fill
                  sizes="420px"
                  className="object-cover"
                />
                {/* Fitinha marcadora em cobre na última página da prévia: é aqui que ela para. */}
                {i === livro.paginas.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute top-0 right-6 h-14 w-3 bg-cobre"
                    style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)" }}
                  />
                )}
              </div>
            </Folha>
          ))}

          <Folha dura>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-tinta p-8 text-center">
              <p className="text-xl font-medium text-gelo">A prévia termina aqui.</p>
              <p className="max-w-[16rem] text-gelo">
                {livro.reservado ? "Este exemplar está reservado." : "O livro inteiro vai com você para casa."}
              </p>
            </div>
          </Folha>
        </HTMLFlipBook>
      </motion.div>

      <div className="mt-6 flex w-full flex-wrap items-center justify-center gap-x-6 gap-y-4">
        {/* No celular as setas ficam só com o ícone (o nome continua para o leitor de tela),
            para a linha caber em 375 px sem rolar para o lado. aria-disabled em vez de
            disabled: o botão continua no Tab e o leitor diz que está indisponível. */}
        <div className="flex w-full max-w-[26rem] items-center justify-between gap-1 sm:w-auto sm:max-w-none sm:justify-center">
          <button
            type="button"
            onClick={() => !noInicio && anterior()}
            aria-disabled={noInicio || undefined}
            className="pressionavel inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-m px-2.5 font-medium text-texto hover:bg-superficie-2 aria-disabled:cursor-default aria-disabled:text-texto-3 aria-disabled:hover:bg-transparent sm:px-3"
          >
            <IconeSeta direcao="esquerda" />
            <span className="sr-only sm:not-sr-only">Anterior</span>
          </button>
          <div className="min-w-0 flex-1 text-center sm:min-w-[11rem] sm:flex-none">
            <p className="text-sm font-medium text-texto-2 tabular-nums" aria-live="polite">
              {rotulo(pagina, retrato)}
            </p>
            {!temFoto && (
              <p className="text-[13px] leading-[18px] text-texto-3">
                {noInicio ? "Capa ilustrativa" : "Páginas de exemplo"}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => !noFim && proxima()}
            aria-disabled={noFim || undefined}
            className="pressionavel inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-m px-2.5 font-medium text-texto hover:bg-superficie-2 aria-disabled:cursor-default aria-disabled:text-texto-3 aria-disabled:hover:bg-transparent sm:px-3"
          >
            <span className="sr-only sm:not-sr-only">Próxima</span>
            <IconeSeta />
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onVoltar}
            className="pressionavel inline-flex h-12 items-center rounded-m border-[1.5px] border-verde-acao bg-superficie px-5 font-semibold text-verde-acao hover:bg-verde-suave"
          >
            Ver detalhes
          </button>
          <BotaoSacola
            naSacola={naSacola}
            reservado={livro.reservado}
            compacto
            onAdicionar={onAdicionar}
            onRemover={onRemover}
            onVerSacola={onVerSacola}
          />
        </div>
      </div>
    </motion.div>
  );
}
