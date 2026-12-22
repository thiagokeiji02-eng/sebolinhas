// Conversas de exemplo da tela Atendimento do dashboard (demonstração da equipe no chat). Só a tela
// Atendimento as cria, e num canal à parte: nunca aparecem no chat de quem visita a loja.
// Os horários são relativos ao momento em que foram criadas.

import { canalAtendimento } from "./canal";
import { ATENDENTE, EQUIPE_NO_CHAT } from "./config";
import { ATALHOS, PRONTA, R } from "./intencoes";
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
      pedidos: [1054],
      livrosVistos: ["Livro de exemplo 4"],
      pagina: "/",
      esperandoDesde: agora - 6 * MIN,
      atualizadaEm: agora - 6 * MIN,
      mensagens: [
        m(9, { autor: "robo", texto: R.boasVindas, chips: ATALHOS }),
        m(7, { autor: "cliente", texto: "Meu pedido 1054 não chegou. Paguei no domingo e até agora nada. Um absurdo, era presente de Natal." }),
        m(7, { autor: "robo", texto: R.reclamacaoDentro }),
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
        m(3, { autor: "robo", texto: R.passouDentro }),
        m(2, { autor: "cliente", texto: "Sou de Campinas, são uns 40 livros de romance e alguns infantis." }),
        m(2, { autor: "robo", texto: R.naFila }),
      ],
    },
    // 3. Com o robô: perguntou de frete e recebeu o botão para falar com a loja.
    {
      ...base("ex-frete", 3),
      estado: "robo",
      assunto: "frete",
      pagina: "/",
      livrosVistos: ["Livro de exemplo 7"],
      atualizadaEm: agora - 1 * MIN,
      robo: { contexto: { tipo: "contato", pronta: PRONTA.frete("80010-000") }, naoEntendeu: 0, naoResolveu: 0 },
      mensagens: [
        m(3, { autor: "robo", texto: R.boasVindas, chips: ATALHOS }),
        m(2, { autor: "cliente", texto: "quanto tempo demora pra chegar em curitiba?" }),
        m(2, { autor: "robo", texto: R.frete, contato: PRONTA.frete(null) }),
        m(1, { autor: "cliente", texto: "80010-000" }),
        m(1, { autor: "robo", texto: R.freteCep("80010-000"), contato: PRONTA.frete("80010-000") }),
      ],
    },
    // 4. Encerrada: troca resolvida pela Ana, com nota 5.
    {
      ...base("ex-troca", 26 * 60),
      estado: "encerrada",
      assunto: "troca",
      motivo: "Troca ou devolução (sempre com a equipe)",
      nome: "Otávio Reis",
      pedidos: [1050],
      atendente: ATENDENTE.nome,
      avaliacao: 5,
      atualizadaEm: agora - 25 * 60 * MIN,
      mensagens: [
        m(26 * 60, { autor: "robo", texto: R.boasVindas, chips: ATALHOS }),
        m(26 * 60, { autor: "cliente", texto: "Trocas e devoluções" }),
        m(26 * 60, { autor: "robo", texto: R.passouDentro }),
        m(26 * 60 - 1, { autor: "cliente", texto: "Pedido 1050. A capa veio com um rasgo que não estava na descrição." }),
        m(26 * 60 - 5, { autor: "sistema", texto: `${ATENDENTE.nome} entrou na conversa`, nome: ATENDENTE.nome, tipo: "entrou" }),
        m(26 * 60 - 5, { autor: "equipe", nome: ATENDENTE.nome, texto: "Oi, Otávio! Sinto muito. Vou te chamar no WhatsApp para combinar a devolução." }),
        m(26 * 60 - 4, { autor: "nota", nome: ATENDENTE.nome, texto: "O rasgo não estava na descrição. Devolução combinada pelo WhatsApp." }),
        m(26 * 60 - 3, { autor: "cliente", texto: "Combinado. Obrigado!" }),
        m(25 * 60, { autor: "sistema", texto: "Conversa encerrada" }),
        m(25 * 60, { autor: "robo", texto: R.encerrou, tipo: "avaliacao" }),
        m(25 * 60, { autor: "cliente", texto: "Nota 5 de 5" }),
      ],
    },
    // 5. Encerrada: resolvida só pelo robô.
    {
      ...base("ex-pagamento", 50 * 60),
      estado: "encerrada",
      assunto: "pagamento",
      atualizadaEm: agora - 50 * 60 * MIN,
      mensagens: [
        m(50 * 60, { autor: "robo", texto: R.boasVindas, chips: ATALHOS }),
        m(50 * 60, { autor: "cliente", texto: "como faço pra pagar?" }),
        m(50 * 60, { autor: "robo", texto: R.pagamento }),
        m(50 * 60, { autor: "robo", texto: R.resolveu, chips: [{ rotulo: "Sim", valor: "sim" }, { rotulo: "Não", valor: "nao" }] }),
        m(50 * 60, { autor: "cliente", texto: "sim, valeu" }),
        m(50 * 60, { autor: "robo", texto: R.resolveuSim }),
        m(50 * 60, { autor: "sistema", texto: "Conversa encerrada" }),
      ],
    },
  ];
}

/** Cria as conversas de exemplo na tela Atendimento, se ainda não houver nenhuma (só sem a equipe no chat). */
export function prepararExemplos() {
  if (EQUIPE_NO_CHAT || typeof window === "undefined") return;
  if (canalAtendimento.listar().length > 0) return;
  for (const c of conversasDeExemplo()) canalAtendimento.criar(c);
}
