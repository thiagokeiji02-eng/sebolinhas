"use client";

import Image from "next/image";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import type { FotoLivro } from "@/data/livros";
import { IconeFechar, IconeSeta } from "./Icones";
import { EASE_MARCA } from "./movimento";
import "./galeria.css";

/** Quanto a foto cresce. */
const AMPLIACAO = 2.2;
/** O que sobra para fora da moldura, em tamanhos da moldura: até onde a foto ampliada anda. */
const SOBRA = AMPLIACAO - 1;
/** Segurar o dedo por este tempo amplia. Menos que isto prende a rolagem de quem encosta e hesita, ou arrasta devagar. */
const ESPERA_MS = 350;
/** Quem só demorou no toque (soltou antes disto, sem arrastar) queria tocar: a foto continua ampliada. */
const TOQUE_DEMORADO_MS = 800;
/**
 * O navegador só avisa que o dedo andou depois de uns 15 px. Se o aviso chega logo após ampliar, o dedo já vinha
 * rolando devagar: ninguém reage à ampliação tão rápido.
 */
const JA_VINHA_ANDANDO_MS = 200;
/** Até aqui o dedo ainda está parado (px). */
const FOLGA_DEDO = 10;
/** Um dedo parado treme até aqui (px). */
const TREMOR_DEDO = 4;
/** Segurando, o ponto ampliado aparece esta distância acima do dedo (px). */
const ACIMA_DO_DEDO = 64;

const semMovimento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const entre = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/* ---------- A lupa: move a imagem direto no DOM, sem re-render ---------- */

/** Escala e deslocamento. O deslocamento é uma fração da moldura, então vale em qualquer tamanho de tela. */
type Vista = { escala: number; x: number; y: number };
const INTEIRA: Vista = { escala: 1, x: 0, y: 0 };

function criarLupa() {
  let imagem: HTMLElement | null = null;
  let atual = INTEIRA;
  let alvo = INTEIRA;
  let quadro = 0;
  let antes = 0;

  function desenhar() {
    if (!imagem) return;
    imagem.style.transform =
      atual === INTEIRA ? "" : `translate(${atual.x * 100}%, ${atual.y * 100}%) scale(${atual.escala})`;
  }

  // Aproximação exponencial: segue um alvo que muda o tempo todo (o ponteiro) sem recomeçar nem quicar.
  function passo(agora: number) {
    const k = 1 - Math.exp(-Math.min(antes ? agora - antes : 16, 50) / 80);
    antes = agora;
    atual = {
      escala: atual.escala + (alvo.escala - atual.escala) * k,
      x: atual.x + (alvo.x - atual.x) * k,
      y: atual.y + (alvo.y - atual.y) * k,
    };
    const falta = Math.max(
      Math.abs(alvo.escala - atual.escala),
      Math.abs(alvo.x - atual.x),
      Math.abs(alvo.y - atual.y),
    );
    if (falta < 0.0005) atual = alvo;
    desenhar();
    quadro = atual === alvo ? 0 : requestAnimationFrame(passo);
  }

  function ir(destino: Vista, direto: boolean) {
    alvo = destino;
    if (direto || semMovimento()) {
      cancelAnimationFrame(quadro);
      quadro = 0;
      atual = alvo;
      desenhar();
    } else if (!quadro) {
      antes = 0;
      quadro = requestAnimationFrame(passo);
    }
  }

  return {
    aberta: () => alvo !== INTEIRA,
    onde: () => ({ x: alvo.x, y: alvo.y }),
    /** `folga`: quanto a borda de baixo pode subir além da moldura. */
    abrir(nova: HTMLElement | null, x: number, y: number, { folga = 0, direto = false } = {}) {
      if (!nova) return;
      if (nova !== imagem) {
        ir(INTEIRA, true);
        imagem = nova;
      }
      ir({ escala: AMPLIACAO, x: entre(x, -SOBRA, 0), y: entre(y, -SOBRA - folga, 0) }, direto);
    },
    fechar(direto = false) {
      if (atual !== INTEIRA || alvo !== INTEIRA) ir(INTEIRA, direto);
    },
  };
}

/* ---------- Dica do primeiro uso ---------- */

const CHAVE_DICA = "sebolinhas:ampliar-foto:v1";
const ouvintesDica = new Set<() => void>();
let ampliouAgora = false;

