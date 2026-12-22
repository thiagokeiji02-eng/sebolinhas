// Ações sobre uma conversa. As do site passam pelo canal do site; as do dashboard, pelo canal da tela
// Atendimento (que, sem a equipe no chat, só tem as conversas de exemplo).

import { adicionarProcuraSe, type ResultadoProcura } from "@/lib/procuramSe";
import { formatarWhatsapp } from "@/lib/whatsapp";
import { canalAtendimento, canalSite } from "./canal";
import { carregarCatalogoSac } from "./catalogo";
import { ATENDENTE, LIMITE_MENSAGEM } from "./config";
import { PRONTA, R } from "./intencoes";
import { boasVindas, detectar, lerNaFila, mensagem, responder, type Entrada, type Resultado } from "./robo";
import { idNovo, mascararSensiveis } from "./texto";
import type { Conversa, Mensagem } from "./tipos";

const anexar = (c: Conversa, ...ms: Mensagem[]): Conversa => ({ ...c, mensagens: [...c.mensagens, ...ms] });

/** Espera a promessa por no máximo `ms`; passado o tempo, segue com `reserva`. */
function noMaximo<T>(promessa: Promise<T>, ms: number, reserva: T): Promise<T> {
  return new Promise((resolver) => {
    const t = window.setTimeout(() => resolver(reserva), ms);
    promessa.then(
      (v) => {
        window.clearTimeout(t);
        resolver(v);
      },
      () => {
        window.clearTimeout(t);
        resolver(reserva);
      },
    );
  });
}

/* ---------- Site ---------- */

/** livrosVistos: os livros que a pessoa abriu nesta visita antes de abrir o chat (só desta conversa). */
export function novaConversa(pagina: string, livrosVistos: string[] = []): Conversa {
  const agora = Date.now();
  const c: Conversa = {
    id: idNovo("c"),
    criadaEm: agora,
    atualizadaEm: agora,
    estado: "robo",
    prioridade: "normal",
    pedidos: [],
    livrosVistos: livrosVistos.slice(-12),
    pagina,
    mensagens: [boasVindas()],
    robo: { contexto: { tipo: "nada" }, naoEntendeu: 0, naoResolveu: 0 },
  };
  canalSite.criar(c);
  return c;
}

/**
 * A pessoa mandou uma mensagem. Grava na hora (já mascarada) e devolve
 * o que o robô deve fazer depois do "digitando".
 */
export function enviarDoCliente(id: string, entrada: Entrada, pagina: string) {
  const { texto, cartao, cpf } = mascararSensiveis(entrada.texto.slice(0, LIMITE_MENSAGEM));
  canalSite.atualizar(id, (c) => anexar({ ...c, pagina }, mensagem({ autor: "cliente", texto })));
  const avisos: Mensagem[] = [];
  if (cartao) avisos.push(mensagem({ autor: "robo", texto: R.cartao }));
  if (cpf) avisos.push(mensagem({ autor: "robo", texto: R.cpf }));
  return { ...entrada, texto, avisos };
}

/** O que dizer depois de tentar gravar o pedido de aviso (só confirma o que chegou à loja). */
function respostaDoAviso(resultado: ResultadoProcura | "demorou", livro: string, whatsapp: string) {
  const pronta = PRONTA.aviso(livro);
  switch (resultado) {
    case "enviado":
      return { autor: "robo" as const, texto: R.avisarCombinado(livro, formatarWhatsapp(whatsapp)) };
    case "demorou":
      return { autor: "robo" as const, texto: R.avisarDemorou, contato: pronta };
    case "na-fila":
      return { autor: "robo" as const, texto: R.avisarNaFila, contato: pronta };
    case "limite":
      return { autor: "robo" as const, texto: R.avisarLimite, contato: pronta };
    default:
      return { autor: "robo" as const, texto: R.avisarErro, contato: pronta };
  }
}

/**
 * Pedidos de aviso desta página: o mesmo livro com o mesmo WhatsApp vai uma vez só. Enquanto o primeiro
 * envio não termina, pedir de novo espera por ele, em vez de mandar outro.
 */
const avisosEmAndamento = new Map<string, Promise<ResultadoProcura>>();
const avisosEnviados = new Set<string>();
/** Já responderam "está lento" e vão confirmar sozinhos quando o envio terminar. */
const avisosAtrasados = new Set<string>();

