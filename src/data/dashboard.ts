// Dados fictícios para a prévia do painel da loja.
// "Hoje" é fixo para a prévia não mudar conforme o dia em que for aberta.

export const HOJE = "2026-12-15";

export type Categoria =
  | "Romance"
  | "Clássicos brasileiros"
  | "Infantil"
  | "Juvenil"
  | "Poesia"
  | "Fantasia";

export type Estado = "Novo" | "Ótimo" | "Bom" | "Regular";
export type SituacaoLivro = "Disponível" | "Reservado" | "Vendido";
export type SituacaoPedido =
  | "Aguardando pagamento"
  | "Pago"
  | "Enviado"
  | "Entregue"
  | "Cancelado"
  | "Devolvido";

export type Livro = {
  id: string;
  titulo: string;
  autor: string;
  categoria: Categoria;
  estado: Estado;
  preco: number;
  situacao: SituacaoLivro;
  entrada: string; // AAAA-MM-DD
  foto: boolean;
  editora: string;
  /** Ano da edição; `null` = ainda não conferido no exemplar. */
  ano: number | null;
  /** Até quando vale a reserva, quando o livro está reservado. */
  reservaAte?: string;
  reservadoPara?: string;
};

export const livros: Livro[] = [
  { id: "b01", titulo: "Dom Casmurro", autor: "Machado de Assis", categoria: "Clássicos brasileiros", estado: "Bom", preco: 24.9, situacao: "Vendido", entrada: "2026-11-20", foto: true, editora: "Ática", ano: 1997 },
  { id: "b02", titulo: "Memórias Póstumas de Brás Cubas", autor: "Machado de Assis", categoria: "Clássicos brasileiros", estado: "Ótimo", preco: 29.9, situacao: "Disponível", entrada: "2026-12-12", foto: true, editora: "Penguin-Companhia", ano: 2014 },
  { id: "b03", titulo: "O Cortiço", autor: "Aluísio Azevedo", categoria: "Clássicos brasileiros", estado: "Regular", preco: 14.9, situacao: "Disponível", entrada: "2026-06-02", foto: true, editora: "Ática", ano: 1995 },
  { id: "b04", titulo: "Vidas Secas", autor: "Graciliano Ramos", categoria: "Clássicos brasileiros", estado: "Bom", preco: 27.9, situacao: "Vendido", entrada: "2026-10-08", foto: true, editora: "Record", ano: 2003 },
  { id: "b05", titulo: "Capitães da Areia", autor: "Jorge Amado", categoria: "Romance", estado: "Ótimo", preco: 32.9, situacao: "Disponível", entrada: "2026-12-14", foto: false, editora: "Companhia das Letras", ano: 2008 },
  { id: "b06", titulo: "A Hora da Estrela", autor: "Clarice Lispector", categoria: "Romance", estado: "Novo", preco: 39.9, situacao: "Reservado", entrada: "2026-11-28", foto: true, editora: "Rocco", ano: 2020, reservaAte: "2026-12-15", reservadoPara: "Pedido #1051" },
  { id: "b07", titulo: "Grande Sertão: Veredas", autor: "João Guimarães Rosa", categoria: "Clássicos brasileiros", estado: "Bom", preco: 54.9, situacao: "Disponível", entrada: "2026-07-19", foto: true, editora: "Nova Fronteira", ano: 2001 },
  { id: "b08", titulo: "O Quinze", autor: "Rachel de Queiroz", categoria: "Clássicos brasileiros", estado: "Ótimo", preco: 22.9, situacao: "Disponível", entrada: "2026-12-10", foto: true, editora: "José Olympio", ano: 2012 },
  { id: "b09", titulo: "Macunaíma", autor: "Mário de Andrade", categoria: "Clássicos brasileiros", estado: "Regular", preco: 16.9, situacao: "Disponível", entrada: "2026-05-11", foto: true, editora: "Agir", ano: 1998 },
  { id: "b10", titulo: "Iracema", autor: "José de Alencar", categoria: "Clássicos brasileiros", estado: "Bom", preco: 18.9, situacao: "Disponível", entrada: "2026-09-30", foto: true, editora: "Ática", ano: 2000 },
  { id: "b11", titulo: "O Pequeno Príncipe", autor: "Antoine de Saint-Exupéry", categoria: "Infantil", estado: "Ótimo", preco: 26.9, situacao: "Vendido", entrada: "2026-11-02", foto: true, editora: "Agir", ano: 2009 },
  { id: "b12", titulo: "Reinações de Narizinho", autor: "Monteiro Lobato", categoria: "Infantil", estado: "Bom", preco: 34.9, situacao: "Disponível", entrada: "2026-12-11", foto: false, editora: "Brasiliense", ano: 1993 },
  { id: "b13", titulo: "O Menino Maluquinho", autor: "Ziraldo", categoria: "Infantil", estado: "Ótimo", preco: 29.9, situacao: "Reservado", entrada: "2026-12-01", foto: true, editora: "Melhoramentos", ano: 2010, reservaAte: "2026-12-17", reservadoPara: "Pedido #1058" },
  { id: "b14", titulo: "A Bolsa Amarela", autor: "Lygia Bojunga", categoria: "Juvenil", estado: "Bom", preco: 24.9, situacao: "Disponível", entrada: "2026-08-04", foto: true, editora: "Casa Lygia Bojunga", ano: 2005 },
  { id: "b15", titulo: "Meu Pé de Laranja Lima", autor: "José Mauro de Vasconcelos", categoria: "Romance", estado: "Bom", preco: 21.9, situacao: "Vendido", entrada: "2026-10-21", foto: true, editora: "Melhoramentos", ano: 2005 },
  { id: "b16", titulo: "Orgulho e Preconceito", autor: "Jane Austen", categoria: "Romance", estado: "Ótimo", preco: 36.9, situacao: "Vendido", entrada: "2026-11-15", foto: true, editora: "Martin Claret", ano: 2011 },
  { id: "b17", titulo: "Cem Anos de Solidão", autor: "Gabriel García Márquez", categoria: "Romance", estado: "Bom", preco: 44.9, situacao: "Disponível", entrada: "2026-12-08", foto: true, editora: "Record", ano: 2004 },
  { id: "b18", titulo: "1984", autor: "George Orwell", categoria: "Romance", estado: "Ótimo", preco: 34.9, situacao: "Vendido", entrada: "2026-11-24", foto: true, editora: "Companhia das Letras", ano: 2009 },
  { id: "b19", titulo: "O Senhor dos Anéis: A Sociedade do Anel", autor: "J.R.R. Tolkien", categoria: "Fantasia", estado: "Bom", preco: 49.9, situacao: "Vendido", entrada: "2026-11-30", foto: true, editora: "Martins Fontes", ano: 2001 },
  { id: "b20", titulo: "Harry Potter e a Pedra Filosofal", autor: "J.K. Rowling", categoria: "Fantasia", estado: "Bom", preco: 29.9, situacao: "Vendido", entrada: "2026-12-03", foto: true, editora: "Rocco", ano: 2000 },
  { id: "b21", titulo: "Alguma Poesia", autor: "Carlos Drummond de Andrade", categoria: "Poesia", estado: "Regular", preco: 19.9, situacao: "Disponível", entrada: "2026-04-22", foto: true, editora: "Record", ano: 2001 },
  { id: "b22", titulo: "Antologia Poética", autor: "Vinicius de Moraes", categoria: "Poesia", estado: "Ótimo", preco: 31.9, situacao: "Disponível", entrada: "2026-12-13", foto: false, editora: "Companhia das Letras", ano: 2009 },
  { id: "b23", titulo: "O Alquimista", autor: "Paulo Coelho", categoria: "Romance", estado: "Bom", preco: 15.9, situacao: "Disponível", entrada: "2026-03-17", foto: true, editora: "Rocco", ano: 1995 },
  { id: "b24", titulo: "Ensaio sobre a Cegueira", autor: "José Saramago", categoria: "Romance", estado: "Ótimo", preco: 42.9, situacao: "Vendido", entrada: "2026-12-05", foto: true, editora: "Companhia das Letras", ano: 2005 },
  { id: "b25", titulo: "A Moreninha", autor: "Joaquim Manuel de Macedo", categoria: "Clássicos brasileiros", estado: "Bom", preco: 17.9, situacao: "Disponível", entrada: "2026-12-09", foto: false, editora: "Ática", ano: 1998 },
  { id: "b26", titulo: "O Tempo e o Vento: O Continente", autor: "Erico Verissimo", categoria: "Romance", estado: "Bom", preco: 46.9, situacao: "Disponível", entrada: "2026-12-15", foto: false, editora: "Globo", ano: 1997 },
  { id: "b27", titulo: "Sentimento do Mundo", autor: "Carlos Drummond de Andrade", categoria: "Poesia", estado: "Bom", preco: 23.9, situacao: "Reservado", entrada: "2026-10-02", foto: true, editora: "Record", ano: 2002, reservaAte: "2026-12-15", reservadoPara: "Teresa Campos, por mensagem" },
  { id: "b28", titulo: "Mar Morto", autor: "Jorge Amado", categoria: "Romance", estado: "Bom", preco: 25.9, situacao: "Disponível", entrada: "2026-12-14", foto: true, editora: "Record", ano: 1999 },
  { id: "b29", titulo: "A Revolução dos Bichos", autor: "George Orwell", categoria: "Romance", estado: "Bom", preco: 22.9, situacao: "Vendido", entrada: "2026-11-11", foto: true, editora: "Companhia das Letras", ano: 2007 },
  { id: "b30", titulo: "Coraline", autor: "Neil Gaiman", categoria: "Fantasia", estado: "Ótimo", preco: 33.9, situacao: "Vendido", entrada: "2026-11-19", foto: true, editora: "Intrínseca", ano: 2020 },
  { id: "b31", titulo: "O Hobbit", autor: "J.R.R. Tolkien", categoria: "Fantasia", estado: "Bom", preco: 38.9, situacao: "Vendido", entrada: "2026-12-02", foto: true, editora: "Martins Fontes", ano: 2009 },
  { id: "b32", titulo: "Marcelo, Marmelo, Martelo", autor: "Ruth Rocha", categoria: "Infantil", estado: "Bom", preco: 19.9, situacao: "Vendido", entrada: "2026-11-27", foto: true, editora: "Salamandra", ano: 2011 },
  { id: "b33", titulo: "O Auto da Compadecida", autor: "Ariano Suassuna", categoria: "Clássicos brasileiros", estado: "Ótimo", preco: 28.9, situacao: "Disponível", entrada: "2026-12-07", foto: true, editora: "Nova Fronteira", ano: 2005 },
  { id: "b34", titulo: "A Droga da Obediência", autor: "Pedro Bandeira", categoria: "Juvenil", estado: "Regular", preco: 12.9, situacao: "Disponível", entrada: "2026-07-02", foto: false, editora: "Moderna", ano: 2003 },
];

