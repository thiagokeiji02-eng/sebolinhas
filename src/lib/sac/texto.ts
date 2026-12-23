// Ferramentas de texto do robô: normalizar, comparar com tolerância a erros e esconder dados sensíveis.

/** Minúsculas, sem acentos, sem pontuação, sem letras esticadas ("cadeee" → "cade"). */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9@.\s-]/g, " ")
    .replace(/([a-z])\1{2,}/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

export function palavras(normalizado: string): string[] {
  return normalizado.split(/[\s.-]+/).filter(Boolean);
}

/** Abreviações de conversa e a palavra que elas valem. */
const ABREVIACOES: Record<string, string> = {
  vcs: "voces", ces: "voces", vc: "voce", pra: "para", pro: "para", ta: "esta", eh: "e", q: "que",
  qnd: "quando", qdo: "quando", qto: "quanto", n: "nao", nn: "nao", naum: "nao", kd: "cade",
};

/** As palavras da mensagem, com as abreviações por extenso, para comparar com os gatilhos. */
export function lerPalavras(texto: string): string[] {
  return palavras(normalizar(texto)).map((p) => ABREVIACOES[p] ?? p);
}

/** Corta um texto longo, sem partir letra nem emoji ao meio. */
export function cortar(texto: string, maximo: number): string {
  const letras = [...texto];
  return letras.length > maximo ? `${letras.slice(0, maximo - 1).join("").trimEnd()}…` : texto;
}

/** Distância de edição com troca de letras vizinhas ("pedidp", "rastreoi"). */
function distancia(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 3;
  const d: number[][] = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + custo);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[m][n];
}

/** Palavras reais que ficam a um erro de um gatilho e não devem disparar nada. */
const PARECIDAS_DEMAIS = new Set([
  "frente", "certo", "perto", "carta", "porta", "conta", "toca", "troco", "pessoal", "suporta", "operadora",
  "tocar", "vende", "vendem", "abre", "abri", "abriu", "segura", "aguardar", "professor", "promessas", "casamento", "algum",
]);

/**
 * Uma palavra digitada bate com um gatilho?
 * Gatilho terminado em "*" é radical ("rastre*" pega rastreio, rastrear, rastreamento).
 * Tolerância: 1 erro a partir de 5 letras, 2 a partir de 9. Palavras curtas só exatas.
 */
export function bate(palavra: string, gatilho: string): boolean {
  if (gatilho.endsWith("*")) {
    const radical = gatilho.slice(0, -1);
    if (palavra.startsWith(radical)) return true;
    if (radical.length >= 5 && palavra.length >= radical.length) {
      return distancia(palavra.slice(0, radical.length), radical) <= 1;
    }
    return false;
  }
  if (palavra === gatilho) return true;
  if (gatilho.length < 5 || PARECIDAS_DEMAIS.has(palavra)) return false;
  return distancia(palavra, gatilho) <= (gatilho.length >= 9 ? 2 : 1);
}

/** Procura um gatilho (palavra ou expressão) dentro do texto normalizado. */
export function contem(ps: string[], gatilho: string): boolean {
  const partes = gatilho.split(" ");
  if (partes.length === 1) return ps.some((p) => bate(p, gatilho));
  for (let i = 0; i + partes.length <= ps.length; i++) {
    if (partes.every((g, k) => bate(ps[i + k], g))) return true;
  }
  return false;
}

/* ---------- LGPD: cartão e CPF ---------- */

function luhn(digitos: string): boolean {
  let soma = 0;
  let dobra = false;
  for (let i = digitos.length - 1; i >= 0; i--) {
    let d = Number(digitos[i]);
    if (dobra) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    soma += d;
    dobra = !dobra;
  }
  return soma % 10 === 0;
}

/**
 * Esconde números de cartão (13 a 19 dígitos, com ou sem espaços) e CPF completo.
 * Devolve o texto mascarado e o que foi escondido, para o robô avisar.
 */
export function mascararSensiveis(texto: string): { texto: string; cartao: boolean; cpf: boolean } {
  let cartao = false;
  let cpf = false;
  let saida = texto.replace(/\b(?:\d[ .-]?){12,18}\d\b/g, (trecho) => {
    const digitos = trecho.replace(/\D/g, "");
    if (digitos.length < 13 || digitos.length > 19) return trecho;
    // Celular com o 55 do Brasil também tem 13 dígitos.
    if (/^55\d{2}9\d{8}$/.test(digitos)) return trecho;
    // Cartão: passa no Luhn. Na dúvida (16 dígitos seguidos), esconde também.
    if (!luhn(digitos) && digitos.length !== 16) return trecho;
    cartao = true;
    return `•••• •••• •••• ${digitos.slice(-4)}`;
  });
  // CPF: só no formato 000.000.000-00, ou 11 dígitos quando a pessoa escreve "cpf"
  // (11 dígitos soltos costumam ser um celular com DDD).
  const falaDeCpf = /\bcpf\b/i.test(texto);
  saida = saida.replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, (trecho) => {
    const formatado = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(trecho);
    if (!formatado && !falaDeCpf) return trecho;
    cpf = true;
    return "•••.•••.•••-••";
  });
  return { texto: saida, cartao, cpf };
}

/* ---------- Emoji sozinho ---------- */

const BRAVOS = ["😡", "😠", "🤬", "👿", "💢", "😤", "🖕", "👎", "😒", "🙄"];
const POSITIVOS = ["👍", "👌", "🙏", "❤", "♥", "💚", "😀", "😃", "😄", "😁", "😊", "🙂", "😉", "😍", "🥰", "🤩", "👏", "🎉", "✅", "😘"];

/**
 * A mensagem é só emoji (sem letras nem números)? Diz de que tipo:
 * "bravo" (reclamação leve), "positivo" (vale como "ok") ou "outro". null se há texto.
 */
export function soEmoji(texto: string): "bravo" | "positivo" | "outro" | null {
  const t = texto.trim();
  if (!t || /[\p{L}\p{N}]/u.test(t)) return null;
  if (!/\p{Extended_Pictographic}/u.test(t)) return null;
  if (BRAVOS.some((e) => t.includes(e))) return "bravo";
  if (POSITIVOS.some((e) => t.includes(e))) return "positivo";
  return "outro";
}

/** Emoji bravo no meio de uma mensagem com texto (para marcar a conversa na fila). */
export const temEmojiBravo = (texto: string) => BRAVOS.slice(0, 6).some((e) => texto.includes(e));

export function idNovo(prefixo = "m"): string {
  return `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
