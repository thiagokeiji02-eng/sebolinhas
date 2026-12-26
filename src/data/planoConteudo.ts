// Textos da página "Categorias de conteúdo" (/dashboard/conteudo/plano): com quem a sebolinhas
// fala e qual é a intenção de cada postagem. Aprovado pelo Thiago em docs/proposta-plano-conteudo.md.
// Não tem datas: o cronograma continua na tela Conteúdo.

export type CategoriaConteudoId = "emocionar" | "curiosidade" | "indicar" | "conversar" | "confianca" | "vender";

export type CategoriaConteudo = {
  id: CategoriaConteudoId;
  nome: string;
  /** O que a gente quer que aconteça hoje, na lista de escolha rápida. */
  objetivo: string;
  intencao: string;
  /** O que a pessoa termina pensando. */
  pensamento: string;
  quando: string;
  /** Primeira frase de exemplo para o avatar principal. */
  gancho: string;
  formatos: string;
  quadro: string;
  convite: string;
  sinal: string;
  exemplos: string[];
};

export const LINHA_EDITORIAL = {
  frase: "A gente conta o que o livro faz sentir.",
  apoio: "Todo conteúdo parte daí. A categoria diz o que esse sentimento precisa provocar naquele dia.",
};

export const AVATAR_PRINCIPAL = {
  nome: "A nostálgica das sagas",
  perfil: [
    {
      rotulo: "Quem é",
      texto: "Tem de 21 a 28 anos. Cresceu com as sagas e hoje divide o dia entre trabalho, estudo e celular.",
    },
    { rotulo: "O que sente", texto: "Saudade de quando um livro fazia perder o sono." },
    { rotulo: "O que quer", texto: "Voltar a um mundo em que já morou e ter a coleção na estante." },
    {
      rotulo: "Onde a gente encontra",
      texto: "Jogos Vorazes, Percy Jackson, Harry Potter, Os Instrumentos Mortais, A Seleção, Crepúsculo e Fallen.",
    },
  ],
  travas: [
    {
      trava: "E se vier rasgado ou riscado?",
      resposta: "Mostrar o estado de cada livro com honestidade, sem esconder marca.",
    },
    { trava: "Vou comprar e deixar parado.", resposta: "Convidar para um capítulo, não para uma meta." },
    {
      trava: "Nunca ouvi falar dessa loja.",
      resposta: "Explicar como funciona, do pedido à entrega, e responder toda pergunta.",
    },
  ],
};

export const AVATARES_APOIO = [
  {
    nome: "A romântica",
    texto: "Chora com filme e livro e marca a amiga. Chega por Diário de uma Paixão, A Culpa é das Estrelas e Um Dia.",
  },
  {
    nome: "Quem parou de ler",
    texto: "Lia muito e a rotina engoliu. Chega por filmes que já viu e por livros leves, como Melancia.",
  },
];

export const DIVISAO_AVATARES =
  "De cada 10 conteúdos, 6 falam com a nostálgica das sagas, 2 com a romântica e 2 com quem parou de ler.";

export const CATEGORIAS_CONTEUDO: CategoriaConteudo[] = [
  {
    id: "emocionar",
    nome: "Emocionar",
    objetivo: "Ser descoberta por gente nova",
    intencao: "Fazer a pessoa sentir algo antes de pensar em comprar.",
    pensamento: "Isso mexeu comigo.",
    quando: "Queremos ser lembrados e alcançar gente nova.",
    gancho: "Você tinha 11 anos e esperava uma carta que nunca chegou.",
    formatos: "Vídeo narrado, carrossel de história, frase de livro",
    quadro: "Primeira página",
    convite: "Nenhum, ou só “marque quem precisa ver”",
    sinal: "Compartilhamentos",
    exemplos: ["O Natal contado por O Caçador de Pipas", "O vídeo Feliz Natal", "A frase de O Pequeno Príncipe"],
  },
  {
    id: "curiosidade",
    nome: "Despertar curiosidade",
    objetivo: "Mostrar que o livro vai além do filme",
    intencao: "Mostrar que o livro guarda algo que a pessoa ainda não sabe.",
    pensamento: "Preciso descobrir o resto.",
    quando: "Existe um filme famoso, um segredo ou um fato pouco conhecido.",
    gancho: "A ideia de Jogos Vorazes nasceu trocando de canal.",
    formatos: "Vídeo que revela aos poucos, encontro às cegas",
    quadro: "Você viu o filme?",
    convite: "“O livro te conta”",
    sinal: "Vídeo assistido até o fim",
    exemplos: ["Diário de uma Paixão, o livro e o filme", "Encontro às cegas com Morte Súbita"],
  },
  {
    id: "indicar",
    nome: "Indicar",
    objetivo: "Ajudar alguém a escolher o que ler",
    intencao: "Ajudar quem quer ler e não sabe por onde começar.",
    pensamento: "Esse é para mim.",
    quando: "Há uma ocasião ou um sentimento em comum, como férias ou saudade.",
    gancho: "Qual saga reler quando a vida adulta cansa.",
    formatos: "Carrossel com 3 a 5 livros, ranking",
    quadro: "Livro para o que você sente",
    convite: "“Guarde para quando precisar”",
    sinal: "Vezes em que foi salvo",
    exemplos: ["Livros leves para a praia", "Ranking do Nicholas Sparks"],
  },
  {
    id: "conversar",
    nome: "Conversar",
    objetivo: "Ouvir quem já nos segue",
    intencao: "Ouvir o leitor e criar laço com ele.",
    pensamento: "Aqui tem gente como eu.",
    quando: "Queremos conhecer o público e aproximar quem já nos segue.",
    gancho: "Qual saga você nunca terminou?",
    formatos: "Pergunta em carrossel, enquete e caixinha nos stories",
    quadro: "Pergunta da estante",
    convite: "“Conta para a gente”",
    sinal: "Comentários e respostas",
    exemplos: ["Que livro marcou um momento da sua vida?", "Quantos livros você leu em 2026?"],
  },
  {
    id: "confianca",
    nome: "Dar confiança",
    objetivo: "Mostrar que dá para comprar sem medo",
    intencao: "Tirar o medo de comprar um livro usado de uma loja que ainda não se conhece.",
    pensamento: "Posso comprar aqui.",
    quando: "Alguém pergunta se é seguro, ou logo antes de um conteúdo de venda.",
    gancho: "O que “bom estado” quer dizer por aqui.",
    formatos: "Carrossel explicativo, perguntas nos stories",
    quadro: "Sem susto",
    convite: "“Pergunte o que quiser”",
    sinal: "Perguntas e conversas iniciadas",
    exemplos: [],
  },
  {
    id: "vender",
    nome: "Vender",
    objetivo: "Levar um livro para a casa de alguém",
    intencao: "Apresentar um livro ou uma coleção que está à venda.",
    pensamento: "Quero esse na minha estante.",
    quando: "O livro está disponível no site, com preço, e o público já foi aquecido pelas outras categorias.",
    gancho: "Os cinco Percy Jackson, juntos de novo.",
    formatos: "Vídeo da coleção completa, ficha do livro",
    quadro: "Coleção completa",
    convite: "“Veja o livro no link da bio”",
    sinal: "Toques no link e pedidos",
    exemplos: ["Os Instrumentos Mortais completo", "Os Heróis do Olimpo e As Crônicas dos Kane"],
  },
];
