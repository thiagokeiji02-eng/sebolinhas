// Tipos do SAC (chat do site + caixa de atendimento do dashboard).
// São o "contrato" entre o widget, o robô, o canal e o dashboard: um backend real
// precisa guardar e devolver exatamente estes formatos.

export type IntencaoId =
  | "pedido"
  | "frete"
  | "troca"
  | "estado"
  | "preco"
  | "livro"
  | "pagamento"
  | "vender"
  | "retirada"
  | "reserva"
  | "confianca"
  | "elogio"
  | "reclamacao"
  | "humano"
  | "outro";

/** Quem escreveu. "nota" é nota interna: só a equipe vê. "sistema" são avisos ("Ana entrou na conversa"). */
export type Autor = "cliente" | "robo" | "equipe" | "sistema" | "nota";

export type ResultadoLivro = { id: string; titulo: string; autor: string; preco: number; reservado: boolean; href: string };

export type Mensagem = {
  id: string;
  autor: Autor;
  texto: string;
  /** Data e hora em milissegundos. */
  em: number;
  /** Nome de quem escreveu (equipe e notas). */
  nome?: string;
  /** Botões de atalho que acompanham a mensagem do robô. */
  chips?: { rotulo: string; valor: string }[];
  /** Livros encontrados pela busca do robô. */
  livros?: ResultadoLivro[];
  /** Link extra (ex.: acervo filtrado). */
  link?: { rotulo: string; href: string };
  /** Mostra o botão para falar com a loja (WhatsApp ou Instagram). O texto é a mensagem que já vai escrita. */
  contato?: string;
  /** Mensagens especiais que o widget desenha como formulário ou botões. */
  tipo?: "recado" | "avaliacao" | "entrou";
};

/**
 * robo: o robô está respondendo.
 * esperando: passou para a equipe e ninguém assumiu ainda (fila "Aguardando vocês").
 * atendendo: alguém da equipe assumiu.
 * encerrada: terminou.
 */
export type EstadoConversa = "robo" | "esperando" | "atendendo" | "encerrada";

/** O que o robô está esperando ouvir na próxima mensagem. */
export type Contexto =
  | { tipo: "nada" }
  | { tipo: "livro" }
  | { tipo: "avisar-livro"; busca: string }
  | { tipo: "avisar-whatsapp"; busca: string }
  /** Acabou de mostrar o botão do WhatsApp: o que a pessoa escrever em seguida entra na mensagem pronta. */
  | { tipo: "contato"; pronta: string }
  | { tipo: "resolveu"; assunto: IntencaoId }
  | { tipo: "escolher"; opcoes: IntencaoId[]; texto: string };

export type Conversa = {
  id: string;
  criadaEm: number;
  atualizadaEm: number;
  estado: EstadoConversa;
  prioridade: "alta" | "normal";
  /** Último assunto detectado pelo robô. */
  assunto?: IntencaoId;
  /** Por que passou para a equipe (regra 7.4). */
  motivo?: string;
  nome?: string;
  whatsapp?: string;
  email?: string;
  /** Pedidos de exemplo ligados à conversa. Só a demonstração do dashboard preenche: o chat ainda não consulta pedidos. */
  pedidos: number[];
  /** Códigos de pedido que a pessoa citou com a equipe na conversa (ex.: "SB-1001"), para conferir. */
  pedidosCitados?: string[];
  /** Títulos dos livros que a pessoa abriu no site. */
  livrosVistos: string[];
  /** Página em que a pessoa estava. */
  pagina: string;
  atendente?: string;
  /** Quando entrou na fila "Aguardando vocês" (ms). */
  esperandoDesde?: number;
  /** Passou para a equipe fora do horário: deixou (ou vai deixar) um recado. */
  foraDoHorario?: boolean;
  /** Nota de 1 a 5 mais recente (não se apaga quando a conversa é reaberta). */
  avaliacao?: number;
  /** Todas as notas já dadas, em ordem. `pergunta` é o id da mensagem "Como foi o atendimento?". */
  avaliacoes?: { nota: number; em: number; pergunta?: string }[];
  /** Última confirmação "Recebi, já está com a equipe." enviada na fila (ms), para não repetir. */
  confirmadoEm?: number;
  mensagens: Mensagem[];
  robo: { contexto: Contexto; naoEntendeu: number; naoResolveu: number };
};
