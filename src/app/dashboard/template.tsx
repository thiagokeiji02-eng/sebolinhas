"use client";

import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { CURVA, sessao } from "@/components/dashboard/movimento";

// Troca entre telas do menu: crossfade curto. Na primeira carga não há fade aqui,
// porque a entrada em cascata dos cartões já cuida disso.
export default function TemplatePainel({ children }: { children: ReactNode }) {
  const [primeira] = useState(() => !sessao.entrou);
  return (
    <motion.div
      initial={primeira ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18, ease: CURVA }}
    >
      {children}
    </motion.div>
  );
}
