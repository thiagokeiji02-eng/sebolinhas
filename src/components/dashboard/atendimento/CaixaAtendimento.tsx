"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  Bell,
  BellOff,
  CheckCircle2,
  Clock3,
  MessageCircle,
  RotateCcw,
  SendHorizontal,
  Star,
  Tag,
  TriangleAlert,
  User,
  UserCheck,
} from "lucide-react";
import { Abas } from "../Abas";
import { ChipSituacao } from "../Selos";
import { CURVA, SAIDA, linhaTabela } from "../movimento";
import { canalAtendimento, recomecarPrototipo } from "@/lib/sac/canal";
import { ATENDENTE, EQUIPE_NO_CHAT } from "@/lib/sac/config";
import { prepararExemplos } from "@/lib/sac/exemplos";
import { nomeDaIntencao } from "@/lib/sac/intencoes";
import { assumir, devolverAoRobo, encerrar, enviarDaEquipe } from "@/lib/sac/acoes";
import { pedidoPorNumero, pedidosDoEmail, titulosDoPedido } from "./pedidosDeExemplo";
import { useConversas, useDigitando } from "@/lib/sac/usar";
import type { Conversa, Mensagem } from "@/lib/sac/tipos";
import { RESPOSTAS_PRONTAS, campoPendente, preencher, respostaDoAtalho, type RespostaPronta } from "./respostasProntas";
import { tocarAviso } from "./ContadorAtendimento";
import {
  apagarRascunhos,
  foiAcaoLocal,
  guardarRascunho,
  marcarAcaoLocal,
  marcarLida,
  naoLidaMinha,
  precisaDeVoces,
  rascunhoDe,
  ultimaDoCliente,
  useLidas,
} from "./estadoLocal";

type Fila = "aguardando" | "robo" | "encerradas";

const filaDe = (c: Conversa): Fila =>
  c.estado === "robo" ? "robo" : c.estado === "encerrada" ? "encerradas" : "aguardando";

function ordenar(fila: Fila, lista: Conversa[], lidas: Record<string, number>): Conversa[] {
  if (fila !== "aguardando") return [...lista].sort((a, b) => b.atualizadaEm - a.atualizadaEm);
  // Primeiro as que precisam de alguém agora (esperando assumir ou minhas com mensagem nova),
  // com as reclamações no topo, em ordem de chegada; por último as que já estão em dia com alguém.
  const precisa = (c: Conversa) => precisaDeVoces(c, lidas);
  const peso = (c: Conversa) => (!precisa(c) ? 2 : c.prioridade === "alta" ? 0 : 1);
  const desde = (c: Conversa) => (c.estado === "esperando" ? (c.esperandoDesde ?? c.atualizadaEm) : precisa(c) ? ultimaDoCliente(c) : c.atualizadaEm);
  return [...lista].sort((a, b) => peso(a) - peso(b) || desde(a) - desde(b));
}

