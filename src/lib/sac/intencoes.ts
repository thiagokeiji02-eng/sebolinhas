// Assuntos do robô (seção 7.3 da proposta): gatilhos e respostas.
// Para ensinar o robô, edite só este arquivo:
//   - gatilhos: palavras sem acento e em minúsculas; "*" no fim = radical (rastre* pega rastrear,
//     rastreio…); expressões com espaço valem como frase. Erros de digitação comuns já são aceitos.
//   - respostas: o texto que a pessoa lê.
// A lógica (quando perguntar de novo, quando chamar a equipe) fica em robo.ts.

import { HORARIO_TEXTO } from "./config";
import type { IntencaoId } from "./tipos";

export type Intencao = {
  id: IntencaoId;
  /** Nome curto, usado nos botões e na caixa do dashboard. */
  nome: string;
  gatilhos: string[];
};

export const INTENCOES: Intencao[] = [
  {
    id: "pedido",
    nome: "Pedido",
    gatilhos: ["pedido*", "compra", "comprei", "rastre*", "cade", "chegou", "chega", "codigo", "encomenda chegou", "nao recebi", "nao chegou", "minha compra"],
  },
  {
    id: "frete",
    nome: "Prazo e frete",
    gatilhos: ["frete", "entrega", "entregam", "prazo", "quanto tempo", "envio", "enviam", "correios", "cep", "sedex", "pac"],
  },
  {
    id: "troca",
    nome: "Trocas e devoluções",
    gatilhos: ["troca", "trocar", "devolver", "devolucao", "devolve", "defeito", "veio errado", "livro errado", "veio rasgado", "chegou rasgado", "danificado"],
  },
  {
    id: "estado",
    nome: "Estado do livro",
    gatilhos: ["estado", "conservacao", "conservado", "amarelado*", "rasgado", "grifado", "grifos", "dedicatoria", "marcas de uso", "foto do livro", "mais fotos"],
  },
  {
    id: "livro",
    nome: "Procuro um livro",
    gatilhos: ["procuro", "procurando", "tem o livro", "voces tem", "vcs tem", "tem livro", "tem algum", "autor", "titulo", "algum livro", "quero um livro", "livro do", "livro da", "livros de"],
  },
  {
    id: "pagamento",
    nome: "Pagamento",
    gatilhos: ["pix", "cartao", "boleto", "parcel*", "pagamento", "pagar", "paguei", "cobranca", "cobrado", "estorno", "reembolso"],
  },
  {
    id: "vender",
    nome: "Vender ou doar livros",
    gatilhos: ["vender", "vendo meus", "comprar meus livros", "compram livros", "voces compram", "doar", "doacao", "avaliar livros", "avaliacao dos livros", "meus livros usados"],
  },
  {
    id: "retirada",
    nome: "Retirada e endereço",
    gatilhos: ["retirar", "retirada", "buscar", "endereco", "loja fisica", "onde fica", "onde voces ficam", "pessoalmente"],
  },
  {
    id: "reserva",
    nome: "Reserva",
    gatilhos: ["reservar", "reserva", "guardar", "guarda pra mim", "segurar", "segura pra mim", "separar pra mim"],
  },
  {
    id: "elogio",
    nome: "Elogio",
    gatilhos: ["obrigado", "obrigada", "obg", "amei", "adorei", "otimo atendimento", "maravilhoso", "parabens"],
  },
  {
    id: "reclamacao",
    nome: "Reclamação",
    gatilhos: ["absurdo", "pessimo", "nunca mais", "reclame aqui", "reclameaqui", "procon", "advogado", "processar", "vergonha", "palhacada", "descaso", "enganad*", "golpe", "merda", "porra", "caralho", "lixo", "ridiculo"],
  },
  {
    id: "humano",
    nome: "Falar com uma pessoa",
    gatilhos: ["atendente", "humano", "pessoa", "operador", "suporte", "gerente", "supervisor", "alguem de verdade", "alguem real", "pessoa de verdade", "pessoa real", "falar com uma pessoa", "falar com alguem", "falar com voces", "quero uma pessoa", "atendimento humano"],
  },
];

export const nomeDaIntencao = (id: IntencaoId) => INTENCOES.find((i) => i.id === id)?.nome ?? id;

/** Atalhos da primeira mensagem (7.2), na ordem do documento. */
export const ATALHOS: { rotulo: string; valor: string }[] = [
  { rotulo: "Meu pedido", valor: "assunto:pedido" },
  { rotulo: "Prazo e frete", valor: "assunto:frete" },
  { rotulo: "Trocas e devoluções", valor: "assunto:troca" },
  { rotulo: "Procuro um livro", valor: "assunto:livro" },
  { rotulo: "Quero vender livros", valor: "assunto:vender" },
  { rotulo: "Falar com uma pessoa", valor: "assunto:humano" },
];

