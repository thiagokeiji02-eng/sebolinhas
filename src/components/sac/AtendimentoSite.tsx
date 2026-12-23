"use client";

import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent as KeyboardEventReact,
} from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { MessageCircle, SendHorizontal, X } from "lucide-react";
import { Simbolo } from "@/components/Logo";
import { EASE_MARCA } from "../movimento";
import { CHAVE_MINHA, apagarVersaoAntiga, canalSite } from "@/lib/sac/canal";
import { EQUIPE_NO_CHAT, LIMITE_MENSAGEM, estaNoHorario } from "@/lib/sac/config";
import { R } from "@/lib/sac/intencoes";
import {
  avaliar,
  avisarForaDoHorario,
  deixarRecado,
  enviarDoCliente,
  novaConversa,
  registrarLivroVisto,
  responderComRobo,
  semResposta,
} from "@/lib/sac/acoes";
import { useConversasDoSite, useDigitando } from "@/lib/sac/usar";
import { carregarCatalogoSac } from "@/lib/sac/catalogo";
import { reenviarProcuramSePendentes } from "@/lib/procuramSe";
import { ouvirTrava, rolagemTravada, travarRolagem } from "@/lib/travaRolagem";
import type { Mensagem } from "@/lib/sac/tipos";
import { MensagemChat } from "./MensagemChat";
import "./sac.css";

const CHAVE_VISITOU = "sebolinhas:sac:visitou";
const CHAVE_ROTULO = "sebolinhas:sac:rotulo"; // sessionStorage: mostra "Fale com a gente" nesta visita
/** sessionStorage: livros abertos nesta visita antes de existir uma conversa (entram só na próxima). */
const CHAVE_VISTOS_VISITA = "sebolinhas:sac:vistos-visita";
/** Versão antiga: lista do navegador inteiro, misturava pessoas. Apagada na primeira carga. */
const CHAVE_VISTOS_ANTIGA = "sebolinhas:sac:vistos";
/** A partir daqui o campo mostra quantos caracteres faltam. */
const AVISO_LIMITE = LIMITE_MENSAGEM - 150;
const CHAVE_LIDAS = "sebolinhas:sac:lidas:v2";
/** id do título na ficha do livro (src/components/LivroAberto.tsx, aria-labelledby). */
const ID_TITULO_FICHA = "titulo-livro";

/** Chat de atendimento do site. Não aparece no dashboard nem nas telas de login. */
export function AtendimentoSite() {
  const caminho = usePathname();
  if (caminho.startsWith("/dashboard") || caminho.startsWith("/entrar") || caminho.startsWith("/auth")) {
    return null;
  }
  return <Chat caminho={caminho} />;
}

const ler = (k: string, sessao = false) => {
  try {
    return (sessao ? sessionStorage : localStorage).getItem(k);
  } catch {
    return null;
  }
};
const guardar = (k: string, v: string, sessao = false) => {
  try {
    (sessao ? sessionStorage : localStorage).setItem(k, v);
  } catch {
    /* modo privado: segue sem guardar */
  }
};

type Pendente = { texto: string; comando?: string; avisos: Mensagem[] };

