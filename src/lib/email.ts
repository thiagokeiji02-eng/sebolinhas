const PARTE = String.raw`[^\s@,;:<>()"\\.\u0000-\u001f]+`;
const EMAIL = new RegExp(String.raw`^${PARTE}(?:\.${PARTE})*@(?:[\p{L}\d](?:[\p{L}\d-]*[\p{L}\d])?\.)+\p{L}{2,}$`, "u");

/** Confere o formato do e-mail. Vale na tela e no servidor, para os dois darem a mesma resposta. */
export function emailValido(email: string): boolean {
  return email.length <= 160 && email.indexOf("@") <= 64 && EMAIL.test(email);
}