export type Pedido = {
  numero: number;
  data: string; // AAAA-MM-DD
  hora: string;
  cliente: string;
  email: string;
  cidade: string;
  itens: string[]; // ids de livros
  envio: "PAC" | "SEDEX" | "Retirada";
  frete: number;
  pagamento: "Pix" | "Cartão de crédito";
  situacao: SituacaoPedido;
  pagoEm?: string;
  enviadoEm?: string;
  entregueEm?: string;
  rastreio?: string;
  nota?: string;
};

export const pedidos: Pedido[] = [
  { numero: 1058, data: "2026-12-15", hora: "09:12", cliente: "Ana Beatriz Lopes", email: "ana.lopes@exemplo.com", cidade: "São Paulo, SP", itens: ["b13"], envio: "PAC", frete: 16.4, pagamento: "Pix", situacao: "Aguardando pagamento" },
  { numero: 1057, data: "2026-12-14", hora: "21:47", cliente: "Caio Henrique Matos", email: "caio.matos@exemplo.com", cidade: "Campinas, SP", itens: ["b24", "b20"], envio: "PAC", frete: 18.9, pagamento: "Cartão de crédito", situacao: "Pago", pagoEm: "2026-12-14", nota: "É presente: pode tirar a etiqueta de preço?" },
  { numero: 1056, data: "2026-12-14", hora: "15:03", cliente: "Luíza Ferraz", email: "luiza.ferraz@exemplo.com", cidade: "Belo Horizonte, MG", itens: ["b31"], envio: "SEDEX", frete: 29.7, pagamento: "Pix", situacao: "Pago", pagoEm: "2026-12-14" },
  { numero: 1055, data: "2026-12-13", hora: "22:18", cliente: "Rafael Nogueira", email: "rafael.nogueira@exemplo.com", cidade: "Curitiba, PR", itens: ["b19", "b30"], envio: "PAC", frete: 24.3, pagamento: "Pix", situacao: "Pago", pagoEm: "2026-12-14" },
  { numero: 1054, data: "2026-12-12", hora: "10:41", cliente: "Helena Duarte", email: "helena.duarte@exemplo.com", cidade: "Niterói, RJ", itens: ["b18"], envio: "PAC", frete: 19.8, pagamento: "Cartão de crédito", situacao: "Pago", pagoEm: "2026-12-13" },
  { numero: 1053, data: "2026-12-11", hora: "18:25", cliente: "Marcos Vinícius Teles", email: "marcos.teles@exemplo.com", cidade: "Porto Alegre, RS", itens: ["b32"], envio: "PAC", frete: 22.6, pagamento: "Pix", situacao: "Enviado", pagoEm: "2026-12-11", enviadoEm: "2026-12-12", rastreio: "QB 482 913 207 BR" },
  { numero: 1052, data: "2026-12-10", hora: "08:56", cliente: "Beatriz Sá", email: "beatriz.sa@exemplo.com", cidade: "Salvador, BA", itens: ["b16"], envio: "SEDEX", frete: 34.2, pagamento: "Cartão de crédito", situacao: "Enviado", pagoEm: "2026-12-10", enviadoEm: "2026-12-11", rastreio: "QB 481 772 615 BR" },
  { numero: 1051, data: "2026-12-13", hora: "13:30", cliente: "Joana Prado", email: "joana.prado@exemplo.com", cidade: "Recife, PE", itens: ["b06"], envio: "PAC", frete: 31.5, pagamento: "Pix", situacao: "Aguardando pagamento" },
  { numero: 1050, data: "2026-12-08", hora: "19:12", cliente: "Otávio Reis", email: "otavio.reis@exemplo.com", cidade: "Florianópolis, SC", itens: ["b29"], envio: "PAC", frete: 21.4, pagamento: "Pix", situacao: "Entregue", pagoEm: "2026-12-08", enviadoEm: "2026-12-09", entregueEm: "2026-12-14", rastreio: "QB 480 116 932 BR" },
  { numero: 1049, data: "2026-12-07", hora: "11:05", cliente: "Clara Menezes", email: "clara.menezes@exemplo.com", cidade: "São Paulo, SP", itens: ["b01", "b15"], envio: "PAC", frete: 15.9, pagamento: "Cartão de crédito", situacao: "Entregue", pagoEm: "2026-12-07", enviadoEm: "2026-12-08", entregueEm: "2026-12-11", rastreio: "QB 479 905 448 BR" },
  { numero: 1048, data: "2026-12-05", hora: "16:44", cliente: "Pedro Antunes", email: "pedro.antunes@exemplo.com", cidade: "Rio de Janeiro, RJ", itens: ["b04"], envio: "SEDEX", frete: 27.3, pagamento: "Pix", situacao: "Entregue", pagoEm: "2026-12-05", enviadoEm: "2026-12-07", entregueEm: "2026-12-10", rastreio: "QB 478 330 101 BR" },
  { numero: 1047, data: "2026-12-04", hora: "20:09", cliente: "Sofia Barreto", email: "sofia.barreto@exemplo.com", cidade: "Campinas, SP", itens: ["b10"], envio: "PAC", frete: 18.9, pagamento: "Pix", situacao: "Cancelado", nota: "O Pix venceu sem pagamento. O livro voltou para o acervo." },
  { numero: 1046, data: "2026-12-02", hora: "09:37", cliente: "Gustavo Lemos", email: "gustavo.lemos@exemplo.com", cidade: "Belo Horizonte, MG", itens: ["b11"], envio: "PAC", frete: 23.1, pagamento: "Pix", situacao: "Entregue", pagoEm: "2026-12-02", enviadoEm: "2026-12-03", entregueEm: "2026-12-08", rastreio: "QB 476 551 029 BR" },
];