/** Problemas de pagamento que sempre vão para a equipe (7.3). */
export const PROBLEMA_PAGAMENTO = ["dobro", "duplicad*", "duas vezes", "estorn*", "reembols*", "nao confirm*", "nao caiu", "nao foi confirmado", "cobrado errado", "cobranca indevida", "descontad*"];

/** A pessoa diz que não recebeu o pedido (7.4, regra 6). */
export const NAO_RECEBI = ["nao recebi", "nao chegou", "nunca chegou", "ainda nao chegou", "nao veio"];

/** Livro raro ou encomenda (7.3, "Procuro um livro"). */
export const LIVRO_RARO = ["raro", "rara", "encomenda", "encomendar", "esgotado", "preciso muito", "qualquer preco"];

/** Pedido de exceção na reserva. */
export const EXCECAO_RESERVA = ["excecao", "so hoje", "ate amanha", "ate sexta", "por favor", "pode segurar", "pode guardar", "segura", "guarda"];

export const SIM = ["sim", "s", "ss", "resolveu", "resolvido", "isso", "ok", "certo", "valeu", "beleza", "blz", "claro", "pode", "quero", "obrigado", "obrigada", "obg", "show", "perfeito", "ajudou"];
export const NAO = ["nao", "n", "nada", "ainda nao", "nao resolveu", "nem", "negativo", "nope"];

/* ---------- Respostas ---------- */

