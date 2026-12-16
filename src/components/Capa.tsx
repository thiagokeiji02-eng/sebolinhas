"use client";

import Image from "next/image";
import { motion } from "motion/react";
import type { Livro } from "@/data/livros";
import { VOO_CAPA } from "./movimento";

/**
 * A capa do livro. O mesmo `layoutId` aparece na estante e na ficha aberta,
 * então o Motion faz o livro "voar" de um lugar para o outro.
 */
export function Capa({ livro, className = "", raio = 10 }: { livro: Livro; className?: string; raio?: number }) {
  return (
    <motion.div
      layoutId={`capa-${livro.id}`}
      transition={VOO_CAPA}
      // borderRadius no style para o Motion corrigir o canto durante o voo (sem distorcer).
      style={{ borderRadius: raio }}
      className={`relative overflow-hidden bg-superficie-2 shadow-1 ${className}`}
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