export type Variacao = { valor: number; texto: string; melhorQuando: "subir" | "cair" };

export const indicadores: {
  id: string;
  rotulo: string;
  valor: number;
  formato: "reais" | "reais-inteiro" | "numero";
  variacao: Variacao;
}[] = [
  { id: "vendas", rotulo: "Vendas no mês", valor: 4872.4, formato: "reais-inteiro", variacao: { valor: 12, texto: "vs. nov.", melhorQuando: "subir" } },
  { id: "pedidos", rotulo: "Pedidos no mês", valor: 88, formato: "numero", variacao: { valor: 8, texto: "vs. nov.", melhorQuando: "subir" } },
  { id: "ticket", rotulo: "Ticket médio", valor: 55.37, formato: "reais", variacao: { valor: 4, texto: "vs. nov.", melhorQuando: "subir" } },
  { id: "disponiveis", rotulo: "Livros disponíveis", valor: 1236, formato: "numero", variacao: { valor: 3, texto: "vs. nov.", melhorQuando: "subir" } },
  { id: "parados", rotulo: "Parados há mais de 90 dias", valor: 214, formato: "numero", variacao: { valor: -6, texto: "vs. nov.", melhorQuando: "cair" } },
];

export const vendasPorMes: { mes: string; mesLongo: string; valor: number; parcial?: boolean }[] = [
  { mes: "jan", mesLongo: "janeiro", valor: 2180 },
  { mes: "fev", mesLongo: "fevereiro", valor: 1940 },
  { mes: "mar", mesLongo: "março", valor: 2460 },
  { mes: "abr", mesLongo: "abril", valor: 2310 },
  { mes: "mai", mesLongo: "maio", valor: 2880 },
  { mes: "jun", mesLongo: "junho", valor: 2650 },
  { mes: "jul", mesLongo: "julho", valor: 3120 },
  { mes: "ago", mesLongo: "agosto", valor: 3390 },
  { mes: "set", mesLongo: "setembro", valor: 3050 },
  { mes: "out", mesLongo: "outubro", valor: 3710 },
  { mes: "nov", mesLongo: "novembro", valor: 4350 },
  { mes: "dez", mesLongo: "dezembro (até dia 15)", valor: 4872.4, parcial: true },
];

