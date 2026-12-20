"use client";

import { useEffect } from "react";
import { useSacola } from "@/lib/sacola";

/** Pagamento aprovado: tira da sacola os livros que a pessoa acabou de comprar. */
export function LimparSacola({ ids }: { ids: string[] }) {
  const { remover } = useSacola();
  const chave = ids.join("|");
  useEffect(() => {
    for (const id of chave.split("|")) if (id) remover(id);
  }, [chave, remover]);
  return null;
}
