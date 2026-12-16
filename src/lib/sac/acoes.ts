// Ações sobre uma conversa, usadas pelo site e pelo dashboard. Todas passam pelo canal.

import { canalAtendimento } from "./canal";
import { ATENDENTE, LIMITE_MENSAGEM } from "./config";
import { R } from "./intencoes";
import { boasVindas, detectar, lerNaFila, mensagem, responder, type Entrada } from "./robo";
import { idNovo, mascararSensiveis } from "./texto";
import type { Conversa, Mensagem } from "./tipos";

const anexar = (c: Conversa, ...ms: Mensagem[]): Conversa => ({ ...c, mensagens: [...c.mensagens, ...ms] });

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
  canalAtendimento.criar(c);
  return c;
}

/**
 * A pessoa mandou uma mensagem. Grava na hora (já mascarada) e devolve
 * o que o robô deve fazer depois do "digitando".
 */
export function enviarDoCliente(id: string, entrada: Entrada, pagina: string) {
  const { texto, cartao, cpf } = mascararSensiveis(entrada.texto.slice(0, LIMITE_MENSAGEM));
  canalAtendimento.atualizar(id, (c) => anexar({ ...c, pagina }, mensagem({ autor: "cliente", texto })));
  const avisos: Mensagem[] = [];
  if (cartao) avisos.push(mensagem({ autor: "robo", texto: R.cartao }));
  if (cpf) avisos.push(mensagem({ autor: "robo", texto: R.cpf }));
  return { ...entrada, texto, avisos };
}

/** Roda o robô sobre a versão mais nova da conversa. Devolve true se ele disse algo. */
export function responderComRobo(id: string, entrada: Entrada & { avisos: Mensagem[] }): boolean {
  let falou = false;
  canalAtendimento.atualizar(id, (c) => {
    const comAvisos = anexar(c, ...entrada.avisos);
    // Equipe na conversa: o robô não responde, mas lê (prioridade, pedidos, e-mail) e,
    // na fila, confirma o recebimento de vez em quando.
    if (c.estado === "esperando" || c.estado === "atendendo") {
      const { conversa, confirmacao } = lerNaFila(comAvisos, entrada.texto);
      falou = entrada.avisos.length > 0 || !!confirmacao;
      return confirmacao ? anexar(conversa, mensagem(confirmacao, 1)) : conversa;
    }
    // Mandou cartão ou CPF sem pedir nada além disso: o aviso basta, sem contar como "não entendi".
    if (entrada.avisos.length > 0 && detectar(entrada.texto).length === 0) {
      falou = true;
      return comAvisos;
    }
    const { respostas, conversa } = responder(comAvisos, entrada);
    falou = respostas.length + entrada.avisos.length > 0;
    return anexar(conversa, ...respostas.map((r, i) => mensagem(r, i)));
  });
  return falou;
}

export function deixarRecado(id: string, dados: { nome: string; whatsapp: string; mensagem: string }) {
  canalAtendimento.atualizar(id, (c) =>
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
  canalAtendimento.atualizar(id, (c) => {
    if (pergunta && c.avaliacoes?.some((a) => a.pergunta === pergunta)) return c;
    return anexar(
      { ...c, avaliacao: nota, avaliacoes: [...(c.avaliacoes ?? []), { nota, em: Date.now(), pergunta }] },
      mensagem({ autor: "cliente", texto: `Nota ${nota} de 5` }),
      mensagem({ autor: "robo", texto: R.avaliou }, 1),
    );
  });
}

/**
 * O horário acabou com a pessoa na fila: tira a promessa de "até 10 minutos" e oferece o recado.
 * Pode ser chamada por várias abas: só age uma vez.
 */
export function avisarForaDoHorario(id: string) {
  canalAtendimento.atualizar(id, (c) => {
    if (c.estado !== "esperando" || c.foraDoHorario) return c;
    const mensagens = c.mensagens.map((m) =>
      m.autor !== "robo"
        ? m
        : m.texto === R.passouDentro
          ? { ...m, texto: R.passouDentroSemPrazo }
          : { ...m, texto: m.texto.replace(/ ?Normalmente respondemos em até 10 minutos\./, "") },
    );
    return anexar({ ...c, mensagens, foraDoHorario: true }, mensagem({ autor: "robo", tipo: "recado", texto: R.virouFora }));
  });
}

export function registrarLivroVisto(id: string, titulo: string) {
  canalAtendimento.atualizar(id, (c) =>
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
