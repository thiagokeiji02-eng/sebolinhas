// Postagens das redes sociais do sebolinhas: do roteiro ao post publicado.
// Os dados abaixo são o exemplo inicial; o que a equipe edita fica salvo no
// navegador (localStorage) pela loja em components/dashboard/conteudo/loja.ts.

export type RedeId = "ig-feed" | "ig-reels" | "ig-stories" | "tiktok" | "yt-shorts" | "facebook";

export type EtapaId = "ideia" | "roteiro" | "captacao" | "edicao" | "revisao" | "agendado" | "publicado";

export type Etapa = { id: EtapaId; nome: string };

/** Situação da postagem além da etapa: "alteracoes" = voltou da revisão com pedidos de mudança. */
export type StatusPostagem = "em-dia" | "alteracoes" | "pausada";

export type TipoBloco =
  | "texto"
  | "titulo"
  | "subtitulo"
  | "lista"
  | "numerada"
  | "tarefa"
  | "citacao"
  | "divisor"
  | "imagem";

export type Bloco = {
  id: string;
  tipo: TipoBloco;
  texto: string;
  /** Só para "tarefa". */
  feito?: boolean;
  /** Só para "imagem". */
  url?: string;
};

export type ItemChecklist = { id: string; texto: string; feito: boolean };

export type Postagem = {
  id: string;
  titulo: string;
  redes: RedeId[];
  /** Formato livre: "Vídeo 9:16 · 45 s", "Carrossel · 6 cards"... */
  formato: string;
  /** Data e hora locais da publicação, "AAAA-MM-DDTHH:mm". */
  publicacao: string;
  /** Prazo de cada etapa, "AAAA-MM-DD". */
  prazos: Partial<Record<EtapaId, string>>;
  etapa: EtapaId;
  status: StatusPostagem;
  responsavel?: string;
  /** Ids de livros do acervo (data/dashboard.ts). */
  livros: string[];
  legenda: string;
  hashtags: string[];
  /** Roteiro e anotações, em blocos (estilo Notion). */
  blocos: Bloco[];
  checklist: ItemChecklist[];
  /** Id do evento no Google Agenda, quando sincronizado. */
  googleEventId?: string;
};

export const ETAPAS_PADRAO: Etapa[] = [
  { id: "ideia", nome: "Ideia" },
  { id: "roteiro", nome: "Roteiro" },
  { id: "captacao", nome: "Captação" },
  { id: "edicao", nome: "Edição" },
  { id: "revisao", nome: "Revisão" },
  { id: "agendado", nome: "Agendado" },
  { id: "publicado", nome: "Publicado" },
];

export const ORDEM_ETAPAS: EtapaId[] = ETAPAS_PADRAO.map((e) => e.id);

/** Cores na ordem fixa dos gráficos do guia de marca (a cor segue a rede, nunca a posição). */
export const REDES: Record<RedeId, { nome: string; curto: string; cor: string }> = {
  "ig-reels": { nome: "Instagram Reels", curto: "Reels", cor: "#3d8b37" },
  "ig-feed": { nome: "Instagram feed", curto: "Feed", cor: "#2a78d6" },
  "yt-shorts": { nome: "YouTube Shorts", curto: "Shorts", cor: "#eb6834" },
  tiktok: { nome: "TikTok", curto: "TikTok", cor: "#6250d6" },
  "ig-stories": { nome: "Instagram Stories", curto: "Stories", cor: "#eda100" },
  facebook: { nome: "Facebook", curto: "Facebook", cor: "#e87ba4" },
};

export const ORDEM_REDES: RedeId[] = ["ig-reels", "ig-feed", "ig-stories", "tiktok", "yt-shorts", "facebook"];

export const FORMATOS = [
  "Vídeo 9:16 · até 60 s",
  "Vídeo 9:16 · até 90 s",
  "Carrossel · até 10 cards",
  "Foto única",
  "Sequência de stories",
  "Enquete nos stories",
];

export const STATUS: Record<StatusPostagem, string> = {
  "em-dia": "Sem pendências",
  alteracoes: "Alterações pedidas",
  pausada: "Pausada",
};

// ---------- Regras derivadas ----------

export const diaDe = (dataHora: string) => dataHora.slice(0, 10);
export const horaDe = (dataHora: string) => dataHora.slice(11, 16);