function enviarAviso(livro: string, whatsapp: string): { chave: string; envio: Promise<ResultadoProcura> } {
  const chave = `${livro.trim().toLowerCase()}|${whatsapp}`;
  if (avisosEnviados.has(chave)) return { chave, envio: Promise.resolve("enviado") };
  let envio = avisosEmAndamento.get(chave);
  if (!envio) {
    envio = adicionarProcuraSe({ livro, whatsapp }).catch((): ResultadoProcura => "erro");
    avisosEmAndamento.set(chave, envio);
    void envio.then((resultado) => {
      avisosEmAndamento.delete(chave);
      if (resultado === "enviado") avisosEnviados.add(chave);
    });
  }
  return { chave, envio };
}

/**
 * Roda o robô sobre a versão mais nova da conversa e grava a resposta. Quando precisa do acervo, espera
 * ele abrir; quando a pessoa pede o aviso, espera o pedido chegar à loja antes de confirmar.
 * Devolve true se o robô disse algo.
 */
export async function responderComRobo(
  id: string,
  entrada: Entrada & { avisos: Mensagem[] },
  /** Resposta ao que ficou sem retorno (semResposta): não fala se outra aba já respondeu. */
  { soSeSemResposta = false } = {},
): Promise<boolean> {
  const c = canalSite.obter(id);
  if (!c) return false;

  // Equipe na conversa (só com EQUIPE_NO_CHAT): o robô não responde, mas lê (prioridade, pedidos,
  // e-mail) e, na fila, confirma o recebimento de vez em quando.
  if (c.estado === "esperando" || c.estado === "atendendo") {
    let falou = false;
    canalSite.atualizar(id, (atual) => {
      const { conversa, confirmacao } = lerNaFila(anexar(atual, ...entrada.avisos), entrada.texto);
      falou = entrada.avisos.length > 0 || !!confirmacao;
      return confirmacao ? anexar(conversa, mensagem(confirmacao, 1)) : conversa;
    });
    return falou;
  }
  // Mandou cartão ou CPF sem pedir nada além disso: o aviso basta, sem contar como "não entendi".
  if (entrada.avisos.length > 0 && detectar(entrada.texto).length === 0) {
    canalSite.atualizar(id, (atual) => anexar(atual, ...entrada.avisos));
    return true;
  }

  let r: Resultado = responder(c, entrada);
  if (r.semAcervo) {
    await noMaximo(carregarCatalogoSac(), 8000, undefined);
    r = responder(canalSite.obter(id) ?? c, entrada, true);
  }
  const respostas = [...r.respostas];
  if (r.avisar) {
    const { livro, whatsapp } = r.avisar;
    const { chave, envio } = enviarAviso(livro, whatsapp);
    // O mesmo pedido já está a caminho e vai confirmar sozinho: não espera nem confirma duas vezes.
    const resultado = avisosAtrasados.has(chave)
      ? "demorou"
      : await noMaximo<ResultadoProcura | "demorou">(envio, 12_000, "demorou");
    respostas.push(respostaDoAviso(resultado, livro, whatsapp));
    // Demorou, mas chegou depois: confirma na mesma conversa.
    if (resultado === "demorou" && !avisosAtrasados.has(chave)) {
      avisosAtrasados.add(chave);
      void envio.then((final) => {
        avisosAtrasados.delete(chave);
        if (final !== "enviado" || !canalSite.obter(id)) return;
        canalSite.atualizar(id, (atual) =>
          anexar(atual, mensagem({ autor: "robo", texto: R.avisarChegouDepois(livro, formatarWhatsapp(whatsapp)) })),
        );
      });
    }
  }

  let falou = true;
  canalSite.atualizar(id, (atual) => {
    if (soSeSemResposta && atual.mensagens.at(-1)?.autor !== "cliente") {
      falou = false;
      return atual;
    }
    // A equipe entrou enquanto o robô esperava: ele não fala por cima.
    if (atual.estado !== c.estado) return anexar(atual, ...entrada.avisos);
    const conversa = { ...r.conversa, mensagens: atual.mensagens, livrosVistos: atual.livrosVistos, pagina: atual.pagina };
    return anexar(conversa, ...entrada.avisos, ...respostas.map((m, i) => mensagem(m, i)));
  });
  return falou && respostas.length + entrada.avisos.length > 0;
}

