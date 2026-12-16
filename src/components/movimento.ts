/** Curva de saída suave do guia de marca: sem mola e sem quique. */
export const EASE_MARCA = [0.2, 0, 0, 1] as const;

/** Hover e foco. */
export const RAPIDO = { duration: 0.15, ease: EASE_MARCA };
/** Abrir menus, gavetas e modais. */
export const ABRIR = { duration: 0.25, ease: EASE_MARCA };
/** A capa voando da estante para a ficha. */
export const VOO_CAPA = { duration: 0.35, ease: EASE_MARCA };
