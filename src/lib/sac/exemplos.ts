// Conversas de exemplo do protótipo, criadas na primeira vez que o canal abre neste navegador.
// Os horários são relativos ao momento em que foram criadas.

import { ATENDENTE } from "./config";
import { ATALHOS, R } from "./intencoes";
import type { Conversa, Mensagem } from "./tipos";

const MIN = 60_000;

export function conversasDeExemplo(): Conversa[] {
  const agora = Date.now();
  let n = 0;
  const m = (minAtras: number, dados: Omit<Mensagem, "id" | "em">): Mensagem => ({
    id: `ex-${++n}`,
    em: agora - minAtras * MIN,
    ...dados,
  });
  const base = (id: string, minAtras: number): Omit<Conversa, "estado" | "mensagens"> => ({
    id,
    criadaEm: agora - minAtras * MIN,
    atualizadaEm: agora - minAtras * MIN,
    prioridade: "normal",
    pedidos: [],
    livrosVistos: [],
    pagina: "/",
    robo: { contexto: { tipo: "nada" }, naoEntendeu: 0, naoResolveu: 0 },
  });

  return [
    // 1. Reclamação de pedido atrasado: entra no topo de "Aguardando vocês".
    {
      ...base("ex-helena", 9),
      estado: "esperando",
      prioridade: "alta",
      assunto: "reclamacao",
      motivo: "Reclamação",
      nome: "Helena Duarte",
      email: "helena.duarte@exemplo.com",
      pedidos: [1054],
      livrosVistos: ["Livro de exemplo 4"],
      pagina: "/",
      esperandoDesde: agora - 6 * MIN,
      atualizadaEm: agora - 6 * MIN,
      mensagens: [
        m(9, { autor: "robo", texto: R.boasVindas, chips: ATALHOS }),
        m(8, { autor: "cliente", texto: "Meu pedido" }),
        m(8, { autor: "robo", texto: R.pedidoPergunta }),
        m(7, { autor: "cliente", texto: "1054" }),
        m(7, {
          autor: "robo",
          texto: "O pedido #1054 foi pago em 13/12 e ainda não foi postado. Ele está mais demorado do que deveria.",
        }),
        m(6, { autor: "cliente", texto: "Paguei no domingo e até agora nada. Um absurdo, era presente de Natal." }),
        m(6, { autor: "robo", texto: R.reclamacaoDentro }),
      ],
    },
    // 2. Quer vender livros: sempre humano.
    {
      ...base("ex-vender", 4),
      estado: "esperando",
      assunto: "vender",
      motivo: "Quer vender ou doar livros (sempre com a equipe)",
      pagina: "/",
      esperandoDesde: agora - 2 * MIN,
      atualizadaEm: agora - 2 * MIN,
      mensagens: [
        m(4, { autor: "robo", texto: R.boasVindas, chips: ATALHOS }),
        m(3, { autor: "cliente", texto: "Quero vender livros" }),
        m(3, { autor: "robo", texto: R.vender }),
        m(2, { autor: "cliente", texto: "Sou de Campinas, são uns 40 livros de romance e alguns infantis." }),
        m(2, { autor: "robo", texto: R.passouDentro }),
      ],
    },
    // 3. Com o robô: perguntou de frete e está vendo o prazo.
    {
      ...base("ex-frete", 3),
      estado: "robo",
      assunto: "frete",
      pagina: "/",
      livrosVistos: ["Livro de exemplo 7"],
      atualizadaEm: agora - 1 * MIN,
      robo: { contexto: { tipo: "resolveu", assunto: "frete" }, naoEntendeu: 0, naoResolveu: 0 },
      mensagens: [
        m(3, { autor: "robo", texto: R.boasVindas, chips: ATALHOS }),
        m(2, { autor: "cliente", texto: "quanto tempo demora pra chegar em curitiba?" }),
        m(2, { autor: "robo", texto: R.fretePergunta }),
        m(1, { autor: "cliente", texto: "80010-000" }),
        m(1, {
          autor: "robo",
          texto: "Para o CEP 80010-000: PAC de 5 a 7 dias úteis, por volta de R$ 23; SEDEX de 2 a 4 dias úteis, por volta de R$ 33. O valor exato aparece na sacola, antes de pagar.",
        }),
        m(1, { autor: "robo", texto: R.resolveu, chips: [{ rotulo: "Sim", valor: "sim" }, { rotulo: "Não", valor: "nao" }] }),
      ],
    },
    // 4. Encerrada: troca resolvida pela Ana, com nota 5.
    {
      ...base("ex-troca", 26 * 60),
      estado: "encerrada",
      assunto: "troca",
      motivo: "Troca ou devolução (sempre com a equipe)",
      nome: "Otávio Reis",
      email: "otavio.reis@exemplo.com",
      pedidos: [1050],
      atendente: ATENDENTE.nome,
      avaliacao: 5,
      atualizadaEm: agora - 25 * 60 * MIN,
      mensagens: [
        m(26 * 60, { autor: "robo", texto: R.boasVindas, chips: ATALHOS }),
        m(26 * 60, { autor: "cliente", texto: "Trocas e devoluções" }),
        m(26 * 60, { autor: "robo", texto: R.troca }),
        m(26 * 60 - 1, { autor: "cliente", texto: "Pedido 1050. A capa veio com um rasgo que não estava na foto." }),
        m(26 * 60 - 1, { autor: "robo", texto: R.passouDentro }),
        m(26 * 60 - 5, { autor: "sistema", texto: `${ATENDENTE.nome} entrou na conversa`, nome: ATENDENTE.nome, tipo: "entrou" }),
        m(26 * 60 - 5, { autor: "equipe", nome: ATENDENTE.nome, texto: "Oi, Otávio! Sinto muito. Pode me mandar uma foto do rasgo pelo e-mail do pedido? Já deixo a devolução aprovada." }),
        m(26 * 60 - 4, { autor: "nota", nome: ATENDENTE.nome, texto: "Conferi a foto do anúncio: o rasgo não aparecia. Devolução aprovada, estornar no Pix." }),
        m(26 * 60 - 3, { autor: "cliente", texto: "Mandei agora. Obrigado!" }),
        m(25 * 60, { autor: "sistema", texto: "Conversa encerrada" }),
        m(25 * 60, { autor: "robo", texto: R.encerrou, tipo: "avaliacao" }),
        m(25 * 60, { autor: "cliente", texto: "Nota 5 de 5" }),
      ],
    },
    // 5. Encerrada: resolvida só pelo robô.
    {
      ...base("ex-rastreio", 50 * 60),
      estado: "encerrada",
      assunto: "pedido",
      email: "beatriz.sa@exemplo.com",
      pedidos: [1052],
      atualizadaEm: agora - 50 * 60 * MIN,
      mensagens: [
        m(50 * 60, { autor: "robo", texto: R.boasVindas, chips: ATALHOS }),
        m(50 * 60, { autor: "cliente", texto: "cade meu pedido? beatriz.sa@exemplo.com" }),
        m(50 * 60, {
          autor: "robo",
          texto: "Seu pedido #1052 foi enviado em 11/12 pelos Correios (SEDEX). Código: QB 481 772 615 BR.",
        }),
        m(50 * 60, { autor: "robo", texto: R.resolveu, chips: [{ rotulo: "Sim", valor: "sim" }, { rotulo: "Não", valor: "nao" }] }),
        m(50 * 60, { autor: "cliente", texto: "sim, valeu" }),
        m(50 * 60, { autor: "robo", texto: R.resolveuSim }),
        m(50 * 60, { autor: "sistema", texto: "Conversa encerrada" }),
      ],
    },
  ];
}