function Chat({ caminho }: { caminho: string }) {
  const reduzir = useReducedMotion() ?? false;
  const [aberto, setAberto] = useState(false);
  const [minhaId, setMinhaId] = useState<string | null>(null);
  const [rotulo, setRotulo] = useState(false);
  const [oculto, setOculto] = useState(false);
  const [desvio, setDesvio] = useState(0);
  /** O botão está por cima de algo marcado com data-sac-livre (valores e contato da página do pedido). */
  const [encoberto, setEncoberto] = useState(false);
  const [lidas, setLidas] = useState(0);
  const [noHorario, setNoHorario] = useState(true);
  const [roboDigitando, setRoboDigitando] = useState(false);
  const [verPrivacidade, setVerPrivacidade] = useState(false);
  const [texto, setTexto] = useState("");
  const [abertoEm, setAbertoEm] = useState(0);
  const [celular, setCelular] = useState(false);
  const [anuncio, setAnuncio] = useState("");
  const botaoRef = useRef<HTMLButtonElement>(null);
  const painelRef = useRef<HTMLDivElement>(null);
  const campoRef = useRef<HTMLTextAreaElement>(null);
  const rolagemRef = useRef<HTMLDivElement>(null);
  const pendentes = useRef<Pendente[]>([]);
  const timer = useRef<number | undefined>(undefined);
  const ultimoSinal = useRef(0);
  const jaVistos = useRef<Set<string>>(new Set());
  /** O próprio chat travou a rolagem (celular): não conta como "modal aberto". */
  const minhaTrava = useRef(false);

  const conversas = useConversasDoSite();
  const conversa = minhaId ? conversas.find((c) => c.id === minhaId) : undefined;
  const equipeDigitando = useDigitando(conversa?.id, "equipe");
  const visiveis = conversa ? conversa.mensagens.filter((m) => m.autor !== "nota") : [];

  // Livros reais para o robô buscar, e pedidos de aviso que ficaram neste navegador sem conexão.
  // Espera a página ficar ociosa para não disputar a rede com a vitrine.
  useEffect(() => {
    const ocioso = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 1500));
    const id = ocioso(() => {
      void carregarCatalogoSac();
      void reenviarProcuramSePendentes();
    });
    return () => (window.cancelIdleCallback ?? window.clearTimeout)(id);
  }, []);

  // Primeira carga: conversa guardada, primeira visita, horário de teste.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- leitura única do localStorage, depois da hidratação */
    // Conversas da versão anterior (com fila e promessas de resposta) não voltam.
    apagarVersaoAntiga();
    setMinhaId(ler(CHAVE_MINHA));
    try {
      localStorage.removeItem(CHAVE_VISTOS_ANTIGA);
    } catch {}
    setLidas(Number(ler(CHAVE_LIDAS) ?? 0));
    if (!ler(CHAVE_VISITOU)) {
      guardar(CHAVE_VISITOU, "1");
      guardar(CHAVE_ROTULO, "1", true);
    }
    setRotulo(ler(CHAVE_ROTULO, true) === "1");
    setNoHorario(estaNoHorario());
    /* eslint-enable react-hooks/set-state-in-effect */
    const t = window.setInterval(() => setNoHorario(estaNoHorario()), 60_000);
    const mq = window.matchMedia("(max-width: 639px)");
    const medir = () => setCelular(mq.matches);
    medir();
    mq.addEventListener("change", medir);
    return () => {
      window.clearInterval(t);
      mq.removeEventListener("change", medir);
    };
  }, []);

  // A conversa guardada sumiu (ex.: protótipo reiniciado no dashboard): esquece o id.
  useEffect(() => {
    if (minhaId && conversas.length > 0 && !conversa) {
      try {
        localStorage.removeItem(CHAVE_MINHA);
      } catch {}
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza com o canal
      setMinhaId(null);
    }
  }, [minhaId, conversas.length, conversa]);

  /* ---------- Ficha do livro aberta, barras embaixo e livros vistos ---------- */

  // "Livros que viu" é da conversa: com uma conversa aberta, vai direto para ela; antes disso,
  // fica só nesta visita (sessionStorage) e entra na conversa que for criada.
  const anotarVisto = useCallback(
    (titulo: string) => {
      if (jaVistos.current.has(titulo)) return;
      jaVistos.current.add(titulo);
      if (minhaId && canalSite.obter(minhaId)) {
        registrarLivroVisto(minhaId, titulo);
        return;
      }
      const lista: string[] = JSON.parse(ler(CHAVE_VISTOS_VISITA, true) ?? "[]");
      if (!lista.includes(titulo)) guardar(CHAVE_VISTOS_VISITA, JSON.stringify([...lista, titulo].slice(-12)), true);
    },
    [minhaId],
  );

  useEffect(() => {
    let quadro = 0;
    const verificar = () => {
      quadro = 0;
      // Um diálogo modal que não é o nosso (a ficha do livro, a gaveta do menu) ou a página travada.
      const dialogo = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"][aria-modal="true"]')).find(
        (el) => !el.closest("[data-sac]"),
      );
      // Rolagem travada por outro (trava com contador em travaRolagem.ts), sem contar a do próprio chat.
      setOculto(!!dialogo || (rolagemTravada() && !minhaTrava.current));
      // Só a ficha do livro (LivroAberto) conta como "livro visto"; outros diálogos só escondem o botão.
      let titulo: string | undefined;
      if (dialogo && !dialogo.hasAttribute("data-saindo")) {
        const elTitulo = dialogo.hasAttribute("data-livro-titulo")
          ? dialogo
          : dialogo.querySelector<HTMLElement>("[data-livro-titulo]");
        if (elTitulo) {
          const attr = elTitulo.getAttribute("data-livro-titulo")?.trim();
          titulo = attr || (elTitulo.getAttribute("data-vista") !== "previa" ? elTitulo.textContent?.trim() : undefined);
        } else if (dialogo.getAttribute("aria-labelledby") === ID_TITULO_FICHA) {
          const h = dialogo.querySelector<HTMLElement>(`#${ID_TITULO_FICHA}`) ?? document.getElementById(ID_TITULO_FICHA);
          if (h && h.getAttribute("data-vista") !== "previa") {
            const textoTitulo = h.textContent?.trim();
            if (textoTitulo && (h.hasAttribute("data-vista") || !textoTitulo.startsWith("Prévia de "))) {
              titulo = textoTitulo;
            }
          }
        }
      }
      if (titulo) anotarVisto(titulo);
      // Barras fixas no pé da tela (marcadas com data-sac-desviar) empurram o botão para cima.
      let maior = 0;
      document.querySelectorAll<HTMLElement>("[data-sac-desviar]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height > 0 && r.bottom >= window.innerHeight - 2) maior = Math.max(maior, window.innerHeight - r.top);
      });
      setDesvio(maior);
    };
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(verificar);
    };
    verificar();
    const obs = new MutationObserver(agendar);
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-modal"] });
    const pararTrava = ouvirTrava(agendar);
    window.addEventListener("resize", agendar);
    return () => {
      obs.disconnect();
      pararTrava();
      window.removeEventListener("resize", agendar);
      cancelAnimationFrame(quadro);
    };
  }, [anotarVisto]);

  // Rolando a página, o botão some enquanto estaria por cima do que está marcado com data-sac-livre.
  useEffect(() => {
    let quadro = 0;
    const conferir = () => {
      quadro = 0;
      const b = botaoRef.current?.getBoundingClientRect();
      setEncoberto(
        !!b &&
          Array.from(document.querySelectorAll("[data-sac-livre]")).some((el) => {
            const r = el.getBoundingClientRect();
            return r.height > 0 && r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top;
          }),
      );
    };
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(conferir);
    };
    agendar();
    const obs = new MutationObserver(agendar);
    obs.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    return () => {
      obs.disconnect();
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
      cancelAnimationFrame(quadro);
    };
  }, [caminho]);

  /* ---------- Abrir e fechar ---------- */

  const abrir = () => {
    let id = minhaId;
    if (!id || !canalSite.obter(id)) {
      const vistos: string[] = JSON.parse(ler(CHAVE_VISTOS_VISITA, true) ?? "[]");
      const nova = novaConversa(caminho, vistos);
      try {
        sessionStorage.removeItem(CHAVE_VISTOS_VISITA);
      } catch {}
      id = nova.id;
      guardar(CHAVE_MINHA, id);
      setMinhaId(id);
    }
    setNoHorario(estaNoHorario());
    setAbertoEm(Date.now());
    setAberto(true);
  };

  const fechar = useCallback(() => {
    setAberto(false);
    requestAnimationFrame(() => botaoRef.current?.focus());
  }, []);

  // Tudo o que está visível com o painel aberto conta como lido.
  useEffect(() => {
    if (aberto && visiveis.length !== lidas) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- contador de não lidas
      setLidas(visiveis.length);
      guardar(CHAVE_LIDAS, String(visiveis.length));
    }
  }, [aberto, visiveis.length, lidas]);
  const naoLidas = !aberto && conversa ? Math.max(0, visiveis.length - lidas) : 0;

  // Mensagem nova com o chat fechado: anuncia num status educado (o botão também diz quantas).
  const ultimaVisivel = visiveis[visiveis.length - 1];
  const naoLidasAntes = useRef(0);
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- anúncio para leitor de tela, só quando o contador muda */
    if (naoLidas > naoLidasAntes.current && ultimaVisivel && ultimaVisivel.autor !== "cliente") {
      const de = ultimaVisivel.autor === "equipe" ? (ultimaVisivel.nome ?? "a equipe") : "sebolinhas";
      setAnuncio(`Nova mensagem de ${de} no chat de atendimento. ${naoLidas === 1 ? "1 mensagem nova" : `${naoLidas} mensagens novas`}.`);
    } else if (naoLidas === 0) {
      setAnuncio("");
    }
    /* eslint-enable react-hooks/set-state-in-effect */
    naoLidasAntes.current = naoLidas;
  }, [naoLidas, ultimaVisivel]);

  // O horário acabou com a pessoa na fila: troca a promessa de prazo e oferece o recado.
  const esperandoNoHorario = conversa?.estado === "esperando" && !conversa.foraDoHorario;
  useEffect(() => {
    if (esperandoNoHorario && !noHorario && minhaId) avisarForaDoHorario(minhaId);
  }, [esperandoNoHorario, noHorario, minhaId]);

  // Celular: o painel ocupa a tela. Trava a rolagem do site por trás com a trava compartilhada
  // (contador), marcando que a trava é nossa para o widget não se esconder de si mesmo, e deixa
  // o restante da página inert enquanto o painel está aberto.
  const painelVisivel = aberto && !oculto && !!conversa;
  useEffect(() => {
    if (!painelVisivel || !celular) return;
    minhaTrava.current = true;
    const soltar = travarRolagem();
    const marcados: Element[] = [];
    const raizSac = painelRef.current?.closest("[data-sac]");
    let atual: Element | null = raizSac ?? null;
    while (atual && atual !== document.body && atual.parentElement) {
      for (const irmao of Array.from(atual.parentElement.children)) {
        if (irmao === atual || irmao.tagName === "SCRIPT" || irmao.hasAttribute("inert")) continue;
        irmao.setAttribute("inert", "");
        marcados.push(irmao);
      }
      atual = atual.parentElement;
    }
    return () => {
      marcados.forEach((el) => el.removeAttribute("inert"));
      minhaTrava.current = false;
      soltar();
    };
  }, [painelVisivel, celular]);

  // Foco ao abrir: no computador vai direto para o campo; no celular, para o painel (sem abrir o teclado).
  useEffect(() => {
    if (!aberto) return;
    requestAnimationFrame(() => {
      if (celular) painelRef.current?.focus({ preventScroll: true });
      else campoRef.current?.focus();
    });
  }, [aberto, celular]);

  // Celular com teclado virtual: o painel acompanha a área visível (visualViewport), assim o topo
  // e o X nunca saem da tela; só a lista de mensagens rola.
  useEffect(() => {
    if (!painelVisivel || !celular) return;
    const vv = window.visualViewport;
    if (!vv) return;
    const ajustar = () => {
      const el = painelRef.current;
      if (!el) return;
      el.style.setProperty("--sac-vv-altura", `${vv.height}px`);
      el.style.setProperty("--sac-vv-topo", `${vv.offsetTop}px`);
      // Se o navegador rolou a página por baixo para mostrar um campo, devolve.
      if (el.scrollTop) el.scrollTop = 0;
    };
    ajustar();
    vv.addEventListener("resize", ajustar);
    vv.addEventListener("scroll", ajustar);
    return () => {
      vv.removeEventListener("resize", ajustar);
      vv.removeEventListener("scroll", ajustar);
    };
  }, [painelVisivel, celular]);

  // Esc fecha o chat de qualquer lugar enquanto ele está aberto (inclusive com o foco perdido no
  // body, depois que um formulário some). Não age se outro diálogo já tratou a tecla.
  useEffect(() => {
    if (!painelVisivel) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      fechar();
    };
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [painelVisivel, fechar]);

  /** Depois que um botão ou formulário some da conversa, o foco volta para o painel, não para o body. */
  const focarNoPainel = useCallback(() => {
    requestAnimationFrame(() => {
      const ativo = document.activeElement;
      if (ativo && ativo !== document.body && painelRef.current?.contains(ativo)) return;
      if (celular) painelRef.current?.focus({ preventScroll: true });
      else campoRef.current?.focus();
    });
  }, [celular]);

  // No celular o Tab fica preso dentro do painel.
  const teclas = (e: KeyboardEventReact<HTMLDivElement>) => {
    if (e.key !== "Tab" || !celular) return;
    const focaveis = painelRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], textarea, input, [tabindex="0"]',
    );
    if (!focaveis || focaveis.length === 0) return;
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (e.shiftKey && (document.activeElement === primeiro || document.activeElement === painelRef.current)) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
      e.preventDefault();
      primeiro.focus();
    }
  };

  // Rola até a última mensagem quando chega algo novo.
  const total = visiveis.length;
  useLayoutEffect(() => {
    const el = rolagemRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: !reduzir && total > 0 && aberto ? "smooth" : "auto" });
  }, [total, roboDigitando, equipeDigitando, aberto, reduzir]);

  /* ---------- Enviar ---------- */

  // Uma resposta por vez: a próxima espera a anterior, que pode estar esperando o acervo abrir ou o
  // pedido de aviso chegar à loja. O "digitando" fica até a última terminar.
  const vez = useRef<Promise<unknown>>(Promise.resolve());
  const respondendo = useRef(0);
  const responderNaVez = useCallback((id: string, entrada: Pendente, soSeSemResposta = false) => {
    respondendo.current += 1;
    setRoboDigitando(true);
    vez.current = vez.current
      .then(() => responderComRobo(id, entrada, { soSeSemResposta }))
      .catch(() => {})
      .finally(() => {
        respondendo.current -= 1;
        if (respondendo.current === 0 && pendentes.current.length === 0) setRoboDigitando(false);
      });
  }, []);

  const enviar = (textoEnviado: string, comando?: string) => {
    const limpo = textoEnviado.trim();
    if (!limpo || !minhaId) return;
    const entrada = enviarDoCliente(minhaId, { texto: limpo, comando }, caminho);
    pendentes.current.push(entrada);
    const atual = canalSite.obter(minhaId);
    const comEquipe = atual?.estado === "esperando" || atual?.estado === "atendendo";
    if (comEquipe && pendentes.current.length === 1) {
      // Com a equipe: sem "digitando" do robô; ele só lê (prioridade, pedidos) e às vezes confirma.
      pendentes.current = [];
      void responderComRobo(minhaId, entrada);
      return;
    }
    // Várias mensagens seguidas: o robô espera a pessoa terminar e responde uma vez só.
    setRoboDigitando(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => {
        const lote = pendentes.current;
        pendentes.current = [];
        const ultima = lote[lote.length - 1];
        responderNaVez(minhaId, {
          texto: lote.map((p) => p.texto).join("\n"),
          comando: ultima?.comando,
          avisos: lote.flatMap((p) => p.avisos),
        });
      },
      Math.min(650 + limpo.length * 6, 1300),
    );
  };

  // A página recarregou antes da resposta: ao abrir o chat, o robô responde o que ficou sem retorno.
  useEffect(() => {
    if (!aberto || !minhaId) return;
    const t = window.setTimeout(() => {
      if (respondendo.current > 0 || pendentes.current.length > 0) return;
      const sobra = semResposta(minhaId);
      if (sobra) responderNaVez(minhaId, { texto: sobra, avisos: [] }, true);
    }, 2500);
    return () => window.clearTimeout(t);
  }, [aberto, minhaId, responderNaVez]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const aoEnviar = (e?: FormEvent) => {
    e?.preventDefault();
    if (!texto.trim()) return;
    enviar(texto);
    setTexto("");
    if (campoRef.current) campoRef.current.style.height = "";
  };

  const aoDigitar = (valor: string) => {
    setTexto(valor.slice(0, LIMITE_MENSAGEM));
    const el = campoRef.current;
    if (el) {
      el.style.height = "";
      el.style.height = `${Math.min(el.scrollHeight + 2, 120)}px`;
    }
    const agora = Date.now();
    if (minhaId && agora - ultimoSinal.current > 1500) {
      ultimoSinal.current = agora;
      canalSite.avisarDigitando(minhaId, "cliente");
    }
  };

  /* ---------- Desenho ---------- */

  const atendente = conversa?.estado === "atendendo" ? conversa.atendente : undefined;
  const estadoTexto = atendente
    ? `Você está falando com ${atendente}`
    : !EQUIPE_NO_CHAT
      ? "Atendimento automático"
      : noHorario
        ? "A equipe responde por aqui"
        : "Fora do horário: deixe um recado";

  const digitando = roboDigitando || equipeDigitando;
  const mostraBotao = !aberto && !oculto;
  const soIcone = !rotulo;
  const rotuloNovas = naoLidas === 0 ? "" : naoLidas === 1 ? ", 1 mensagem nova" : `, ${naoLidas} mensagens novas`;
  const restantes = LIMITE_MENSAGEM - texto.length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="sac" data-sac style={{ "--sac-desvio": `${desvio}px` } as CSSProperties}>
        <AnimatePresence>
          {mostraBotao && (
            <motion.button
              key="botao"
              ref={botaoRef}
              type="button"
              className="sac-botao"
              data-so-icone={soIcone ? "" : undefined}
              data-encoberto={encoberto ? "" : undefined}
              onClick={abrir}
              aria-label={`Fale com a gente: abrir o chat de atendimento${rotuloNovas}`}
              aria-haspopup="dialog"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: 0.2, ease: EASE_MARCA } }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.12, ease: EASE_MARCA } }}
              // O motion põe tabindex="0" quando há whileTap; fixo aqui para o servidor e o navegador
              // montarem o botão igual mesmo com movimento reduzido (que tira o whileTap só no navegador).
              tabIndex={0}
              whileTap={reduzir ? undefined : { scale: 0.96 }}
            >
              <MessageCircle size={24} strokeWidth={1.75} aria-hidden="true" />
              {!soIcone && <span aria-hidden="true">Fale com a gente</span>}
              {naoLidas > 0 && (
                <span className="sac-botao__ponto" aria-hidden="true">
                  {naoLidas}
                </span>
              )}
            </motion.button>
          )}
        </AnimatePresence>

        {/* Fora do painel, sempre no DOM: anuncia mensagem nova com o chat fechado. */}
        <p className="sac-sr" role="status" aria-live="polite">
          {aberto ? "" : anuncio}
        </p>

        <AnimatePresence>
          {painelVisivel && conversa && (
            <motion.div
              key="painel"
              ref={painelRef}
              className="sac-painel"
              role="dialog"
              aria-modal={celular}
              aria-labelledby="sac-titulo"
              tabIndex={-1}
              onKeyDown={teclas}
              data-lenis-prevent
              initial={celular ? { opacity: 0, y: 16 } : { opacity: 0, scale: 0.96, y: 12 }}
              animate={
                celular
                  ? { opacity: 1, y: 0, transition: { duration: 0.24, ease: EASE_MARCA } }
                  : { opacity: 1, scale: 1, y: 0, transition: { duration: 0.24, ease: EASE_MARCA } }
              }
              exit={
                celular
                  ? { opacity: 0, y: 12, transition: { duration: 0.16, ease: EASE_MARCA } }
                  : { opacity: 0, scale: 0.98, y: 8, transition: { duration: 0.14, ease: EASE_MARCA } }
              }
            >
              <header className="sac-topo">
                <span className="sac-topo__simbolo" aria-hidden="true">
                  <Simbolo />
                </span>
                <div className="sac-topo__texto">
                  <h2 id="sac-titulo" className="sac-topo__titulo">
                    Atendimento sebolinhas
                  </h2>
                  <p className="sac-topo__estado" data-fora={EQUIPE_NO_CHAT && !noHorario && !atendente ? "" : undefined}>
                    {estadoTexto}
                  </p>
                </div>
                <button type="button" className="sac-icone" onClick={fechar} aria-label="Fechar o chat">
                  <X size={22} strokeWidth={1.75} />
                </button>
              </header>

              <div className="sac-rolagem" ref={rolagemRef}>
                <div className="sac-privacidade">
                  {R.privacidade}{" "}
                  <button type="button" onClick={() => setVerPrivacidade((v) => !v)} aria-expanded={verPrivacidade}>
                    Saiba mais
                  </button>
                  {verPrivacidade && <p>{R.privacidadeDetalhe}</p>}
                </div>

                <ol className="sac-lista" role="log" aria-live="polite" aria-relevant="additions" aria-label="Mensagens">
                  {visiveis.map((m, i) => {
                    const nova = m.em >= abertoEm;
                    return (
                      <motion.li
                        key={m.id}
                        className="sac-msg"
                        data-autor={m.autor}
                        initial={nova ? { opacity: 0, y: 8 } : false}
                        animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: EASE_MARCA } }}
                      >
                        <MensagemChat
                          m={m}
                          ultima={i === visiveis.length - 1 && !digitando}
                          conversa={conversa}
                          aoEscolher={(rotuloChip, valor) => {
                            enviar(rotuloChip, valor);
                            focarNoPainel();
                          }}
                          aoDeixarRecado={(d) => {
                            deixarRecado(conversa.id, d);
                            focarNoPainel();
                          }}
                          aoAvaliar={(n) => {
                            avaliar(conversa.id, n, m.id);
                            focarNoPainel();
                          }}
                        />
                      </motion.li>
                    );
                  })}
                </ol>
                <AnimatePresence>
                  {digitando && (
                    <motion.div
                      key="digitando"
                      className="sac-msg"
                      style={{ marginTop: 8 }}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_MARCA } }}
                      exit={{ opacity: 0, transition: { duration: 0.1, ease: EASE_MARCA } }}
                    >
                      <span className="sac-digitando" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
                <p className="sac-sr" role="status">
                  {digitando ? (equipeDigitando ? `${conversa.atendente ?? "A equipe"} está digitando` : "sebolinhas está digitando") : ""}
                </p>
              </div>

              <form className="sac-escrever" onSubmit={aoEnviar}>
                <label htmlFor="sac-campo" className="sac-sr">
                  Escreva sua mensagem
                </label>
                <textarea
                  id="sac-campo"
                  ref={campoRef}
                  rows={1}
                  value={texto}
                  maxLength={LIMITE_MENSAGEM}
                  aria-describedby={restantes <= LIMITE_MENSAGEM - AVISO_LIMITE ? "sac-contador" : undefined}
                  placeholder="Escreva sua mensagem"
                  onChange={(e) => aoDigitar(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      aoEnviar();
                    }
                  }}
                />
                {restantes <= LIMITE_MENSAGEM - AVISO_LIMITE && (
                  <p id="sac-contador" className="sac-contador" data-fim={restantes === 0 ? "" : undefined} aria-live="polite">
                    {restantes === 0
                      ? `Limite de ${LIMITE_MENSAGEM} caracteres. Mande o resto em outra mensagem.`
                      : `Faltam ${restantes} caracteres`}
                  </p>
                )}
                <button type="submit" className="sac-enviar" disabled={!texto.trim()} aria-label="Enviar">
                  <SendHorizontal size={20} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
