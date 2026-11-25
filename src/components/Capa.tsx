"use client";

import Image from "next/image";
import { motion } from "motion/react";
import type { Livro } from "@/data/livros";

export const MOLA_CAPA = { type: "spring", stiffness: 210, damping: 27, mass: 0.9 } as const;

/**
 * A capa do livro. O mesmo `layoutId` aparece na estante e na janela aberta,
 * então o Motion faz o livro "voar" de um lugar para o outro.
 */
export function Capa({ livro, className = "" }: { livro: Livro; className?: string }) {
  return (
    <motion.div
      layoutId={`capa-${livro.id}`}
      transition={MOLA_CAPA}
      className={`capa-volume relative overflow-hidden rounded-l-[2px] rounded-r-[4px] bg-papel ${className}`}
    >
      <Image
        src={livro.capa}
        alt=""
        fill
        sizes="420px"
        draggable={false}
        className="object-cover select-none"
      />
    </motion.div>
  );
}