export const vendasPorCategoria: { categoria: string; valor: number; livros: number }[] = [
  { categoria: "Romance", valor: 1384, livros: 26 },
  { categoria: "Clássicos brasileiros", valor: 1096, livros: 24 },
  { categoria: "Fantasia", valor: 912, livros: 15 },
  { categoria: "Infantil", valor: 708, livros: 19 },
  { categoria: "Poesia", valor: 402, livros: 9 },
  { categoria: "Outros", valor: 370.4, livros: 8 },
];

export const semana = {
  periodo: "9 a 15/12",
  numeros: [
    { rotulo: "Livros vendidos", valor: 19, anterior: 15 },
    { rotulo: "Pedidos enviados", valor: 11, anterior: 13 },
    { rotulo: "Livros cadastrados", valor: 14, anterior: 9 },
  ],
  // Livros vendidos em janelas de 7 dias, da mais antiga para a atual.
  seisSemanas: [
    { rotulo: "4 a 10/11", valor: 11 },
    { rotulo: "11 a 17/11", valor: 14 },
    { rotulo: "18 a 24/11", valor: 12 },
    { rotulo: "25/11 a 1/12", valor: 17 },
    { rotulo: "2 a 8/12", valor: 15 },
    { rotulo: "9 a 15/12", valor: 19 },
  ],
};

export const perguntas = [
  { id: "q1", leitor: "Fernanda Rocha", livro: "b07", texto: "Qual é a edição? Vem com o glossário no final?", quando: "há 2 h", nova: true },
  { id: "q2", leitor: "Lucas Pimenta", livro: "b17", texto: "As páginas estão muito amareladas? Tem anotação a lápis?", quando: "há 5 h", nova: true },
  { id: "q3", leitor: "Marta Quintino", livro: "b12", texto: "Vocês enviam para Manaus? Quanto fica o frete?", quando: "ontem", nova: true },
];

export const livroPorId = (id: string) => livros.find((l) => l.id === id)!;
