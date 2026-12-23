/*
 * CPF: máscara e conferência dos dígitos. Sem React nem navegador, para servir à sacola e ao servidor.
 */

/** Só os números do CPF, no máximo 11. */
export const digitosCpf = (texto: string) => texto.replace(/\D/g, "").slice(0, 11);

/** Máscara enquanto a pessoa digita: "12345678909" vira "123.456.789-09". */
export function mascaraCpf(texto: string): string {
  const d = digitosCpf(texto);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

/** Confere os dois dígitos finais. Aceita com ou sem pontuação; números a mais ou repetidos não valem. */
export function cpfValido(texto: string): boolean {
  const d = texto.replace(/\D/g, "");
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const digito = (ate: number) => {
    let soma = 0;
    for (let i = 0; i < ate; i++) soma += Number(d[i]) * (ate + 1 - i);
    return ((soma * 10) % 11) % 10;
  };
  return digito(9) === Number(d[9]) && digito(10) === Number(d[10]);
}