/** A página recarregou antes da resposta? Devolve o que a pessoa escreveu por último e ficou sem retorno. */
export function semResposta(id: string): string | null {
  const c = canalSite.obter(id);
  if (!c || c.estado !== "robo") return null;
  const finais: string[] = [];
  for (let i = c.mensagens.length - 1; i >= 0 && c.mensagens[i].autor === "cliente"; i--) finais.unshift(c.mensagens[i].texto);
  return finais.length > 0 ? finais.join("\n") : null;
}

export function deixarRecado(id: string, dados: { nome: string; whatsapp: string; mensagem: string }) {
  canalSite.atualizar(id, (c) =>
    anexar(
      { ...c, nome: dados.nome, whatsapp: dados.whatsapp, foraDoHorario: true, estado: c.estado === "robo" ? "esperando" : c.estado, esperandoDesde: c.esperandoDesde ?? Date.now() },
      mensagem({ autor: "cliente", texto: `Recado: ${dados.mensagem}\nNome: ${dados.nome} · WhatsApp: ${dados.whatsapp}` }),
      mensagem({ autor: "robo", texto: R.recadoRecebido }, 1),
    ),
  );
}

/**
 * Nota de 1 a 5. Vai para o histórico (avaliacoes), que não se apaga quando a conversa reabre.
 * pergunta: id da mensagem "Como foi o atendimento?" respondida (cada pergunta vale uma nota).
 */
export function avaliar(id: string, nota: number, pergunta?: string) {
  canalSite.atualizar(id, (c) => {
    if (pergunta && c.avaliacoes?.some((a) => a.pergunta === pergunta)) return c;
    return anexar(
      { ...c, avaliacao: nota, avaliacoes: [...(c.avaliacoes ?? []), { nota, em: Date.now(), pergunta }] },
      mensagem({ autor: "cliente", texto: `Nota ${nota} de 5` }),
      mensagem({ autor: "robo", texto: R.avaliou }, 1),
    );
  });
}

/**
 * O horário acabou com a pessoa na fila: oferece o recado.
 * Pode ser chamada por várias abas: só age uma vez.
 */
export function avisarForaDoHorario(id: string) {
  canalSite.atualizar(id, (c) => {
    if (c.estado !== "esperando" || c.foraDoHorario) return c;
    return anexar({ ...c, foraDoHorario: true }, mensagem({ autor: "robo", tipo: "recado", texto: R.virouFora }));
  });
}

export function registrarLivroVisto(id: string, titulo: string) {
  canalSite.atualizar(id, (c) =>
    c.livrosVistos.includes(titulo) ? c : { ...c, livrosVistos: [...c.livrosVistos, titulo].slice(-12) },
  );
}

/* ---------- Dashboard ---------- */

export function assumir(id: string) {
  canalAtendimento.atualizar(id, (c) =>
    anexar(
      { ...c, estado: "atendendo", atendente: ATENDENTE.nome, robo: { ...c.robo, contexto: { tipo: "nada" } } },
      mensagem({ autor: "sistema", tipo: "entrou", nome: ATENDENTE.nome, texto: `${ATENDENTE.nome} entrou na conversa` }),
    ),
  );
}

export function enviarDaEquipe(id: string, texto: string, nota: boolean) {
  canalAtendimento.atualizar(id, (c) =>
    anexar(c, mensagem({ autor: nota ? "nota" : "equipe", nome: ATENDENTE.nome, texto: texto.slice(0, 4000) })),
  );
}

export function devolverAoRobo(id: string) {
  canalAtendimento.atualizar(id, (c) =>
    anexar(
      {
        ...c,
        estado: "robo",
        atendente: undefined,
        esperandoDesde: undefined,
        prioridade: "normal",
        robo: { contexto: { tipo: "nada" }, naoEntendeu: 0, naoResolveu: 0 },
      },
      // Registro só para a equipe (nota interna); o cliente vê apenas a frase do robô.
      mensagem({ autor: "nota", nome: ATENDENTE.nome, texto: "Devolveu a conversa ao robô." }),
      mensagem({ autor: "robo", texto: R.voltouRobo }, 1),
    ),
  );
}

export function encerrar(id: string) {
  canalAtendimento.atualizar(id, (c) =>
    anexar(
      { ...c, estado: "encerrada", esperandoDesde: undefined },
      mensagem({ autor: "sistema", texto: "Conversa encerrada" }),
      mensagem({ autor: "robo", tipo: "avaliacao", texto: R.encerrou }, 1),
    ),
  );
}