/** Prazo da etapa em que a postagem está (no "Agendado", o próprio dia de publicar). */
export function prazoAtual(p: Postagem): string | undefined {
  if (p.etapa === "publicado") return undefined;
  return p.prazos[p.etapa] ?? (p.etapa === "agendado" ? diaDe(p.publicacao) : undefined);
}

/** Atrasada = o prazo da etapa atual passou, ou o dia de publicar passou sem publicar. */
export function estaAtrasada(p: Postagem, hoje: string) {
  if (p.etapa === "publicado" || p.status === "pausada") return false;
  const prazo = prazoAtual(p);
  return (prazo !== undefined && prazo < hoje) || diaDe(p.publicacao) < hoje;
}

/** Prazo mais urgente vencido (para "atrasada há N dias"). */
export function prazoVencido(p: Postagem, hoje: string) {
  const candidatos = [prazoAtual(p), diaDe(p.publicacao)].filter((d): d is string => !!d && d < hoje);
  return candidatos.sort()[0];
}

// ---------- Exemplo ----------

let seq = 0;
const b = (tipo: TipoBloco, texto = "", extra: Partial<Bloco> = {}): Bloco => ({
  id: `b-ex-${++seq}`,
  tipo,
  texto,
  ...extra,
});
const c = (texto: string, feito = false): ItemChecklist => ({ id: `c-ex-${++seq}`, texto, feito });
const checklistVideo = (bruto: boolean, roteiro: boolean, render: boolean) => [
  c("Roteiro aprovado", roteiro),
  c("Bruto gravado", bruto),
  c("Legendas no vídeo", render),
  c("Render final", render),
  c("Capa do post", false),
];