function haQuanto(ms: number, agora: number): string {
  const min = Math.max(0, Math.round((agora - ms) / 60_000));
  if (min < 1) return "agora";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h`;
  return `${Math.floor(h / 24)} d`;
}

const hora = (ms: number) =>
  new Date(ms).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

const tempoNaFila = (esperando: boolean, quanto: string) =>
  esperando ? (quanto === "agora" ? "chegou agora" : `espera há ${quanto}`) : quanto;

const nomeDe = (c: Conversa) => c.nome ?? "Visitante";

const paginaLegivel = (p: string) => (p === "/" ? "Página inicial" : p);

/** Última conversa aberta nesta aba: ao voltar de outra tela pelo menu, ela continua escolhida. */
const CHAVE_ULTIMA = "sebolinhas:atd:ultima:v1";
const lerUltima = () => {
  try {
    return sessionStorage.getItem(CHAVE_ULTIMA);
  } catch {
    return null;
  }
};
const guardarUltima = (id: string) => {
  try {
    sessionStorage.setItem(CHAVE_ULTIMA, id);
  } catch {
    /* sem sessionStorage: segue sem lembrar */
  }
};

/** Troca o ?c= da URL sem recarregar (o Next sincroniza useSearchParams com o history nativo). */
function mudarUrl(id: string | null, como: "push" | "replace") {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set("c", id);
  else url.searchParams.delete("c");
  const destino = `${url.pathname}${url.search}${url.hash}`;
  if (como === "push") window.history.pushState(null, "", destino);
  else window.history.replaceState(null, "", destino);
}

export function CaixaAtendimento() {
  const conversas = useConversas();
  const lidas = useLidas();
  const params = useSearchParams();
  const [fila, setFila] = useState<Fila>("aguardando");
  const [lembrada, setLembrada] = useState<string | null>(null);
  const [agora, setAgora] = useState(0);
  // A conversa aberta mora na URL (?c=<id>): o voltar do celular volta para a lista.
  const pedida = params.get("c");
  const naUrl = pedida ? conversas.find((c) => c.id === pedida) : undefined;
  const vista: "lista" | "conversa" = naUrl ? "conversa" : "lista";
  // true quando fomos nós que empilhamos a conversa no histórico (então "Voltar" = history.back()).
  const empilhou = useRef(false);
  const [permissao, setPermissao] = useState<NotificationPermission | "indisponivel">("default");

  // Sem a equipe no chat, a tela é uma demonstração: as conversas de exemplo nascem aqui.
  useEffect(prepararExemplos, []);

  // Relógio para "há 6 min" e estado das notificações.
  useEffect(() => {
    const tique = () => setAgora(Date.now());
    tique();
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- lê a permissão do navegador uma vez */
    setPermissao("Notification" in window ? Notification.permission : "indisponivel");
    const t = window.setInterval(tique, 30_000);
    return () => window.clearInterval(t);
  }, []);

  // Conversa na URL (link, notificação, voltar/avançar): mostra a fila dela e lembra dela.
  const idNaUrl = naUrl?.id;
  const filaNaUrl = naUrl ? filaDe(naUrl) : null;
  useEffect(() => {
    if (!idNaUrl || !filaNaUrl) return;
    guardarUltima(idNaUrl);
    /* eslint-disable react-hooks/set-state-in-effect -- segue a conversa pedida pela URL */
    setLembrada(idNaUrl);
    setFila(filaNaUrl);
    /* eslint-enable react-hooks/set-state-in-effect */
    // Só quando muda a conversa da URL: se ela trocar de fila depois, a aba escolhida fica.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idNaUrl]);

  // Sem ?c= (veio pelo menu): volta para a última conversa aberta nesta aba, na fila dela.
  const restaurou = useRef(false);
  useEffect(() => {
    if (restaurou.current || conversas.length === 0) return;
    restaurou.current = true;
    if (pedida) return;
    const ultima = lerUltima();
    const c = ultima ? conversas.find((x) => x.id === ultima) : undefined;
    if (!c) return;
    /* eslint-disable react-hooks/set-state-in-effect -- restaura a última conversa desta aba */
    setLembrada(c.id);
    setFila(filaDe(c));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [conversas, pedida]);

  const porFila = useMemo(() => {
    const grupos: Record<Fila, Conversa[]> = { aguardando: [], robo: [], encerradas: [] };
    for (const c of conversas) grupos[filaDe(c)].push(c);
    return {
      aguardando: ordenar("aguardando", grupos.aguardando, lidas),
      robo: ordenar("robo", grupos.robo, lidas),
      encerradas: ordenar("encerradas", grupos.encerradas, lidas),
    };
  }, [conversas, lidas]);

  const precisam = useMemo(() => conversas.filter((c) => precisaDeVoces(c, lidas)).length, [conversas, lidas]);

  const lista = porFila[fila];
  // Sem ?c=: a última aberta (se estiver nesta fila) ou a primeira da fila (no computador).
  const selecionada = naUrl ?? lista.find((c) => c.id === lembrada) ?? lista[0];

  const abrir = (c: Conversa) => {
    guardarUltima(c.id);
    setLembrada(c.id);
    if (pedida === c.id) return;
    // Da lista para a conversa empilha (o voltar do celular desfaz); de conversa em conversa só troca.
    if (pedida) mudarUrl(c.id, "replace");
    else {
      mudarUrl(c.id, "push");
      empilhou.current = true;
    }
    // No celular a lista some e a conversa ocupa o lugar: leva a pessoa até o topo dela.
    const larguraContainer = document.querySelector(".atd")?.clientWidth ?? window.innerWidth;
    if (larguraContainer <= 759) {
      requestAnimationFrame(() => document.querySelector(".atd-conversa")?.scrollIntoView({ block: "start" }));
    }
  };

  const voltarParaLista = () => {
    if (empilhou.current) {
      empilhou.current = false;
      window.history.back();
    } else mudarUrl(null, "replace");
  };

  const ativarAvisos = async () => {
    if (!("Notification" in window)) return;
    const r = await Notification.requestPermission();
    setPermissao(r);
    if (r === "granted") tocarAviso();
  };

  return (
    <>
      <div className="atd-barra entra" style={{ "--i": 0 } as CSSProperties}>
        {/* Os avisos só fazem sentido quando o chat do site chega até vocês. */}
        {EQUIPE_NO_CHAT && permissao !== "indisponivel" && (
          <button
            type="button"
            className="botao botao--secundario botao--p"
            onClick={ativarAvisos}
            disabled={permissao === "granted" || permissao === "denied"}
          >
            {permissao === "granted" ? (
              <Bell size={16} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <BellOff size={16} strokeWidth={1.75} aria-hidden="true" />
            )}
            {permissao === "granted"
              ? "Avisos do navegador ligados"
              : permissao === "denied"
                ? "Avisos bloqueados no navegador"
                : "Ligar avisos do navegador"}
          </button>
        )}
        <button
          type="button"
          className="botao botao--discreto botao--p"
          onClick={() => {
            if (!window.confirm("Voltar às conversas de exemplo? O que você escreveu nelas some.")) return;
            recomecarPrototipo();
            apagarRascunhos();
            window.location.reload();
          }}
        >
          <RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />
          Recomeçar exemplos (protótipo)
        </button>
      </div>

      <div className="atd" data-vista={vista}>
        <section className="cartao atd-filas entra" style={{ "--i": 1 } as CSSProperties} aria-label="Filas de atendimento">
          <div className="atd-filas__abas">
            <Abas
              grupo="atd-filas"
              rotulo="Filas"
              controla="atd-lista"
              ativa={fila}
              aoTrocar={(f) => {
                setFila(f);
                setLembrada(null);
                if (pedida) {
                  empilhou.current = false;
                  mudarUrl(null, "replace");
                }
              }}
              abas={[
                // Mesmo número do menu: esperando alguém assumir + minhas com mensagem nova.
                { id: "aguardando", rotulo: "Aguardando vocês", contador: precisam },
                { id: "robo", rotulo: "Com o robô", contador: porFila.robo.length },
                { id: "encerradas", rotulo: "Encerradas", contador: porFila.encerradas.length },
              ]}
            />
          </div>
          <ul id="atd-lista" className="atd-lista" role="tabpanel">
            <AnimatePresence initial={false} mode="popLayout">
              {lista.map((c, i) => (
                <motion.li key={c.id} {...linhaTabela(i)}>
                  <ItemFila
                    c={c}
                    agora={agora}
                    atual={selecionada?.id === c.id}
                    nova={naoLidaMinha(c, lidas)}
                    aoAbrir={() => abrir(c)}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
            {lista.length === 0 && (
              <li className="atd-vazio">
                {fila === "aguardando" ? "Ninguém esperando. Tudo em dia." : "Nenhuma conversa aqui."}
              </li>
            )}
          </ul>
        </section>

        <section
          className="cartao atd-conversa entra"
          style={{ "--i": 2 } as CSSProperties}
          aria-labelledby={selecionada ? "atd-nome" : undefined}
          aria-label={selecionada ? undefined : "Conversa"}
        >
          {selecionada ? (
            <ConversaAberta
              key={selecionada.id}
              c={selecionada}
              agora={agora}
              vista={vista}
              aoVoltar={voltarParaLista}
            />
          ) : (
            <motion.p
              key="vazio"
              className="atd-vazio"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.15, ease: CURVA } }}
            >
              Escolha uma conversa na lista.
            </motion.p>
          )}
        </section>
        {selecionada && <DadosUteis c={selecionada} />}
      </div>
    </>
  );
}

function ItemFila({
  c,
  agora,
  atual,
  nova,
  aoAbrir,
}: {
  c: Conversa;
  agora: number;
  atual: boolean;
  nova: boolean;
  aoAbrir: () => void;
}) {
  const ultima = [...c.mensagens].reverse().find((m) => m.autor === "cliente" || m.autor === "equipe");
  const desde = c.estado === "esperando" ? (c.esperandoDesde ?? c.atualizadaEm) : c.atualizadaEm;
  return (
    <button
      type="button"
      className="atd-item"
      data-nova={nova || undefined}
      aria-current={atual ? "true" : undefined}
      onClick={aoAbrir}
    >
      <span className="atd-item__linha">
        <span className="atd-item__nome">
          {nova && <span className="atd-item__novo" aria-hidden="true" />}
          {nomeDe(c)}
        </span>
        <span className="atd-item__tempo">
          {agora ? tempoNaFila(c.estado === "esperando", haQuanto(desde, agora)) : ""}
        </span>
      </span>
      {ultima && <span className="atd-item__previa">{ultima.texto}</span>}
      <span className="atd-item__meta">
        {c.prioridade === "alta" && c.estado !== "encerrada" && (
          <span className="chip chip--erro">
            <TriangleAlert size={14} strokeWidth={1.75} aria-hidden="true" />
            Reclamação
          </span>
        )}
        {c.assunto && c.assunto !== "reclamacao" && (
          <span className="chip chip--neutro">
            <Tag size={14} strokeWidth={1.75} aria-hidden="true" />
            {nomeDaIntencao(c.assunto)}
          </span>
        )}
        {nova && (
          <span className="chip atd-chip-nova">
            <MessageCircle size={14} strokeWidth={1.75} aria-hidden="true" />
            Mensagem nova
          </span>
        )}
        {c.estado === "atendendo" && (
          <span className="chip chip--sucesso">
            <UserCheck size={14} strokeWidth={1.75} aria-hidden="true" />
            Com {c.atendente}
          </span>
        )}
        {c.foraDoHorario && c.estado === "esperando" && (
          <span className="chip chip--aviso">
            <Clock3 size={14} strokeWidth={1.75} aria-hidden="true" />
            Recado
          </span>
        )}
        {c.avaliacao !== undefined && (
          <span className="chip chip--info">
            <Star size={14} strokeWidth={1.75} aria-hidden="true" />
            Nota {c.avaliacao}
          </span>
        )}
        <span>{paginaLegivel(c.pagina)}</span>
      </span>
    </button>
  );
}

/* ---------- Conversa aberta ---------- */

/** Ações do topo da conversa feitas aqui: marcadas para não virarem aviso de "outra aba". */
const agirAqui = (id: string, acao: (id: string) => void) => {
  marcarAcaoLocal(id);
  acao(id);
};

function ConversaAberta({
  c,
  agora,
  vista,
  aoVoltar,
}: {
  c: Conversa;
  agora: number;
  vista: "lista" | "conversa";
  aoVoltar: () => void;
}) {
  const clienteDigitando = useDigitando(c.id, "cliente");
  const historico = useRef<HTMLDivElement>(null);
  const secao = useRef<HTMLDivElement>(null);
  const [vistas] = useState<Set<string>>(() => new Set(c.mensagens.map((m) => m.id)));
  const total = c.mensagens.length;

  // Conversa na tela (não escondida atrás da lista no celular) e aba visível = lida.
  const doCliente = ultimaDoCliente(c);
  useEffect(() => {
    if (!doCliente) return;
    const marcar = () => {
      const el = secao.current;
      if (document.visibilityState === "visible" && el && el.getClientRects().length > 0) marcarLida(c.id, doCliente);
    };
    marcar();
    document.addEventListener("visibilitychange", marcar);
    window.addEventListener("resize", marcar);
    return () => {
      document.removeEventListener("visibilitychange", marcar);
      window.removeEventListener("resize", marcar);
    };
  }, [c.id, doCliente, vista]);

  useLayoutEffect(() => {
    const el = historico.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [total, clienteDigitando]);

  const inicio = c.mensagens[0]?.em ?? c.criadaEm;
  const meta = [
    c.assunto ? nomeDaIntencao(c.assunto) : null,
    c.motivo && c.motivo !== (c.assunto && nomeDaIntencao(c.assunto)) ? c.motivo : null,
    `começou às ${hora(inicio)}`,
    c.estado === "esperando" && c.esperandoDesde && agora ? tempoNaFila(true, haQuanto(c.esperandoDesde, agora)) : null,
  ].filter(Boolean);

  return (
    <motion.div
      ref={secao}
      className="atd-conversa__corpo"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.15, ease: CURVA } }}
      exit={{ opacity: 0, transition: { duration: 0.15, ease: CURVA } }}
    >
      <header className="atd-conversa__topo">
        <div className="atd-conversa__quem">
          <button type="button" className="botao-icone atd-voltar" onClick={aoVoltar} aria-label="Voltar para a lista">
            <ArrowLeft size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <div>
            <h2 id="atd-nome" className="atd-conversa__nome">
              {nomeDe(c)}
            </h2>
            <p className="atd-conversa__meta">{meta.join(" · ")}</p>
          </div>
        </div>
        <div className="atd-conversa__acoes">
          <button
            type="button"
            className="botao botao--discreto botao--p atd-ir-dados"
            onClick={() => document.getElementById("atd-dados")?.scrollIntoView({ block: "start" })}
          >
            <User size={14} strokeWidth={1.75} aria-hidden="true" />
            Dados úteis
          </button>
          {(c.estado === "esperando" || c.estado === "robo") && (
            <button
              type="button"
              className={`botao botao--p atd-assumir-topo ${c.estado === "esperando" ? "botao--principal" : "botao--secundario"}`}
              onClick={() => agirAqui(c.id, assumir)}
            >
              Assumir
            </button>
          )}
          {c.estado === "atendendo" && (
            <button type="button" className="botao botao--secundario botao--p" onClick={() => agirAqui(c.id, devolverAoRobo)}>
              Devolver ao robô
            </button>
          )}
          {c.estado !== "encerrada" && (
            <button type="button" className="botao botao--secundario botao--p" onClick={() => agirAqui(c.id, encerrar)}>
              Encerrar
            </button>
          )}
          {c.estado === "encerrada" && (
            <span className="chip chip--neutro">
              <CheckCircle2 size={14} strokeWidth={1.75} aria-hidden="true" />
              {c.avaliacao !== undefined ? `Encerrada · nota ${c.avaliacao} de 5` : "Encerrada · sem nota ainda"}
            </span>
          )}
        </div>
      </header>

      <div className="atd-historico" ref={historico}>
        <ol className="atd-msgs" aria-label="Histórico da conversa" role="log" aria-live="polite">
          {c.mensagens.map((m) => {
            const ehNova = !vistas.has(m.id);
            return (
              <motion.li
                key={m.id}
                className="atd-msg"
                data-autor={m.autor}
                initial={ehNova ? { opacity: 0, y: 6 } : false}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: CURVA } }}
              >
                <MensagemHistorico m={m} />
              </motion.li>
            );
          })}
        </ol>
        {clienteDigitando && <p className="atd-digitando">{nomeDe(c)} está digitando…</p>}
      </div>

      <Escrever c={c} vista={vista} />
    </motion.div>
  );
}

function MensagemHistorico({ m }: { m: Mensagem }) {
  if (m.autor === "sistema") return <p className="atd-sistema">{`${m.texto} · ${hora(m.em)}`}</p>;
  const quem =
    m.autor === "cliente"
      ? "Cliente"
      : m.autor === "robo"
        ? "Robô"
        : m.autor === "nota"
          ? `Nota interna de ${m.nome ?? "equipe"} · só a equipe vê`
          : (m.nome ?? "Equipe");
  return (
    <>
      <span className="atd-msg__quem">
        {quem} · {hora(m.em)}
      </span>
      <div className="atd-balao">
        {m.texto}
        {m.livros && m.livros.length > 0 && (
          <ul className="atd-msg__livros">
            {m.livros.map((l) => (
              <li key={l.id}>
                {[l.titulo, l.autor].filter(Boolean).join(", ")}
              </li>
            ))}
          </ul>
        )}
        {m.chips && m.chips.length > 0 && (
          <div className="atd-msg__quem" style={{ marginTop: 6 }}>
            Botões: {m.chips.map((ch) => ch.rotulo).join(" · ")}
          </div>
        )}
        {m.tipo === "recado" && (
          <div className="atd-msg__quem" style={{ marginTop: 6 }}>
            Mostrou o formulário de recado
          </div>
        )}
      </div>
    </>
  );
}

/** Aviso quando o estado da conversa muda por uma ação da equipe feita em outra aba. */
function textoDaMudanca(antes: Conversa["estado"], c: Conversa): string | null {
  if (c.estado === "encerrada") return "Esta conversa foi encerrada em outra aba.";
  if (antes === "atendendo" && c.estado === "robo") return "Esta conversa foi devolvida ao robô em outra aba.";
  if (antes === "atendendo" && c.estado === "esperando") return "Esta conversa voltou para a fila em outra aba.";
  if (c.estado === "atendendo") {
    return c.atendente && c.atendente !== ATENDENTE.nome
      ? `${c.atendente} assumiu esta conversa.`
      : "Esta conversa foi assumida em outra aba.";
  }
  // robo → esperando e encerrada → robo vêm do cliente, não de outra aba.
  return null;
}

const ajustarAltura = (el: HTMLTextAreaElement | null) => {
  if (!el) return;
  el.style.height = "";
  // Escondido (lista no celular): mede de novo quando aparecer.
  if (el.scrollHeight === 0) return;
  el.style.height = `${Math.min(el.scrollHeight + 2, 160)}px`;
};

function Escrever({ c, vista }: { c: Conversa; vista: "lista" | "conversa" }) {
  // O rascunho é por conversa e sobrevive à troca de conversa e ao recarregar a aba.
  const [modo, setModo] = useState<"resposta" | "nota">(() => rascunhoDe(c.id)?.modo ?? "resposta");
  const [texto, setTexto] = useState(() => rascunhoDe(c.id)?.texto ?? "");
  const [indice, setIndice] = useState(0);
  const [erro, setErro] = useState<string | null>(null);
  const [mudanca, setMudanca] = useState<string | null>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  const ultimoSinal = useRef(0);
  const anterior = useRef({ estado: c.estado, atendente: c.atendente });

  useEffect(() => {
    guardarRascunho(c.id, { texto, modo });
  }, [c.id, texto, modo]);

  // Rascunho restaurado: o campo abre na altura certa (também quando a conversa aparece no celular).
  useLayoutEffect(() => {
    ajustarAltura(campo.current);
  }, [vista]);

  // Mudou o estado sem ter sido aqui (outra aba devolveu, encerrou ou assumiu): avisa e mantém o rascunho.
  useEffect(() => {
    const a = anterior.current;
    if (a.estado === c.estado && a.atendente === c.atendente) return;
    anterior.current = { estado: c.estado, atendente: c.atendente };
    /* eslint-disable react-hooks/set-state-in-effect -- aviso derivado de uma mudança externa */
    if (foiAcaoLocal(c.id)) setMudanca(null);
    else setMudanca(textoDaMudanca(a.estado, c));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [c]);

  const bloqueado = modo === "resposta" && c.estado !== "atendendo";

  // "/troca" no começo do campo abre as respostas prontas.
  const busca = texto.startsWith("/") && !texto.includes("\n") ? texto.slice(1).toLowerCase() : null;
  const opcoes = busca === null ? [] : RESPOSTAS_PRONTAS.filter((r) => r.atalho.startsWith(busca) || r.texto.toLowerCase().includes(busca));
  const listaAberta = busca !== null && opcoes.length > 0;
  const ativa = Math.min(indice, Math.max(0, opcoes.length - 1));
  const pendente = modo === "resposta" ? campoPendente(texto) : null;

  // Pedido mais recente que a pessoa informou (inclusive durante o atendimento humano); senão, pelo e-mail.
  const numeroPedido = c.pedidos.at(-1) ?? (c.email ? pedidosDoEmail(c.email)[0]?.numero : undefined);
  const pedido = numeroPedido !== undefined ? pedidoPorNumero(numeroPedido) : undefined;

  /** Seleciona o primeiro campo a completar, para a atendente só digitar por cima. */
  const irParaPendente = (valor: string) => {
    requestAnimationFrame(() => {
      const el = campo.current;
      if (!el) return;
      ajustarAltura(el);
      el.focus();
      const p = campoPendente(valor);
      if (p) el.setSelectionRange(p.inicio, p.fim);
      else el.setSelectionRange(el.value.length, el.value.length);
    });
  };

  const aplicar = (r: RespostaPronta) => {
    const valor = preencher(r.texto, {
      nome: c.nome,
      pedido: numeroPedido,
      rastreio: pedido?.rastreio,
      atendente: ATENDENTE.nome,
    });
    setTexto(valor);
    setIndice(0);
    setErro(null);
    irParaPendente(valor);
  };

  const escolher = (i: number) => {
    const r = opcoes[i];
    if (r) aplicar(r);
  };

  const enviar = () => {
    const limpo = texto.trim();
    if (!limpo || bloqueado) return;
    // Começa com "/": é atalho. Atalho exato vira a resposta pronta; atalho que não existe não sai.
    if (limpo.startsWith("/")) {
      const exato = /^\/(\S+)$/.exec(limpo);
      const r = exato ? respostaDoAtalho(exato[1]) : undefined;
      if (r) aplicar(r);
      else {
        const digitado = limpo.split(/\s/)[0];
        setErro(`Atalho não encontrado: ${digitado}. Digite / para ver as respostas prontas.`);
      }
      return;
    }
    const falta = modo === "resposta" ? campoPendente(limpo) : null;
    if (falta) {
      setErro(`Complete ${falta.campo} antes de enviar.`);
      irParaPendente(texto);
      return;
    }
    enviarDaEquipe(c.id, limpo, modo === "nota");
    setTexto("");
    setErro(null);
    setMudanca(null);
    // Depois de uma nota, volta para "Responder" (o próximo texto costuma ser para o cliente).
    setModo("resposta");
    if (campo.current) campo.current.style.height = "";
  };

  const teclas = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (listaAberta) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const passo = e.key === "ArrowDown" ? 1 : -1;
        setIndice((ativa + passo + opcoes.length) % opcoes.length);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        escolher(ativa);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setTexto("");
        return;
      }
    }
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      enviar();
    }
  };

  const aoDigitar = (v: string) => {
    setTexto(v);
    setIndice(0);
    setErro(null);
    ajustarAltura(campo.current);
    const t = Date.now();
    if (modo === "resposta" && c.estado === "atendendo" && t - ultimoSinal.current > 1500) {
      ultimoSinal.current = t;
      canalAtendimento.avisarDigitando(c.id, "equipe");
    }
  };

  const mostrarCampo = !bloqueado || texto !== "";

  return (
    <div className="atd-escrever" data-modo={modo}>
      <div className="atd-modos" role="group" aria-label="Tipo de mensagem">
        <button type="button" className="atd-modo" aria-pressed={modo === "resposta"} onClick={() => setModo("resposta")}>
          Responder
        </button>
        <button type="button" className="atd-modo" aria-pressed={modo === "nota"} onClick={() => setModo("nota")}>
          Nota interna
        </button>
      </div>

      <div role="status" className="atd-aviso-mudanca__regiao">
        {mudanca && (
          <div className="atd-aviso-mudanca">
            <span>
              {mudanca}
              {texto.trim() ? " Seu rascunho continua guardado aqui." : ""}
            </span>
            <button type="button" className="botao botao--discreto botao--p" onClick={() => setMudanca(null)}>
              Entendi
            </button>
          </div>
        )}
      </div>

      {bloqueado && (
        <div className="atd-bloqueado">
          <span>
            {c.estado === "encerrada"
              ? "Conversa encerrada. Se a pessoa escrever de novo, ela volta para o robô."
              : "Assuma a conversa para responder. Notas internas você já pode escrever."}
          </span>
          {c.estado !== "encerrada" && (
            <button type="button" className="botao botao--principal botao--p" onClick={() => agirAqui(c.id, assumir)}>
              Assumir
            </button>
          )}
        </div>
      )}

      {mostrarCampo && (
        <>
          <AnimatePresence>
            {listaAberta && !bloqueado && (
              <motion.ul
                id="atd-prontas"
                className="atd-prontas"
                role="listbox"
                aria-label="Respostas prontas"
                initial={{ opacity: 0, y: 4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.18, ease: CURVA } }}
                exit={{ opacity: 0, transition: SAIDA }}
              >
                {opcoes.map((r, i) => (
                  <li
                    key={r.atalho}
                    id={`atd-pronta-${r.atalho}`}
                    role="option"
                    aria-selected={i === ativa}
                    className="atd-pronta"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      escolher(i);
                    }}
                  >
                    <span className="atd-pronta__atalho">/{r.atalho}</span>
                    <span className="atd-pronta__texto">{r.texto}</span>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
          <div className="atd-escrever__linha">
            <label htmlFor="atd-campo" className="sr-only">
              {modo === "nota" ? "Nota interna" : "Resposta para o cliente"}
            </label>
            <textarea
              id="atd-campo"
              ref={campo}
              rows={1}
              value={texto}
              placeholder={modo === "nota" ? "Nota para a equipe (o cliente não vê)" : "Escreva ou digite / para respostas prontas"}
              onChange={(e) => aoDigitar(e.target.value)}
              onKeyDown={teclas}
              role="combobox"
              aria-expanded={listaAberta && !bloqueado}
              aria-controls="atd-prontas"
              aria-autocomplete="list"
              aria-activedescendant={listaAberta && !bloqueado ? `atd-pronta-${opcoes[ativa].atalho}` : undefined}
              aria-invalid={erro ? true : undefined}
              aria-describedby={erro ? "atd-erro" : pendente ? "atd-pendente" : undefined}
            />
            <button
              type="button"
              className="botao botao--principal"
              onClick={enviar}
              disabled={!texto.trim() || listaAberta || bloqueado}
              aria-label={modo === "nota" ? "Salvar nota" : "Enviar"}
            >
              <SendHorizontal size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
          {erro ? (
            <p id="atd-erro" className="atd-escrever__erro" role="alert">
              {erro}
            </p>
          ) : pendente ? (
            <p id="atd-pendente" className="atd-escrever__pendente">
              Falta completar <mark>{pendente.campo}</mark> antes de enviar.{" "}
              <button type="button" className="atd-link" onClick={() => irParaPendente(texto)}>
                Ir para o campo
              </button>
            </p>
          ) : (
            !bloqueado && (
              <p className="atd-escrever__dica">Enter envia · Shift + Enter quebra a linha · / abre respostas prontas</p>
            )
          )}
        </>
      )}
    </div>
  );
}

/* ---------- Dados úteis ---------- */

function DadosUteis({ c }: { c: Conversa }) {
  const numeros = new Set(c.pedidos);
  if (c.email) for (const p of pedidosDoEmail(c.email)) numeros.add(p.numero);
  const pedidosDela = [...numeros].map(pedidoPorNumero).filter((p) => p !== undefined);

  return (
    <aside id="atd-dados" className="cartao atd-dados entra" style={{ "--i": 3 } as CSSProperties} aria-label="Dados úteis">
      <div className="atd-dados__bloco">
        <h3 className="atd-dados__titulo">Contato</h3>
        <dl className="atd-dados__dl">
          <div>
            <dt>Nome</dt>
            <dd>{nomeDe(c)}</dd>
          </div>
          {c.whatsapp && (
            <div>
              <dt>WhatsApp</dt>
              <dd>{c.whatsapp}</dd>
            </div>
          )}
          {c.email && (
            <div>
              <dt>E-mail</dt>
              <dd>{c.email}</dd>
            </div>
          )}
          <div>
            <dt>Página</dt>
            <dd>{paginaLegivel(c.pagina)}</dd>
          </div>
          {c.avaliacao !== undefined && (
            <div>
              <dt>Nota</dt>
              <dd className="atd-estrelas">{c.avaliacao} de 5</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="atd-dados__bloco">
        <h3 className="atd-dados__titulo">Pedidos</h3>
        {pedidosDela.length === 0 ? (
          <p className="texto-3">Nenhum pedido informado ainda.</p>
        ) : (
          pedidosDela.map((p) => (
            <div key={p.numero} className="atd-pedido">
              <div className="atd-pedido__linha">
                <Link href="/dashboard/pedidos" className="link-pedido">
                  #{p.numero}
                </Link>
                <ChipSituacao situacao={p.situacao} />
              </div>
              <span className="texto-2">{titulosDoPedido(p).join(", ")}</span>
              <span className="texto-3">
                {p.cliente} · {p.envio}
                {p.rastreio ? ` · ${p.rastreio}` : ""}
              </span>
            </div>
          ))
        )}
      </div>

      <div className="atd-dados__bloco">
        <h3 className="atd-dados__titulo">Livros que viu</h3>
        {c.livrosVistos.length === 0 ? (
          <p className="texto-3">Nenhuma ficha aberta nesta visita.</p>
        ) : (
          <ul className="atd-lista-simples">
            {c.livrosVistos.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
