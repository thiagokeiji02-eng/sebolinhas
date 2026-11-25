"use client";

import Image from "next/image";
import HTMLFlipBook from "react-pageflip";
import { forwardRef, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { formatarPreco, type Livro } from "@/data/livros";
import { BotaoSacola } from "./BotaoSacola";

// Índices das folhas: 0 capa, 1 a 4 páginas, 5 contracapa.
const ULTIMA = 5;

type FlipApi = { pageFlip: () => { flipNext: () => void; flipPrev: () => void } | undefined };

const Folha = forwardRef<HTMLDivElement, { children: ReactNode; dura?: boolean }>(function Folha(
  { children, dura },
  ref,
) {
  return (
    <div ref={ref} data-density={dura ? "hard" : "soft"} className="overflow-hidden">
      <div className="relative h-full w-full">{children}</div>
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
  onVoltar: () => void;
};

export default function Previa({ livro, naSacola, onAdicionar, onVoltar }: Props) {
  const reduzir = useReducedMotion() ?? false;
  const livroRef = useRef<FlipApi>(null);
  const [pagina, setPagina] = useState(0);
  const [retrato, setRetrato] = useState(false);

  const proxima = () => livroRef.current?.pageFlip()?.flipNext();
  const anterior = () => livroRef.current?.pageFlip()?.flipPrev();

  useEffect(() => {
    const teclas = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") proxima();
      if (e.key === "ArrowLeft") anterior();
    };
    window.addEventListener("keydown", teclas);
    return () => window.removeEventListener("keydown", teclas);
  }, []);

  // Com a capa fechada (ou só a contracapa), o livro ocupa metade do espaço;
  // desliza para ficar centralizado.
  const deslocamento = retrato ? "0%" : pagina === 0 ? "-25%" : pagina >= ULTIMA ? "25%" : "0%";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
      // Limita pela altura também, para os controles caberem na tela.
      className="flex w-full max-w-[min(820px,calc((100svh-200px)*1.38))] flex-col items-center"
    >
      <h2 id="titulo-livro" className="sr-only">
        Prévia de {livro.titulo}
      </h2>

      <motion.div
        animate={{ x: deslocamento }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
        className="w-full drop-shadow-[0_30px_40px_rgb(0_0_0/0.55)]"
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
          flippingTime={reduzir ? 300 : 900}
          usePortrait
          startZIndex={0}
          autoSize
          maxShadowOpacity={0.45}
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
            window.setTimeout(proxima, reduzir ? 0 : 450);
          }}
        >
          <Folha dura>
            <div className="capa-volume absolute inset-0">
              <Image src={livro.capa} alt={`Capa de ${livro.titulo}`} fill sizes="420px" className="object-cover" />
            </div>
          </Folha>

          {livro.paginas.map((src, i) => (
            <Folha key={i}>
              <div className="absolute inset-0 bg-papel">
                <Image src={src} alt={`Página ${i + 1}`} fill sizes="420px" className="object-cover" />
                {/* Vinco do miolo: escurece a borda que encosta na lombada. */}
                <div
                  aria-hidden
                  className={`absolute inset-y-0 w-10 ${
                    i % 2 === 0
                      ? "right-0 bg-gradient-to-l from-black/20 to-transparent"
                      : "left-0 bg-gradient-to-r from-black/20 to-transparent"
                  }`}
                />
                {i === 0 && (
                  <p className="absolute top-4 right-6 -rotate-6 font-lapis text-2xl font-light text-grafite/80">
                    {formatarPreco(livro.preco)}
                  </p>
                )}
              </div>
            </Folha>
          ))}

          <Folha dura>
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-pano p-8 text-center">
              <p className="font-serif text-2xl text-papel">A prévia termina aqui.</p>
              <p className="max-w-[16rem] text-papel/65">O resto do livro vai com você para casa.</p>
            </div>
          </Folha>
        </HTMLFlipBook>
      </motion.div>

      <div className="mt-8 flex w-full flex-wrap items-center justify-center gap-x-6 gap-y-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={anterior}
            disabled={pagina <= 0}
            className="rounded-full px-4 py-2 text-papel/80 transition hover:bg-papel/10 disabled:opacity-30"
          >
            Anterior
          </button>
          <p className="min-w-[11rem] text-center font-serif text-lg tabular-nums" aria-live="polite">
            {rotulo(pagina, retrato)}
          </p>
          <button
            type="button"
            onClick={proxima}
            disabled={pagina >= ULTIMA}
            className="rounded-full px-4 py-2 text-papel/80 transition hover:bg-papel/10 disabled:opacity-30"
          >
            Próxima
          </button>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onVoltar}
            className="rounded-full border border-papel/25 px-5 py-2.5 transition hover:border-papel/60"
          >
            Ver detalhes
          </button>
          <BotaoSacola naSacola={naSacola} onAdicionar={onAdicionar} />
        </div>
      </div>
    </motion.div>
  );
}