function assinarDica(ouvir: () => void) {
  ouvintesDica.add(ouvir);
  return () => void ouvintesDica.delete(ouvir);
}

function jaAmpliou() {
  if (ampliouAgora) return true;
  try {
    return window.localStorage.getItem(CHAVE_DICA) !== null;
  } catch {
    return false;
  }
}

function guardarUso() {
  if (jaAmpliou()) return;
  ampliouAgora = true;
  try {
    window.localStorage.setItem(CHAVE_DICA, "1");
  } catch {
    // Sem armazenamento, a dica some só nesta visita.
  }
  ouvintesDica.forEach((ouvir) => ouvir());
}

/* ---------- Galeria ---------- */

type Props = { fotos: FotoLivro[]; titulo: string };

/**
 * As fotos do exemplar na página do livro: a principal e os detalhes das partes gastas, com ampliação.
 * Especificação: docs/proposta-fotos-e-ampliacao.md, seções 4 e 5.
 */
export function GaleriaFotos({ fotos, titulo }: Props) {
  if (fotos.length === 0) return null;
  // Outro livro no mesmo lugar da página: a galeria recomeça na foto principal dele.
  return <Galeria key={fotos[0].src} fotos={fotos} titulo={titulo} />;
}

/** O gesto em andamento com o dedo. Sem gesto (null), quem manda é o navegador. */
type Gesto = {
  tipo: "espera" | "segura" | "troca" | "percorre";
  moldura: DOMRect;
  /** Onde o dedo começou e onde está. */
  inicioX: number;
  inicioY: number;
  x: number;
  y: number;
  /** Velocidade (px/ms) e a hora da última medida. */
  vx: number;
  vy: number;
  hora: number;
  /** Quando o dedo encostou. */
  comeco: number;
  /** Quando a foto ampliou por segurar. */
  ampliou: number;
  relogio?: number;
  /** De onde a foto (ampliada) ou o trilho partiram. */
  partidaX: number;
  partidaY: number;
  andou: boolean;
};

