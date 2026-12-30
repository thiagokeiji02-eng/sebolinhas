// Assuntos do robô (seção 7.3 da proposta): gatilhos e respostas.
// Para ensinar o robô, edite só este arquivo:
//   - gatilhos: palavras sem acento e em minúsculas; "*" no fim = radical (rastre* pega rastrear,
//     rastreio…); expressões com espaço valem como frase. Erros de digitação comuns já são aceitos, e
//     abreviações viram a palavra inteira antes de comparar ("vcs" → "voces", "pra" → "para").
//   - respostas: o texto que a pessoa lê. Só o que é verdade hoje: na dúvida, leve ao WhatsApp da loja.
// A lógica (quando perguntar de novo, quando levar ao WhatsApp) fica em robo.ts.

import { MINUTOS_RESERVA, PAGAMENTO_ONLINE, PARCELAS_MAXIMAS, RETIRADA } from "@/data/loja";
import { CONTATO, EQUIPE_NO_CHAT, HORARIO_TEXTO } from "./config";
import { cortar, palavras } from "./texto";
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
    gatilhos: ["pedido*", "comprei", "minha compra", "fiz uma compra", "rastre*", "cade", "onde esta meu", "chegou", "chega", "minha encomenda", "encomenda chegou", "nao recebi", "nunca recebi", "nao chegou", "atrasad*", "atraso", "atrasou", "demorando", "esperando", "nao entregaram"],
  },
  {
    id: "frete",
    nome: "Prazo e frete",
    gatilhos: ["frete", "entrega", "entregam", "prazo", "quanto tempo", "envio", "enviam", "mandam para", "manda para", "demora", "correios", "cep", "sedex", "pac"],
  },
  {
    id: "troca",
    nome: "Trocas e devoluções",
    gatilhos: ["troca", "trocar", "devolver", "devolucao", "devolve", "cancelar", "cancelamento", "desistir", "desisti", "arrependi", "defeito", "veio errado", "livro errado", "veio rasgado", "chegou rasgado", "danificado", "estragado", "mofado", "faltando pagina*", "pagina* faltando", "molhad*", "veio outro", "falta pagina*", "faltam pagina*"],
  },
  {
    id: "estado",
    nome: "Estado do livro",
    gatilhos: ["estado", "conservacao", "conservado", "amarelado*", "rasgado", "grifado", "grifos", "dedicatoria", "marcas de uso", "novo ou usado", "novos ou usados", "sao usados", "sao novos", "usado", "usados", "usada", "usadas", "foto", "fotos", "capa", "capas", "imagem", "ilustracao", "previa"],
  },
  {
    id: "preco",
    nome: "Preço a combinar",
    gatilhos: ["a combinar", "acombinar", "sem preco", "nao tem preco"],
  },
  {
    id: "livro",
    nome: "Procuro um livro",
    gatilhos: ["procuro", "procurando", "em busca", "tem o livro", "tem livro", "tem livros", "tem algum", "autor", "titulo", "saga", "colecao", "algum livro", "quero um livro", "quero o livro", "quero comprar", "queria comprar", "livro do", "livro da", "livro de", "livro sobre", "livros do", "livros da", "livros de", "livros sobre", "me avisa", "me avise", "me avisem", "avisa quando", "avise quando"],
  },
  {
    id: "pagamento",
    nome: "Pagamento",
    gatilhos: ["pix", "cartao", "boleto", "parcel*", "pagamento", "pagar", "paguei", "como pago", "onde pago", "cobranca", "cobrado", "estorno", "reembolso", "meu dinheiro", "dinheiro de volta", "como compro", "como comprar", "para comprar", "como funciona", "fazer pedido", "fazer um pedido", "fazer uma compra"],
  },
  {
    id: "vender",
    nome: "Vender ou doar livros",
    gatilhos: ["vender", "vendo meus", "comprar meus livros", "compram livro", "compram livros", "compra livros", "voces compram", "voce compra", "doar", "doacao", "avaliar livros", "avaliacao dos livros", "meus livros usados", "trocam livros", "aceitam livros"],
  },
  {
    id: "retirada",
    nome: "Retirada e endereço",
    gatilhos: ["retirar", "retirada", "retiro", "buscar", "endereco", "loja fisica", "onde fica", "onde ficam", "voces ficam", "de onde voces", "sao de onde", "de onde sao", "que cidade", "qual cidade", "pessoalmente", "horario*", "que horas", "abrem", "aberto*"],
  },
  {
    id: "reserva",
    nome: "Reserva",
    gatilhos: ["reservar", "reserva", "reservado*", "guardar", "guarda para mim", "segurar", "segura para mim", "separar para mim", "separa para mim"],
  },
  {
    id: "confianca",
    nome: "Sobre a loja",
    gatilhos: ["e golpe", "ser golpe", "golpe ou", "e fraude", "e fake", "e confiavel", "confiavel", "confiaveis", "confiar", "de confianca", "e seguro", "e segura", "site seguro", "compra segura", "seguro comprar", "existe mesmo", "quem sao voces", "que e sebo", "que e um sebo"],
  },
  {
    id: "elogio",
    nome: "Elogio",
    gatilhos: ["obrigado", "obrigada", "obg", "amei", "adorei", "otimo atendimento", "maravilhoso", "parabens"],
  },
  {
    id: "reclamacao",
    nome: "Reclamação",
    gatilhos: ["absurdo", "pessimo", "horrivel", "nunca mais", "reclame aqui", "reclameaqui", "procon", "advogado", "processar", "vergonha", "palhacada", "descaso", "ninguem responde", "nao respondem", "enganad*", "enganacao", "golpe", "golpista*", "fraude", "roubaram", "ladr*", "merda", "porra", "caralho", "bosta", "pqp", "fdp", "vtnc", "vsf", "tnc", "lixo", "ridiculo"],
  },
  {
    id: "humano",
    nome: "Falar com uma pessoa",
    gatilhos: ["atendente", "humano", "operador", "suporte", "gerente", "supervisor", "alguem de verdade", "alguem real", "pessoa de verdade", "pessoa real", "falar com", "quero uma pessoa", "tem alguem", "alguem ai", "me liga", "um robo", "e robo", "um bot", "e bot", "horario de atendimento", "horas voces atendem"],
  },
  // O chat não sabe responder e não adianta perguntar de novo. Só vale quando não há outro assunto.
  {
    id: "outro",
    nome: "Outro assunto",
    gatilhos: ["desconto*", "cupom", "cupons", "promocao", "promocoes", "garantia", "atacado", "parceria", "nota fiscal", "cnpj", "encomenda", "encomendar", "embrulh*"],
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

/** Problemas de pagamento que só gente resolve (7.3). */
export const PROBLEMA_PAGAMENTO = ["dobro", "duplicad*", "duas vezes", "estorn*", "reembols*", "meu dinheiro", "dinheiro de volta", "nao confirm*", "nao caiu", "nao foi confirmado", "recusad*", "nao consigo pagar", "cobrado errado", "cobranca indevida", "descontad*"];

/** Já pagou, ou contestou a compra: a dúvida é sobre o pedido dela, e não sobre como pagar. */
export const JA_PAGOU = ["paguei", "falta pagar", "contestei", "contestacao", "contestado"];

/** Procura o link ou a página do pedido. */
export const LINK_DO_PEDIDO = ["link", "pagina do pedido", "pagina do meu pedido", "abrir o pedido", "abrir meu pedido"];

/** A pessoa diz que não recebeu o pedido (7.4, regra 6). */
/** Perguntas de estado com resposta própria: "o livro é usado?" e "a capa é essa mesmo?". */
export const PERGUNTA_USADO = ["usado", "usados", "usada", "usadas", "novo ou usado", "novos ou usados", "sao novos"];
export const PERGUNTA_FOTO = ["foto", "fotos", "capa", "capas", "imagem", "ilustracao", "previa"];

export const NAO_RECEBI = ["nao recebi", "nunca recebi", "nao chegou", "nunca chegou", "nao veio", "nao entregaram", "atrasad*", "atraso", "atrasou", "demorando", "esperando"];

/** Livro que chegou com problema: vai para a loja, não para a regra dos 7 dias. */
export const DEFEITO = ["defeito*", "veio errado", "livro errado", "veio outro", "rasgad*", "molhad*", "estragad*", "danificad*", "mofad*", "faltando pagina*", "pagina* faltando", "falta pagina*", "faltam pagina*"];

/** Pede o contato da loja, sem dizer o assunto ("vocês têm WhatsApp?"). */
export const PEDE_CONTATO = ["whatsapp", "whats", "wpp", "zap", "telefone", "contato", "instagram", "insta", "email", "e mail"];

export const SIM = ["sim", "s", "ss", "resolveu", "resolvido", "isso", "ok", "certo", "certeza", "valeu", "beleza", "blz", "claro", "pode", "quero", "por favor", "entendi", "obrigado", "obrigada", "obg", "show", "perfeito", "ajudou"];
export const NAO = ["nao", "nada", "ainda nao", "nao resolveu", "nem", "negativo", "nope"];

/** Em resposta a uma pergunta do robô, em poucas palavras: a pessoa não quer seguir com ela. */
export const DESISTE = ["nao", "nada", "nenhum", "sei la", "deixa", "esquece", "depois"];

/* ---------- Respostas ---------- */

/** No WhatsApp a mensagem já vai escrita; no Instagram, a pessoa escreve. */
const VAI_ESCRITA = CONTATO === "WhatsApp";

export const R = {
  boasVindas:
    "Oi! Aqui é o atendimento automático do Seboreando. Ajudo a achar um livro e tiro dúvidas de entrega, pagamento e trocas. Sobre o que você quer falar?",
  privacidade: "Esta conversa fica só neste navegador.",
  privacidadeDetalhe:
    "Ela não vai para a loja e some se você limpar os dados do site. O que a gente recebe é só o pedido de aviso, se você fizer um: o nome do livro e o seu WhatsApp. Aqui no chat, nunca pedimos senha, número de cartão ou CPF.",

  pedido: (codigo: string | null, naoRecebeu: boolean, link = false) =>
    [
      naoRecebeu && "Sinto muito pela espera.",
      link && PAGAMENTO_ONLINE && "O link do seu pedido também vai nos e-mails que mandamos sobre ele.",
      `Eu ainda não consigo ver pedidos por aqui. No ${CONTATO} a gente confere para você.`,
      codigo && (VAI_ESCRITA ? `O ${codigo} já vai na mensagem.` : `Mande o ${codigo} por lá.`),
    ]
      .filter(Boolean)
      .join(" "),

  frete: PAGAMENTO_ONLINE
    ? `Enviamos pelos Correios para todo o Brasil. O valor e o prazo dependem do CEP e aparecem quando você fecha a compra, antes de pagar. Se preferir, a retirada em ${RETIRADA.cidade} é grátis.`
    : `Enviamos pelos Correios para todo o Brasil. O valor e o prazo dependem do CEP, e a gente confirma os dois pelo ${CONTATO}, antes de fechar o pedido. Se preferir, a retirada em ${RETIRADA.cidade} é grátis.`,
  freteCep: (cep: string) =>
    PAGAMENTO_ONLINE
      ? `Eu não calculo frete por aqui. O valor e o prazo para o CEP ${cep} aparecem quando você fecha a compra, antes de pagar.`
      : `Eu não calculo frete por aqui. O valor e o prazo para o CEP ${cep} a gente confirma pelo ${CONTATO}.`,

  defeito: `Sinto muito pelo problema com o livro. Para a gente ver isso com você, chame no ${CONTATO}.`,
  troca: `Em compra pela internet, você pode desistir em até 7 dias depois de receber o livro. Para combinar uma troca ou devolução, fale com a gente no ${CONTATO}.`,

  estado: `São livros usados, e o estado de cada um está na página dele. Enquanto o exemplar não tem foto, a capa do site é só uma ilustração. Quer saber mais sobre algum? Pergunte para a gente no ${CONTATO}.`,

  livroPergunta: "Me diz o título, o autor, a saga ou o tipo de livro que você procura.",
  livroAchei: (quantos: number) => (quantos === 1 ? "Achei este no acervo:" : "Achei estes no acervo:"),
  livroReservado: (quantos: number) =>
    quantos === 1 ? "Achei, mas está reservado por enquanto:" : "Achei, mas estão reservados por enquanto:",
  livroParecidos: (nome: string) => `Não achei “${nome}”. Estes são os mais parecidos que temos:`,
  usado: "Sim. Todos os livros do Seboreando são usados, e cada exemplar é único. O estado de cada um vem escrito na página do livro.",
  fotos: "Parte dos livros já tem fotos do próprio exemplar na página dele, e dá para ampliar. Nos outros, a capa é uma ilustração provisória até a foto chegar. O estado de cada livro vem escrito na página dele.",
  preco: `“A combinar” quer dizer que o preço desse livro ainda não foi definido. Para saber, pergunte para a gente no ${CONTATO}.`,
  livroNaoAchei: (nome: string) => `Não achei “${nome}” no acervo agora. Quer que a gente te avise pelo WhatsApp se chegar?`,
  avisarParecidos: (nome: string) => `Se não for nenhum destes, quer que a gente te avise pelo WhatsApp se chegar “${nome}”?`,
  avisarReservado: "Quer que a gente te avise pelo WhatsApp se ficar disponível de novo?",
  avisarPergunta: (nome: string) =>
    `Me passa seu WhatsApp com DDD. Vou anotar “${nome}” com o seu número, só para a gente te avisar.`,
  avisarCombinado: (nome: string, numero: string) => `Anotado! Se chegar “${nome}”, a gente te chama no ${numero}.`,
  /** O pedido ficou na fila do navegador: AtendimentoSite reenvia na próxima visita. */
  avisarNaFila: `Estou sem conexão com a loja, e seu pedido ainda não chegou lá. Ele ficou guardado neste navegador e vai sozinho quando você voltar ao site. Para garantir, mande pelo ${CONTATO}.`,
  avisarLimite: `Recebemos muitos pedidos de aviso em pouco tempo, e o seu não entrou. Para a gente anotar, mande pelo ${CONTATO}.`,
  avisarErro: `Não consegui anotar seu pedido agora. Mande para a gente pelo ${CONTATO}.`,
  avisarDemorou: `A conexão com a loja está lenta, e ainda não sei se seu pedido chegou lá. Se chegar, eu aviso aqui. Para garantir, mande pelo ${CONTATO}.`,
  avisarChegouDepois: (nome: string, numero: string) => `Pronto, consegui anotar. Se chegar “${nome}”, a gente te chama no ${numero}.`,
  avisarSemNumero: "Não reconheci o número. Pode mandar com DDD, assim: (11) 98765-4321?",
  avisarNao: "Tudo bem. Se quiser, me diz outro título ou autor.",
  acervoFora: `Não consegui abrir o acervo agora. Tente de novo daqui a pouco ou pergunte para a gente no ${CONTATO}.`,

  pagamento: PAGAMENTO_ONLINE
    ? `Dá para pagar com Pix, cartão em até ${PARCELAS_MAXIMAS}x (os juros são de quem compra) ou saldo do Mercado Pago. Os livros ficam separados por ${MINUTOS_RESERVA} minutos enquanto você paga.`
    : `Hoje a compra é fechada pelo ${CONTATO}. Ponha os livros na sacola e mande a lista para a gente: por lá, confirmamos se estão disponíveis, o frete e o pagamento.`,
  semBoleto: "Não aceitamos boleto.",
  problemaPagamento: `Sinto muito pelo transtorno. Cobrança e dinheiro de volta, quem resolve é a gente, no ${CONTATO}.`,

  vender: `Que bom que você pensou na gente! Hoje os livros do Seboreando saem do nosso acervo pessoal, e não compramos livros pelo site. Se quiser conversar sobre os seus, chame no ${CONTATO}.`,

  retirada: `O Seboreando é um sebo online. Dá para retirar seu pedido sem pagar frete em ${RETIRADA.cidade}: ${RETIRADA.endereco}. É em ${RETIRADA.horario.toLowerCase()}, combinado antes pelo ${CONTATO}.`,

  reserva: PAGAMENTO_ONLINE
    ? `Cada livro é um exemplar único, e pôr na sacola ainda não reserva. Ele fica separado por ${MINUTOS_RESERVA} minutos quando você vai para o pagamento.`
    : `Cada livro é um exemplar único, e pôr na sacola ainda não reserva. Ele fica separado quando a gente confirma o pedido pelo ${CONTATO}.`,

  confianca: `O Seboreando é um sebo online tocado por duas pessoas, com livros usados do acervo pessoal delas. Antes de comprar, você pode conversar com a gente no ${CONTATO}${VAI_ESCRITA ? " ou conhecer o @seboreando no Instagram" : ", no perfil @seboreando"}. Aqui no chat, nunca pedimos senha, cartão ou CPF.`,

  elogio: "Que bom ler isso! Obrigado pelo carinho. Se precisar de mais alguma coisa, é só chamar.",

  reclamacao: `Sinto muito por isso. Aqui quem responde é o atendimento automático, e quem pode resolver é a gente, no ${CONTATO}.`,
  humano: `Aqui quem responde é o atendimento automático. Para falar com uma pessoa do Seboreando, chame no ${CONTATO}.`,
  outro: `Isso eu não sei responder. Pergunte para a gente no ${CONTATO}.`,
  /** A pessoa continuou contando o caso depois que o botão apareceu. */
  juntei: VAI_ESCRITA
    ? "Juntei isso à mensagem. Agora é só chamar a gente no WhatsApp."
    : "Conte isso para a gente no Instagram, que por lá conseguimos ajudar.",

  /** Emoji bravo sozinho (reclamação leve). */
  emojiBravo: EQUIPE_NO_CHAT
    ? "Poxa, sinto muito. Me conta o que aconteceu? Se preferir, chamo alguém da equipe."
    : `Poxa, sinto muito. Me conta o que aconteceu? Se preferir, fale com a gente no ${CONTATO}.`,
  /** Outro emoji sozinho (joinha, coração…) ou um "ok": não conta como "não entendi". */
  emojiOutro: "Se precisar de alguma coisa, é só escrever.",

  cumprimento: "Oi! Sobre o que você quer falar? Pode escrever do seu jeito ou escolher um assunto:",
  naoEntendi:
    "Não entendi bem. Pode escrever de outro jeito? Se preferir, escolha um destes assuntos:",
  naoEntendiDeNovo: `Ainda não entendi. Aqui quem responde é o atendimento automático: no ${CONTATO} você fala com a gente.`,
  escolher: (a: string, b: string) => `Você quer falar sobre ${a} ou sobre ${b}? Qual dos dois?`,

  resolveu: "Isso resolveu?",
  resolveuSim: "Que bom! Se precisar de mais alguma coisa, é só escrever.",
  resolveuNao: "Poxa. Me conta com outras palavras o que ficou faltando, que eu tento de novo.",
  naoResolveu: `Poxa, então é melhor falar com a gente. Chame no ${CONTATO}.`,

  /* Com a equipe no chat (EQUIPE_NO_CHAT): fila, recado e nota. */
  passouDentro:
    "Chamei alguém da equipe. Pode ficar à vontade: se você fechar o site, a conversa continua aqui quando voltar.",
  /** Reclamação dentro do horário: uma mensagem só (sem "vou chamar" + "chamei"). */
  reclamacaoDentro: "Sinto muito por isso. Chamei alguém da equipe para cuidar do seu caso com prioridade.",
  /** Reclamação fora do horário: vem antes do texto do recado. */
  reclamacaoFora: "Sinto muito por isso. Seu caso vai com prioridade para a equipe.",
  /** O horário acabou com a pessoa esperando. Vem com o formulário de recado. */
  virouFora: `Nosso horário de atendimento acabou (${HORARIO_TEXTO}), então a resposta pode ficar para o próximo horário. Se preferir, deixe seu nome e WhatsApp que respondemos por lá.`,
  /** Na fila: confirmação curta, no máximo uma vez a cada 3 minutos. */
  naFila: "Recebi, já está com a equipe.",
  passouFora: `Agora estamos fora do horário (${HORARIO_TEXTO}). Deixe seu nome e um WhatsApp, que respondemos no próximo horário de atendimento.`,
  recadoRecebido: "Recebemos seu recado. Respondemos pelo WhatsApp no próximo horário de atendimento.",
  encerrou: "A conversa foi encerrada. Como foi o atendimento?",
  avaliou: "Obrigado pela nota! Se precisar, é só escrever de novo por aqui.",
  voltouRobo: "Se precisar de mais alguma coisa, é só escrever.",

  cartao:
    "Escondi o número do cartão que você mandou. Por segurança, nunca envie dados de cartão pelo chat: a gente nunca pede isso por aqui.",
  cpf: "Escondi o CPF da sua mensagem. Não precisamos dele aqui no chat.",
};

/* ---------- Mensagem pronta para a loja ---------- */

const doPedido = (codigo: string | null) => (codigo ? ` do pedido ${codigo}` : "");

/** O que já vai escrito quando a pessoa toca em "Chamar no WhatsApp". */
export const PRONTA = {
  oi: "Oi, Seboreando! Vim pelo chat do site.",
  pedido: (codigo: string | null) => `Oi, Seboreando! Queria saber do meu pedido${codigo ? ` ${codigo}` : ""}.`,
  frete: (cep: string | null) => `Oi, Seboreando! Queria saber o frete${cep ? ` para o CEP ${cep}` : ""}.`,
  troca: (codigo: string | null) => `Oi, Seboreando! Queria combinar uma troca ou devolução${doPedido(codigo)}.`,
  defeito: (codigo: string | null) => `Oi, Seboreando! Meu livro${doPedido(codigo)} chegou com problema.`,
  estado: "Oi, Seboreando! Queria saber mais sobre o estado de um livro.",
  preco: "Oi, Seboreando! Queria saber o preço de um livro que está “A combinar”.",
  livro: (nome: string) => `Oi, Seboreando! Vocês têm “${nome}”?`,
  aviso: (nome: string) => `Oi, Seboreando! Podem me avisar quando tiverem “${nome}”?`,
  vender: "Oi, Seboreando! Queria conversar sobre uns livros que tenho.",
  /** assunto: o nome do último assunto da conversa, se houver. */
  humano: (assunto?: string) =>
    `Oi, Seboreando! Vim pelo chat do site e queria falar com vocês${assunto ? ` sobre ${assunto}` : ""}.`,
};

/** Põe na mensagem pronta o que a pessoa escreveu no chat. */
export const citar = (pronta: string, fala: string) => cortar(`${pronta}\n“${fala.trim()}”`, 700);

/** O mesmo, só quando a fala conta mais do que a frase pronta já diz ("quero trocar" não conta). */
export const citarSeContar = (pronta: string, fala = "") => (palavras(fala).length > 5 ? citar(pronta, fala) : pronta);
