// Configuração do atendimento: quem responde no chat, o horário, o nome da equipe e o fuso.
// (Decidido em 15/12/2026: horário fictício até a dona definir o real.)

import { numeroWhatsappLoja } from "@/lib/whatsapp";

/**
 * A equipe responde dentro do chat?
 *
 * Desligada (hoje): a conversa fica só no navegador de quem escreve, então quem responde é o
 * atendimento automático, e o que precisa de gente segue pelo WhatsApp da loja. A tela Atendimento do
 * dashboard mostra só conversas de exemplo.
 *
 * Ligada: voltam a fila "Aguardando vocês", o recado fora do horário, a nota no fim da conversa e os
 * avisos do dashboard. Antes de ligar: canal.ts precisa guardar as conversas num servidor que a equipe
 * leia, o HORARIO abaixo precisa ser o de verdade e os textos de privacidade (intencoes.ts), revistos.
 */
export const EQUIPE_NO_CHAT: boolean = false;

/** Por onde a pessoa fala com a loja: o WhatsApp ou, sem o número configurado, o Instagram. */
export const CONTATO = numeroWhatsappLoja() ? "WhatsApp" : "Instagram";

/** Dia da semana (0 = domingo … 6 = sábado) → [abre, fecha] em horas cheias. Dia sem entrada = fechado. */
export const HORARIO: Record<number, [number, number]> = {
  1: [9, 18],
  2: [9, 18],
  3: [9, 18],
  4: [9, 18],
  5: [9, 18],
  6: [9, 13],
};

/** Como o horário aparece para a pessoa. Mantenha igual ao HORARIO acima. */
export const HORARIO_TEXTO = "seg. a sex., 9h às 18h; sáb., 9h às 13h";

export const FUSO = "America/Sao_Paulo";

/** Tamanho máximo de uma mensagem do cliente (o campo e o envio usam o mesmo número). */
export const LIMITE_MENSAGEM = 1000;

/** Na fila de espera, o "Recebi, já está com a equipe." sai no máximo uma vez neste intervalo. */
export const CONFIRMAR_A_CADA_MS = 3 * 60_000;

/** Quem assume as conversas no protótipo (sem login ainda). */
export const ATENDENTE = { nome: "Ana", inicial: "A" };

/**
 * Teste fora do horário sem mexer no relógio: abra qualquer página com
 *   ?sac-horario=fora   (ou =dentro, ou =auto para voltar ao relógio)
 * A escolha fica salva neste navegador e vale para o site e o dashboard.
 */
export const CHAVE_HORARIO_TESTE = "sebolinhas:sac:horario-teste";

function horaEmSaoPaulo(agora: Date) {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: FUSO,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(agora);
  const pega = (t: string) => partes.find((p) => p.type === t)?.value ?? "";
  const dias = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return { dia: dias.indexOf(pega("weekday")), hora: Number(pega("hour")) + Number(pega("minute")) / 60 };
}

/** Lê ?sac-horario= da URL (e guarda), ou o que ficou guardado. */
export function horarioDeTeste(): "fora" | "dentro" | null {
  if (typeof window === "undefined") return null;
  try {
    const daUrl = new URLSearchParams(window.location.search).get("sac-horario");
    if (daUrl === "fora" || daUrl === "dentro") localStorage.setItem(CHAVE_HORARIO_TESTE, daUrl);
    else if (daUrl === "auto") localStorage.removeItem(CHAVE_HORARIO_TESTE);
    const salvo = localStorage.getItem(CHAVE_HORARIO_TESTE);
    return salvo === "fora" || salvo === "dentro" ? salvo : null;
  } catch {
    return null;
  }
}

export function estaNoHorario(agora = new Date()): boolean {
  const teste = horarioDeTeste();
  if (teste) return teste === "dentro";
  const { dia, hora } = horaEmSaoPaulo(agora);
  const faixa = HORARIO[dia];
  return !!faixa && hora >= faixa[0] && hora < faixa[1];
}