function Galeria({ fotos, titulo }: Props) {
  /** Posição da foto escolhida em `fotos`; a posição na tela (`ativa`) desconta as que não carregaram. */
  const [escolhida, setEscolhida] = useState(0);
  const [quebradas, setQuebradas] = useState<string[]>([]);
  const [pedidas, setPedidas] = useState<string[]>([]);
  const [principal, setPrincipal] = useState<"grande" | "pequena" | "nenhuma">("grande");
  /** Ampliada por toque ou teclado: fica assim até a pessoa voltar. */
  const [fixa, setFixa] = useState(false);
  const [trocou, setTrocou] = useState(false);
  const escondeDica = useSyncExternalStore(assinarDica, jaAmpliou, () => true);

  const visiveis = fotos
    .map((foto, ordem) => ({ ...foto, ordem, legenda: foto.legenda || (ordem === 0 ? "" : "Detalhe do exemplar") }))
    .filter((foto) => foto.ordem === 0 || !quebradas.includes(foto.src));
  const total = visiveis.length;
  // Se a escolhida saiu da galeria, vale a seguinte (ou a última).
  const ativa = Math.min(visiveis.filter((foto) => foto.ordem < escolhida).length, total - 1);
  const podeAmpliar = ativa > 0 || principal === "grande";

  const raiz = useRef<HTMLDivElement>(null);
  const janela = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const botaoFoto = useRef<HTMLButtonElement>(null);
  const miniaturas = useRef<HTMLUListElement>(null);
  const gesto = useRef<Gesto | null>(null);
  const ultimoToque = useRef(-Infinity);
  const ultimaRolagem = useRef(-Infinity);
  const ponteiro = useRef("");
  const pelosBotoes = useRef(false);
  const comFoco = useRef(false);

  const [lupa] = useState(criarLupa);
  // Em fotos, não em pixels: 1,5 = no meio do caminho entre a segunda e a terceira.
  const posicao = useMotionValue(0);
  const deslocamento = useTransform(posicao, (p) => `${-p * 100}%`);
  const opacidade = useMotionValue(1);

  const imagemAtiva = () => janela.current?.querySelector<HTMLElement>("[data-ativa] .gal-imagem") ?? null;

  /* ----- Troca de foto ----- */

  function pararTroca() {
    posicao.stop();
    opacidade.stop();
    opacidade.jump(1);
  }

  function encaixar(destino: number) {
    pararTroca();
    if (semMovimento()) posicao.jump(destino);
    else if (Math.abs(posicao.get() - destino) < 1.5) {
      animate(posicao, destino, { duration: 0.32, ease: EASE_MARCA });
    } else {
      // Longe: some e volta, sem passar correndo pelas fotos do meio (que nem baixaram).
      animate(opacidade, 0, {
        duration: 0.12,
        ease: "linear",
        onComplete: () => {
          posicao.jump(destino);
          animate(opacidade, 1, { duration: 0.22, ease: EASE_MARCA });
        },
      });
    }
  }

  /** Começa a baixar estas fotos (posições na tela). */
  function pedir(...posicoes: number[]) {
    const novas = posicoes.flatMap((i) => visiveis[i]?.src ?? []).filter((src) => !pedidas.includes(src));
    if (novas.length > 0) setPedidas((antes) => [...antes, ...novas]);
  }

  function trocar(destino: number) {
    const i = entre(destino, 0, total - 1);
    if (i !== ativa) {
      voltarAoNormal();
      pedir(ativa, i);
      setEscolhida(visiveis[i].ordem);
      setTrocou(true);
    }
    encaixar(i);
  }

  /** Saiu uma foto que não carregou: o trilho se ajeita sem animar e o foco não se perde. */
  const realinhar = useEffectEvent(() => {
    pararTroca();
    posicao.jump(ativa);
    lupa.fechar(true);
    if (comFoco.current && !raiz.current?.contains(document.activeElement)) {
      botaoFoto.current?.focus({ preventScroll: true });
    }
  });
  useLayoutEffect(() => {
    if (quebradas.length > 0) realinhar();
  }, [quebradas]);

  /* ----- Ampliação ----- */

  function voltarAoNormal() {
    lupa.fechar();
    setFixa(false);
  }

  /** O ponto da tela continua no mesmo lugar enquanto a foto cresce em volta dele. */
  function ampliarNoPonto(moldura: DOMRect, x: number, y: number) {
    const px = entre((x - moldura.left) / moldura.width, 0, 1);
    const py = entre((y - moldura.top) / moldura.height, 0, 1);
    lupa.abrir(imagemAtiva(), -SOBRA * px, -SOBRA * py);
  }

  /** O ponto sob o dedo aparece acima dele. Perto do topo, onde não cabe, aparece o mais alto possível. */
  function ampliarAcimaDoDedo(g: Gesto) {
    const { left, top, width, height } = g.moldura;
    const px = entre((g.x - left) / width, 0, 1);
    const py = entre((g.y - top) / height, 0, 1);
    const subida = ACIMA_DO_DEDO / height;
    const onde = Math.max(py - subida, Math.min(py, 0.08));
    lupa.abrir(imagemAtiva(), -SOBRA * px, onde - AMPLIACAO * py, { folga: subida });
  }

  function aoMoverMouse(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || !podeAmpliar) return;
    ampliarNoPonto(e.currentTarget.getBoundingClientRect(), e.clientX, e.clientY);
  }

  function aoSairMouse(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && !fixa) lupa.fechar();
  }

  function aoClicar(e: MouseEvent<HTMLButtonElement>) {
    // detail 0: teclado ou leitor de tela. Com o mouse, quem amplia é o ponteiro: o clique não faz nada.
    const semPonteiro = e.detail === 0;
    if (!semPonteiro && ponteiro.current === "mouse") return;
    if (fixa) return voltarAoNormal();
    const moldura = e.currentTarget.getBoundingClientRect();
    if (semPonteiro) lupa.abrir(imagemAtiva(), -SOBRA / 2, -SOBRA / 2);
    else ampliarNoPonto(moldura, e.clientX, e.clientY);
    pelosBotoes.current = semPonteiro;
    setFixa(true);
    guardarUso();
  }

  function aoTeclar(e: KeyboardEvent<HTMLDivElement>) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === "Escape") {
      if (!lupa.aberta()) return;
      e.stopPropagation();
      voltarAoNormal();
      return;
    }
    const lado = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const altura = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!lado && !altura) return;
    if (fixa) {
      e.preventDefault();
      const { x, y } = lupa.onde();
      lupa.abrir(imagemAtiva(), x - (lado * SOBRA) / 4, y - (altura * SOBRA) / 4);
    } else if (lado && total > 1) {
      e.preventDefault();
      trocar(ativa + lado);
      // Com o foco numa miniatura, ele acompanha a foto.
      if (miniaturas.current?.contains(document.activeElement)) {
        const botoes = miniaturas.current.querySelectorAll("button");
        botoes[entre(ativa + lado, 0, total - 1)]?.focus();
      }
    }
  }

  /* ----- Dedo ----- */

  function largarGesto() {
    const g = gesto.current;
    if (!g) return;
    gesto.current = null;
    window.clearTimeout(g.relogio);
    if (g.tipo === "segura") lupa.fechar();
    if (g.tipo === "troca") encaixar(ativa);
  }

  const aoEncostar = useEffectEvent((e: TouchEvent) => {
    // Dois dedos: a pinça é do navegador. Página já ampliada com a pinça: o dedo passeia por ela.
    if (e.touches.length > 1 || area.current?.hasAttribute("data-livre")) return largarGesto();
    const { clientX: x, clientY: y } = e.touches[0];
    const g: Gesto = {
      tipo: fixa ? "percorre" : "espera",
      moldura: area.current!.getBoundingClientRect(),
      inicioX: x,
      inicioY: y,
      x,
      y,
      vx: 0,
      vy: 0,
      hora: e.timeStamp,
      comeco: e.timeStamp,
      ampliou: 0,
      partidaX: lupa.onde().x,
      partidaY: lupa.onde().y,
      andou: false,
    };
    gesto.current = g;
    if (fixa) return;
    // Quem encostou talvez passe para o lado: a foto vizinha já começa a baixar.
    pedir(ativa - 1, ativa + 1);
    // Dedo que só parou a rolagem no meio não amplia.
    if (!podeAmpliar || e.timeStamp - ultimaRolagem.current < 120) return;
    g.relogio = window.setTimeout(() => {
      // O dedo já está andando, só que devagar: é rolagem ou troca, não é para ampliar.
      if (Math.hypot(g.x - g.inicioX, g.y - g.inicioY) > TREMOR_DEDO) return;
      g.tipo = "segura";
      encaixar(ativa);
      ampliarAcimaDoDedo(g);
      g.ampliou = performance.now();
    }, ESPERA_MS);
  });

  const aoArrastar = useEffectEvent((e: TouchEvent) => {
    const g = gesto.current;
    if (!g) return;
    const { clientX: x, clientY: y } = e.touches[0];

    if (g.tipo === "espera") {
      const dx = Math.abs(x - g.inicioX);
      const dy = Math.abs(y - g.inicioY);
      g.x = x;
      g.y = y;
      if (Math.hypot(dx, dy) < FOLGA_DEDO) return;
      window.clearTimeout(g.relogio);
      if (dy >= dx || total === 1 || !e.cancelable) {
        gesto.current = null; // Virou rolagem: segue com o navegador.
        return;
      }
      pararTroca();
      g.tipo = "troca";
      g.inicioX = x;
      g.partidaX = posicao.get();
    }

    if (g.tipo === "segura" && !g.andou && e.timeStamp - g.ampliou < JA_VINHA_ANDANDO_MS) {
      if (Math.hypot(x - g.inicioX, y - g.inicioY) >= FOLGA_DEDO) return largarGesto(); // Segue com o navegador.
    }

    if (e.cancelable) e.preventDefault();
    const tempo = e.timeStamp - g.hora;
    if (tempo > 0) {
      g.vx = 0.4 * g.vx + (0.6 * (x - g.x)) / tempo;
      g.vy = 0.4 * g.vy + (0.6 * (y - g.y)) / tempo;
      g.hora = e.timeStamp;
    }
    g.x = x;
    g.y = y;

    if (g.tipo === "segura") {
      g.andou ||= Math.hypot(x - g.inicioX, y - g.inicioY) >= FOLGA_DEDO;
      ampliarAcimaDoDedo(g);
    } else if (g.tipo === "troca") {
      const p = g.partidaX - (x - g.inicioX) / g.moldura.width;
      // Nas pontas, a foto cede um pouco e resiste.
      const preso = entre(p, 0, total - 1);
      posicao.set(entre(preso + (p - preso) * 0.25, ativa - 1, ativa + 1));
    } else {
      if (!g.andou && Math.hypot(x - g.inicioX, y - g.inicioY) < FOLGA_DEDO) return;
      if (!g.andou) {
        g.andou = true;
        g.inicioX = x;
        g.inicioY = y;
      }
      const { width, height } = g.moldura;
      lupa.abrir(
        imagemAtiva(),
        g.partidaX + (x - g.inicioX) / width,
        g.partidaY + (y - g.inicioY) / height,
        { direto: true },
      );
    }
  });

  const aoSoltar = useEffectEvent((e: TouchEvent) => {
    const g = gesto.current;
    ultimoToque.current = performance.now();
    if (!g || e.touches.length > 0) return;
    // Toque simples: quem amplia ou volta é o clique que o navegador manda em seguida.
    if (g.tipo === "espera" || (g.tipo === "percorre" && !g.andou)) return largarGesto();
    if (e.cancelable) e.preventDefault();
    if (g.tipo === "segura") guardarUso();

    if (g.tipo === "segura" && !g.andou && e.timeStamp - g.comeco < TOQUE_DEMORADO_MS) {
      gesto.current = null;
      pelosBotoes.current = false;
      setFixa(true);
      return;
    }

    const parado = e.timeStamp - g.hora > 80;
    if (g.tipo === "troca") {
      gesto.current = null;
      const andou = posicao.get() - ativa;
      const rapido = !parado && Math.abs(g.vx) > 0.3 && Math.sign(-g.vx) === Math.sign(andou);
      trocar(ativa + (Math.abs(andou) > 0.25 || rapido ? Math.sign(andou) : 0));
      return;
    }
    if (g.tipo === "percorre" && !parado) {
      // Solta com impulso: a foto desliza mais um pouco e para.
      const { x, y } = lupa.onde();
      lupa.abrir(imagemAtiva(), x + (g.vx * 120) / g.moldura.width, y + (g.vy * 120) / g.moldura.height);
    }
    largarGesto();
  });

  const aoCancelar = useEffectEvent(largarGesto);

  // Segurar o dedo não abre o menu do navegador (no Windows ele vem depois de soltar). O do mouse continua.
  const aoAbrirMenu = useEffectEvent((e: Event) => {
    if (gesto.current || performance.now() - ultimoToque.current < 800) e.preventDefault();
  });

  const aoSairDaPagina = useEffectEvent(() => {
    largarGesto();
    pararTroca();
    lupa.fechar(true);
    setFixa(false);
  });

  useEffect(() => {
    const el = area.current!;
    // Direto no DOM: o React registra o touchmove como passivo, e aí não daria para segurar a rolagem.
    // O navegador só respeita isso se o ouvinte já existir quando o dedo encosta (iOS).
    const ouvir = { passive: false };
    el.addEventListener("touchstart", aoEncostar, { passive: true });
    el.addEventListener("touchmove", aoArrastar, ouvir);
    el.addEventListener("touchend", aoSoltar, ouvir);
    el.addEventListener("touchcancel", aoCancelar);
    el.addEventListener("contextmenu", aoAbrirMenu);

    const aoRolar = (e: Event) => void (ultimaRolagem.current = e.timeStamp);
    window.addEventListener("scroll", aoRolar, { passive: true });

    const pinca = window.visualViewport;
    const medirPinca = () => el.toggleAttribute("data-livre", (pinca?.scale ?? 1) > 1.05);
    pinca?.addEventListener("resize", medirPinca);

    return () => {
      el.removeEventListener("touchstart", aoEncostar);
      el.removeEventListener("touchmove", aoArrastar);
      el.removeEventListener("touchend", aoSoltar);
      el.removeEventListener("touchcancel", aoCancelar);
      el.removeEventListener("contextmenu", aoAbrirMenu);
      window.removeEventListener("scroll", aoRolar);
      pinca?.removeEventListener("resize", medirPinca);
    };
  }, []);

  // Rolou para longe da foto ampliada: ela volta ao normal, para não parecer cortada quando a pessoa voltar.
  const aoSumir = useEffectEvent(voltarAoNormal);
  useEffect(() => {
    if (!fixa) return;
    const vigia = new IntersectionObserver(([e]) => !e.isIntersecting && aoSumir());
    vigia.observe(area.current!);
    return () => vigia.disconnect();
  }, [fixa]);

  // O Next guarda a página anterior escondida, com o estado: sem isto, ela voltaria ampliada.
  useEffect(() => () => aoSairDaPagina(), []);

  /* ----- Tela ----- */

  const srcPequena = fotos[0].src.replace(/\/capa\.webp$/, "/capa-p.webp");
  const temPequena = srcPequena !== fotos[0].src;
  const nomeDaFoto = (i: number) => visiveis[i].legenda || "capa inteira";
  const irParaPonto = (e: MouseEvent<HTMLElement>) => {
    const centros = Array.from(e.currentTarget.children, (p) => {
      const { left, width } = p.getBoundingClientRect();
      return Math.abs(left + width / 2 - e.clientX);
    });
    trocar(centros.indexOf(Math.min(...centros)));
  };
  const idAjuda = useId();
  const mostraDica = !escondeDica && podeAmpliar && ativa === 0 && !fixa;

  const seta = (lado: "esquerda" | "direita", classe: string) => {
    const destino = ativa + (lado === "direita" ? 1 : -1);
    const fim = destino < 0 || destino >= total;
    return (
      <button
        type="button"
        className={classe}
        data-lado={lado}
        aria-label={lado === "direita" ? "Próxima foto" : "Foto anterior"}
        aria-disabled={fim || undefined}
        onPointerEnter={(e) => e.pointerType === "mouse" && pedir(destino)}
        onClick={() => !fim && trocar(destino)}
      >
        <IconeSeta direcao={lado} />
      </button>
    );
  };

  return (
    <div
      ref={raiz}
      role="group"
      aria-label="Fotos do exemplar"
      className="gal"
      onKeyDown={aoTeclar}
      onFocus={() => void (comFoco.current = true)}
      onBlur={(e) => void (comFoco.current = e.currentTarget.contains(e.relatedTarget))}
    >
      <div className="gal-moldura">
        <div ref={janela} className="gal-janela">
          <motion.div className="gal-trilho" style={{ x: deslocamento, opacity: opacidade }}>
            {visiveis.map((foto, i) => {
              const detalhe = foto.ordem > 0;
              return (
                <div
                  key={foto.ordem}
                  className="gal-quadro"
                  data-ativa={i === ativa || undefined}
                  data-detalhe={detalhe || undefined}
                  aria-hidden={i !== ativa}
                  // A foto pequena segura o lugar enquanto a grande baixa (quem veio da lista já a tem).
                  style={!detalhe && temPequena ? { backgroundImage: `url("${srcPequena}")` } : undefined}
                >
                  {(!detalhe || i === ativa || pedidas.includes(foto.src)) && (
                    <Image
                      src={!detalhe && principal !== "grande" && temPequena ? srcPequena : foto.src}
                      alt={detalhe ? `Foto de detalhe do exemplar: ${foto.legenda}` : `Foto do exemplar: ${titulo}`}
                      fill
                      // Sempre o arquivo inteiro: a ampliação usa todos os pixels.
                      unoptimized
                      loading="eager"
                      fetchPriority={detalhe ? "auto" : "high"}
                      draggable={false}
                      className="gal-imagem"
                      data-sumida={(!detalhe && principal === "nenhuma") || undefined}
                      onLoad={(e) => e.currentTarget.parentElement?.setAttribute("data-pronta", "")}
                      onError={() => {
                        if (detalhe) setQuebradas((antes) => [...antes, foto.src]);
                        else setPrincipal((antes) => (antes === "grande" && temPequena ? "pequena" : "nenhuma"));
                      }}
                    />
                  )}
                </div>
              );
            })}
          </motion.div>
        </div>

        <div
          ref={area}
          className="gal-toque"
          data-ampliada={fixa || undefined}
          onPointerDown={(e) => void (ponteiro.current = e.pointerType)}
          onPointerMove={aoMoverMouse}
          onPointerLeave={aoSairMouse}
        >
          {/* Por cima da foto, e não em volta dela: assim o leitor de tela lê a foto e também o botão. */}
          {podeAmpliar && (
            <button
              ref={botaoFoto}
              type="button"
              className="gal-foto"
              aria-label={`Ampliar a foto de ${titulo}`}
              aria-pressed={fixa}
              aria-describedby={idAjuda}
              onClick={aoClicar}
              // Ampliou pelo teclado e saiu com Tab: a foto volta, e as setas trocam de foto outra vez.
              onBlur={() => fixa && pelosBotoes.current && voltarAoNormal()}
            />
          )}
        </div>

        {fixa && (
          <button
            type="button"
            className="gal-fechar pressionavel"
            aria-label="Voltar a foto ao tamanho normal"
            // No teclado, quem faz isso é o Esc ou o próprio botão da foto.
            tabIndex={-1}
            onClick={() => {
              voltarAoNormal();
              botaoFoto.current?.focus({ preventScroll: true });
            }}
          >
            <IconeFechar />
          </button>
        )}

        {total > 1 && (
          <>
            {seta("esquerda", "gal-seta pressionavel")}
            {seta("direita", "gal-seta pressionavel")}
          </>
        )}
      </div>

      <div className="gal-legendas" data-vazia={total === 1 || undefined} data-ampliada={fixa || undefined}>
        <p className="gal-dica" data-visivel={mostraDica || undefined}>
          Toque ou segure para ampliar
        </p>
        <p className="gal-dica" data-visivel={fixa || undefined}>
          Toque de novo para voltar
        </p>
        {visiveis.map(
          (foto, i) =>
            foto.legenda && (
              // O leitor de tela já recebe a mesma frase no texto da foto.
              <p key={foto.ordem} aria-hidden data-visivel={i === ativa || undefined}>
                {foto.legenda}
              </p>
            ),
        )}
      </div>

      {total > 1 && (
        <>
          <div className="gal-passos" data-sac-livre>
            {seta("esquerda", "gal-passo pressionavel")}
            {/* Tocar perto de um pontinho abre aquela foto. No teclado e no leitor de tela, valem as setas. */}
            <span className="gal-pontos" aria-hidden onClick={irParaPonto}>
              {visiveis.map((foto, i) => (
                <span key={foto.ordem} data-ativo={i === ativa || undefined} />
              ))}
            </span>
            <span>
              <span className="sr-only">Foto </span>
              {ativa + 1} de {total}
            </span>
            {seta("direita", "gal-passo pressionavel")}
          </div>

          <ul ref={miniaturas} className="gal-miniaturas">
            {visiveis.map((foto, i) => (
              <li key={foto.ordem}>
                <button
                  type="button"
                  className="gal-miniatura"
                  aria-label={`Foto ${i + 1}: ${nomeDaFoto(i)}`}
                  aria-current={i === ativa || undefined}
                  onPointerEnter={(e) => e.pointerType === "mouse" && pedir(i)}
                  onClick={() => trocar(i)}
                >
                  <Miniatura
                    src={foto.ordem === 0 ? srcPequena : foto.src}
                    onFalhar={foto.ordem === 0 ? undefined : () => setQuebradas((antes) => [...antes, foto.src])}
                  />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <p id={idAjuda} hidden>
        Enter amplia. Com a foto ampliada, as setas do teclado percorrem a foto e Esc volta ao normal.
      </p>
      <p className="sr-only" aria-live="polite">
        {trocou && total > 1 && `Foto ${ativa + 1} de ${total}: ${nomeDaFoto(ativa)}`}
      </p>
    </div>
  );
}

/**
 * Miniatura de 56 px, reduzida pelo Next (cerca de 2 KB) para não baixar o arquivo grande antes da hora.
 * `loading="lazy"`: no celular a fileira não aparece, então nada disso é baixado.
 */
function Miniatura({ src, onFalhar }: { src: string; onFalhar?: () => void }) {
  // A redução falhou? Tenta o arquivo original antes de dar a foto como perdida.
  const [original, setOriginal] = useState(false);
  const [perdida, setPerdida] = useState(false);
  if (perdida) return null;
  return (
    <Image
      src={src}
      alt=""
      width={56}
      height={81}
      unoptimized={original}
      loading="lazy"
      draggable={false}
      onError={() => {
        if (!original) return setOriginal(true);
        setPerdida(true);
        onFalhar?.();
      }}
    />
  );
}