export const R = {
  boasVindas:
    "Oi! Aqui é a sebolinhas. Posso te ajudar com pedidos, entrega, trocas ou a achar um livro. Sobre o que você quer falar?",
  privacidade: "Guardamos esta conversa para te atender melhor.",
  privacidadeDetalhe:
    "A conversa fica guardada por 12 meses e depois é apagada. Você pode pedir para apagar antes, é só escrever aqui. Nunca pedimos senha, número de cartão ou CPF completo.",

  pedidoPergunta:
    "Me passa o número do pedido (por exemplo, 1052) ou o e-mail usado na compra, que eu olho para você.",
  pedidoDeNovo: "Não achei um número de pedido nem um e-mail nessa mensagem. Pode mandar só o número?",
  pedidoNaoAchei: (ref: string) => `Não achei o pedido ${ref} aqui.`,

  fretePergunta:
    "Enviamos pelos Correios para todo o Brasil: PAC (mais em conta) ou SEDEX (mais rápido). Também dá para escolher retirada. Me passa seu CEP que eu estimo o prazo e o valor.",
  freteDeNovo: "Não encontrei um CEP nessa mensagem. Ele tem 8 números, assim: 01310-100.",
  freteSemEntrega: (cep: string) => `Para o CEP ${cep} os Correios não fazem entrega comum.`,

  trocaDeNovo:
    "Para a equipe seguir com a troca, me passa o número do pedido (por exemplo, 1052) ou conta o que aconteceu com o livro.",
  troca:
    "Você pode trocar ou devolver em até 7 dias depois de receber, com o livro no mesmo estado em que chegou. Me passa o número do pedido e conta o que aconteceu. A foto você manda para a pessoa da equipe, que vai seguir com você.",

  trocaComPedido: (n: number) =>
    `Você pode trocar ou devolver em até 7 dias depois de receber, com o livro no mesmo estado em que chegou. Anotei o pedido #${n}. Me conta o que aconteceu? A foto você manda para a pessoa da equipe, que vai seguir com você.`,

  estado:
    "Cada livro tem o estado descrito na ficha: Ótimo (quase sem marcas de uso), Bom (marcas leves, como páginas amareladas ou cantos gastos) e Regular (marcas visíveis, como grifos ou lombada vincada, mas tudo legível). Dedicatórias e nomes de antigos donos sempre aparecem na descrição. Quer ver uma foto a mais de algum livro?",

  livroPergunta: "Me diz o título, o autor ou o tipo de livro que você procura.",
  livroAchei: "Achei estes no acervo:",
  livroCategoria: "Não achei pelo título, mas separei a prateleira desse assunto para você:",
  livroNaoAchei:
    "Não achei esse livro no acervo agora. Quer que eu te avise pelo WhatsApp quando ele chegar?",
  avisarPergunta: "Me passa seu WhatsApp com DDD, que eu te aviso quando ele chegar.",
  avisarCombinado: "Combinado! Assim que ele chegar, te avisamos pelo WhatsApp.",
  avisarSemNumero: "Não reconheci o número. Pode mandar com DDD, assim: (11) 98765-4321?",
  avisarNao: "Tudo bem. Se quiser, me diz outro título ou autor.",

  pagamento:
    "Aceitamos Pix (aprovado na hora), cartão de crédito em até 3x sem juros e boleto (vence em 2 dias úteis). O livro fica garantido para você assim que o pagamento é confirmado.",

  vender:
    "Que bom que você pensou na gente! Avaliamos cada livro pelo estado, pela edição e pela procura, e pagamos por Pix. Para começar, me conta a cidade e mais ou menos quantos livros são. As fotos você manda para a pessoa da equipe, que vai seguir com você.",

  retirada:
    "Não temos loja aberta ao público, mas dá para retirar o pedido sem pagar frete: escolha “Retirada” ao fechar a compra. A retirada é na Vila Mariana, em São Paulo (o endereço completo vai no e-mail do pedido), de seg. a sex., das 9h às 18h, depois que avisarmos que o livro está separado.",

  reserva:
    "Como cada livro é um exemplar único, ele só fica garantido depois do pagamento. No Pix, ele sai do acervo na hora e fica separado para você.",

  elogio: "Que bom ler isso! Obrigado pelo carinho. Se precisar de mais alguma coisa, é só chamar.",

  /** Reclamação dentro do horário: uma mensagem só (sem "vou chamar" + "chamei"). */
  reclamacaoDentro:
    "Sinto muito por isso. Chamei alguém da equipe para cuidar do seu caso com prioridade. Normalmente respondemos em até 10 minutos.",
  /** Reclamação fora do horário: vem antes do texto do recado. */
  reclamacaoFora: "Sinto muito por isso. Seu caso vai com prioridade para a equipe.",
  /** Emoji bravo sozinho (reclamação leve): pergunta antes de chamar alguém. */
  emojiBravo: "Poxa, sinto muito. Me conta o que aconteceu? Se preferir, chamo alguém da equipe.",
  /** Outro emoji sozinho (joinha, coração…): não conta como "não entendi". */
  emojiOutro: "Se precisar de alguma coisa, é só escrever.",

  cumprimento: "Oi! Sobre o que você quer falar? Pode escrever do seu jeito ou escolher um assunto:",
  naoEntendi:
    "Não entendi bem. Pode escrever de outro jeito? Se preferir, escolha um destes assuntos:",
  escolher: (a: string, b: string) => `Você quer falar sobre ${a} ou sobre ${b}? Qual dos dois?`,

  resolveu: "Isso resolveu?",
  resolveuSim: "Que bom! Se precisar de mais alguma coisa, é só escrever.",
  resolveuNao: "Poxa. Me conta com outras palavras o que ficou faltando, que eu tento de novo.",

  passouDentro:
    "Chamei alguém da equipe. Normalmente respondemos em até 10 minutos. Pode ficar à vontade: se você fechar o site, a conversa continua aqui quando voltar.",
  /** A mesma mensagem, sem a promessa de prazo, quando o horário acaba com a pessoa na fila. */
  passouDentroSemPrazo:
    "Chamei alguém da equipe. Pode ficar à vontade: se você fechar o site, a conversa continua aqui quando voltar.",
  /** O horário acabou com a pessoa esperando. Vem com o formulário de recado. */
  virouFora: `Nosso horário de atendimento acabou (${HORARIO_TEXTO}), então a resposta pode ficar para o próximo horário. Se preferir, deixe seu nome e WhatsApp que respondemos por lá.`,
  /** Na fila: confirmação curta, no máximo uma vez a cada 3 minutos. */
  naFila: "Recebi, já está com a equipe.",
  passouFora: `Agora estamos fora do horário (${HORARIO_TEXTO}). Deixe seu nome e um WhatsApp, que respondemos no próximo horário de atendimento.`,
  recadoRecebido: "Recebemos seu recado. Respondemos pelo WhatsApp no próximo horário de atendimento.",

  cartao:
    "Escondi o número do cartão que você mandou. Por segurança, nunca envie dados de cartão pelo chat: a gente nunca pede isso por aqui.",
  cpf: "Escondi o CPF da sua mensagem. Não precisamos dele aqui no chat.",

  encerrou: "A conversa foi encerrada. Como foi o atendimento?",
  avaliou: "Obrigado pela nota! Se precisar, é só escrever de novo por aqui.",
  voltouRobo: "Se precisar de mais alguma coisa, é só escrever.",
};