export function postagensExemplo(): Postagem[] {
  seq = 0;
  return [
    {
      id: "p-ferias",
      titulo: "3 livros para ler nas férias",
      redes: ["ig-reels", "tiktok"],
      formato: "Vídeo 9:16 · até 60 s",
      publicacao: "2026-12-19T18:00",
      prazos: { ideia: "2026-12-03", roteiro: "2026-12-08", captacao: "2026-12-12", edicao: "2026-12-16", revisao: "2026-12-17", agendado: "2026-12-18" },
      etapa: "edicao",
      status: "em-dia",
      responsavel: "Thiago",
      livros: ["b17", "b05", "b30"],
      legenda: "Férias chegando e a pilha de leitura ainda vazia? Separei 3 exemplares do acervo que cabem na mala e no coração.",
      hashtags: ["sebo", "dicasdeleitura", "ferias", "livrosusados"],
      blocos: [
        b("titulo", "Gancho (0–3 s)"),
        b("texto", "Mão tirando 3 livros da estante, um de cada vez. Texto na tela: \"3 livros pra levar na mala\"."),
        b("titulo", "Livros"),
        b("numerada", "Cem Anos de Solidão: para quem tem tempo e quer se perder."),
        b("numerada", "Capitães da Areia: curto, intenso, perfeito pra praia."),
        b("numerada", "Coraline: para ler em uma tarde de chuva."),
        b("citacao", "Fechar com: \"Os três estão no acervo, link na bio.\""),
        b("tarefa", "Conferir se os três ainda estão disponíveis", { feito: true }),
        b("tarefa", "Trilha sem direitos autorais"),
      ],
      checklist: checklistVideo(true, true, false),
    },
    {
      id: "p-unboxing",
      titulo: "Unboxing de um lote de clássicos",
      redes: ["ig-reels", "yt-shorts"],
      formato: "Vídeo 9:16 · até 90 s",
      publicacao: "2026-12-17T12:00",
      prazos: { ideia: "2026-12-04", roteiro: "2026-12-09", captacao: "2026-12-13", edicao: "2026-12-15", revisao: "2026-12-16", agendado: "2026-12-16" },
      etapa: "captacao",
      status: "em-dia",
      responsavel: "Ana",
      livros: ["b02", "b07", "b08"],
      legenda: "Chegou um lote de clássicos brasileiros e eu abri a caixa com vocês. Qual desses vai primeiro?",
      hashtags: ["sebo", "classicosbrasileiros", "unboxing"],
      blocos: [
        b("texto", "Gravar de cima, mesa de madeira clara, luz da janela."),
        b("lista", "Abrir a caixa devagar, mostrar o cheiro de livro (reação)."),
        b("lista", "Mostrar estado de cada exemplar: capa, lombada, páginas."),
        b("lista", "Terminar com os livros empilhados e o logo."),
        b("tarefa", "Separar a caixa original do lote", { feito: true }),
        b("tarefa", "Carregar a bateria da câmera"),
      ],
      checklist: checklistVideo(false, true, false),
    },
    {
      id: "p-lombada",
      titulo: "Antes e depois: restaurando uma lombada",
      redes: ["ig-reels", "tiktok"],
      formato: "Vídeo 9:16 · até 60 s",
      publicacao: "2026-12-22T19:00",
      prazos: { ideia: "2026-12-10", roteiro: "2026-12-16", captacao: "2026-12-18", edicao: "2026-12-20", revisao: "2026-12-21", agendado: "2026-12-21" },
      etapa: "roteiro",
      status: "em-dia",
      responsavel: "Thiago",
      livros: ["b07"],
      legenda: "Uma lombada vincada não é o fim de um livro. Olha como ficou esse Grande Sertão depois de uma tarde de cuidado.",
      hashtags: ["restauracao", "sebo", "livrosantigos"],
      blocos: [
        b("titulo", "Estrutura"),
        b("texto", "Antes (2 s) → processo acelerado (20 s) → depois girando na mão (5 s)."),
        b("divisor"),
        b("texto", "Material: cola PVA neutra, papel japonês, espátula, peso."),
        b("tarefa", "Pedir autorização para mostrar o exemplar"),
      ],
      checklist: checklistVideo(false, false, false),
    },
    {
      id: "p-procurando",
      titulo: "Qual livro você está procurando?",
      redes: ["ig-stories"],
      formato: "Enquete nos stories",
      publicacao: "2026-12-16T10:00",
      prazos: { roteiro: "2026-12-12", edicao: "2026-12-14", agendado: "2026-12-15" },
      etapa: "agendado",
      status: "em-dia",
      responsavel: "Ana",
      livros: [],
      legenda: "Caixinha de perguntas: me conta qual livro você procura que eu reviro o acervo.",
      hashtags: [],
      blocos: [
        b("texto", "Story 1: foto da estante com a caixinha de perguntas."),
        b("texto", "Story 2: \"Se eu tiver, separo pra você por 24 h\"."),
        b("tarefa", "Responder as perguntas até sexta", { feito: false }),
      ],
      checklist: [c("Arte dos stories", true), c("Caixinha configurada", true), c("Agendado no Meta Business", true)],
    },
    {
      id: "p-natal",
      titulo: "Presentes de Natal até R$ 30",
      redes: ["ig-feed", "facebook"],
      formato: "Carrossel · até 10 cards",
      publicacao: "2026-12-20T11:00",
      prazos: { ideia: "2026-12-01", roteiro: "2026-12-05", captacao: "2026-12-09", edicao: "2026-12-12", revisao: "2026-12-14", agendado: "2026-12-18" },
      etapa: "revisao",
      status: "alteracoes",
      responsavel: "Thiago",
      livros: ["b12", "b14", "b21", "b23"],
      legenda: "Presente bom não precisa ser caro. Separei exemplares do acervo até R$ 30, todos com o estado descrito.",
      hashtags: ["presentedenatal", "sebo", "livros"],
      blocos: [
        b("titulo", "Pedidos da revisão"),
        b("tarefa", "Trocar a foto do card 3 (está escura)"),
        b("tarefa", "Conferir preços: A Bolsa Amarela subiu para R$ 24,90", { feito: true }),
        b("citacao", "Card final: \"Embrulho de papel kraft de cortesia até 23/12\"."),
      ],
      checklist: [c("Fotos dos exemplares", true), c("Textos dos cards", true), c("Revisão de preços", false), c("Arte final", false)],
    },
    {
      id: "p-bastidores",
      titulo: "Bastidores: como avaliamos um exemplar",
      redes: ["yt-shorts", "ig-reels"],
      formato: "Vídeo 9:16 · até 90 s",
      publicacao: "2027-01-08T18:00",
      prazos: { ideia: "2026-12-18", roteiro: "2026-12-29", captacao: "2027-01-04", edicao: "2027-01-06", revisao: "2027-01-07" },
      etapa: "ideia",
      status: "em-dia",
      livros: [],
      legenda: "",
      hashtags: ["bastidores", "sebo"],
      blocos: [b("texto", "Mostrar a régua de estado: Novo, Ótimo, Bom, Regular, com um exemplar de cada.")],
      checklist: checklistVideo(false, false, false),
    },
    {
      id: "p-retro",
      titulo: "Retrospectiva 2026 do acervo",
      redes: ["ig-feed"],
      formato: "Carrossel · até 10 cards",
      publicacao: "2026-12-30T18:00",
      prazos: { ideia: "2026-12-08", roteiro: "2026-12-17", edicao: "2026-12-26", revisao: "2026-12-28", agendado: "2026-12-29" },
      etapa: "roteiro",
      status: "em-dia",
      responsavel: "Ana",
      livros: ["b01", "b20", "b18"],
      legenda: "",
      hashtags: ["retrospectiva2026", "sebo"],
      blocos: [
        b("lista", "Livro mais vendido do ano"),
        b("lista", "Exemplar mais antigo que passou por aqui"),
        b("lista", "Número de livros que encontraram novos leitores"),
      ],
      checklist: [c("Levantar números no painel", false), c("Textos dos cards", false), c("Arte final", false)],
    },
    {
      id: "p-dedicatorias",
      titulo: "Dedicatórias que encontramos nos livros",
      redes: ["ig-reels", "tiktok"],
      formato: "Vídeo 9:16 · até 60 s",
      publicacao: "2027-01-12T19:00",
      prazos: { ideia: "2026-12-22", roteiro: "2027-01-05" },
      etapa: "ideia",
      status: "em-dia",
      livros: ["b06"],
      legenda: "",
      hashtags: ["dedicatoria", "sebo"],
      blocos: [b("texto", "Close nas dedicatórias, sem mostrar nomes completos. Narração em off lendo só o trecho bonito.")],
      checklist: checklistVideo(false, false, false),
    },
    {
      id: "p-tempo-vento",
      titulo: "Chegou agora: O Tempo e o Vento",
      redes: ["ig-stories", "ig-feed"],
      formato: "Foto única",
      publicacao: "2026-12-15T09:00",
      prazos: { captacao: "2026-12-14", agendado: "2026-12-14" },
      etapa: "publicado",
      status: "em-dia",
      responsavel: "Ana",
      livros: ["b26"],
      legenda: "Acabou de chegar: O Continente, de Erico Verissimo, em bom estado. Primeiro volume da trilogia.",
      hashtags: ["chegouagora", "sebo"],
      blocos: [],
      checklist: [c("Foto da capa", true), c("Legenda", true)],
    },
    {
      id: "p-comecar-2027",
      titulo: "Leituras para começar 2027",
      redes: ["tiktok"],
      formato: "Vídeo 9:16 · até 60 s",
      publicacao: "2027-01-03T17:00",
      prazos: { roteiro: "2026-12-14", captacao: "2026-12-19", edicao: "2026-12-27", revisao: "2026-12-30", agendado: "2027-01-02" },
      etapa: "captacao",
      status: "em-dia",
      responsavel: "Thiago",
      livros: ["b24", "b16"],
      legenda: "",
      hashtags: ["metasdeleitura", "2027"],
      blocos: [b("texto", "Formato \"resolução de ano novo\": um livro para cada meta (ler mais, ler clássicos, ler autoras).")],
      checklist: checklistVideo(false, true, false),
    },
    {
      id: "p-infantis",
      titulo: "Livros infantis para as férias",
      redes: ["ig-feed"],
      formato: "Carrossel · até 10 cards",
      publicacao: "2026-12-10T11:00",
      prazos: { roteiro: "2026-12-03", edicao: "2026-12-07", agendado: "2026-12-09" },
      etapa: "publicado",
      status: "em-dia",
      livros: ["b12", "b13", "b32"],
      legenda: "Para as crianças lerem nas férias (e os adultos também).",
      hashtags: ["literaturainfantil", "sebo"],
      blocos: [],
      checklist: [c("Fotos", true), c("Textos", true), c("Arte final", true)],
    },
  ];
}
