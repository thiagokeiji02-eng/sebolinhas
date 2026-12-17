"use client";

import { useState, type CSSProperties } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { REDES, diaDe, estaAtrasada, type Postagem } from "@/data/conteudo";
import { CURVA } from "../movimento";
import { Superficie, chaveLayout, useTela } from "./Cartoes";
import { diaCurto, difDias, inicioSemana, somarDias } from "./datas";
import { ICONE_ETAPA } from "./Marcas";

const SEMANAS = 6;
const TOTAL = SEMANAS * 7;

/** Linha do tempo: cada postagem vai do primeiro prazo até o dia de publicar, com os prazos marcados. */
export function VisaoLinhaTempo({ postagens }: { postagens: Postagem[] }) {
  const { hoje, etapas, abrir, visao } = useTela();
  const [inicio, setInicio] = useState(() => somarDias(inicioSemana(hoje), -7));
  const fim = somarDias(inicio, TOTAL - 1);
  const pos = (d: string) => (Math.min(Math.max(difDias(inicio, d), 0), TOTAL) / TOTAL) * 100;

  const linhas = postagens
    .map((p) => {
      const datas = Object.values(p.prazos).filter(Boolean) as string[];
      const pub = diaDe(p.publicacao);
      const de = [...datas, pub].sort()[0];
      return { p, de, ate: pub };
    })
    .filter(({ de, ate }) => ate >= inicio && de <= fim)
    .sort((a, b) => a.ate.localeCompare(b.ate));

  const semanas = Array.from({ length: SEMANAS }, (_, i) => somarDias(inicio, i * 7));
  const hojeDentro = hoje >= inicio && hoje <= fim;

  return (
    <div className="ct-tempo">
      <div className="ct-cal__barra">
        <div className="ct-cal__nav">
          <button type="button" className="botao-icone" aria-label="Semanas anteriores" onClick={() => setInicio(somarDias(inicio, -14))}>
            <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <h2 className="ct-cal__titulo">
            {diaCurto(inicio)} a {diaCurto(fim)}
          </h2>
          <button type="button" className="botao-icone" aria-label="Próximas semanas" onClick={() => setInicio(somarDias(inicio, 14))}>
            <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="ct-tempo__grade" style={{ "--semanas": SEMANAS } as CSSProperties}>
        <div className="ct-tempo__cabeca">
          <span className="ct-tempo__nome-col">Postagem</span>
          <div className="ct-tempo__eixo">
            {semanas.map((s) => (
              <span key={s} className="ct-tempo__semana tabular">
                {diaCurto(s)}
              </span>
            ))}
          </div>
        </div>
        <div className="ct-tempo__corpo">
          {hojeDentro && (
            <span className="ct-tempo__hoje" style={{ "--x": (pos(hoje) + 100 / TOTAL / 2) / 100 } as CSSProperties} aria-hidden="true">
              <span>hoje</span>
            </span>
          )}
          {linhas.map(({ p, de, ate }, i) => {
            const atrasada = estaAtrasada(p, hoje);
            const chave = chaveLayout(visao, p);
            const esquerda = pos(de);
            const largura = Math.min(Math.max(pos(ate) + 100 / TOTAL - esquerda, 100 / TOTAL), 100 - esquerda);
            return (
              <motion.div
                key={p.id}
                className="ct-tempo__linha"
                variants={{
                  fora: { opacity: 0, x: -6 },
                  dentro: { opacity: 1, x: 0, transition: { duration: 0.22, ease: CURVA, delay: Math.min(i, 6) * 0.018 } },
                }}
              >
                <button type="button" className="ct-tempo__nome" onClick={() => abrir(p.id, chave)}>
                  <Superficie chave={chave} raio={8} />
                  <span className="ct-tempo__titulo">{p.titulo || "Sem título"}</span>
                  <span className="sr-only">
                    , de {diaCurto(de)} a {diaCurto(ate)}
                    {atrasada ? ", atrasada" : ""}
                  </span>
                </button>
                <div className="ct-tempo__pista" aria-hidden="true">
                  <motion.span
                    className={`ct-tempo__barra ${atrasada ? "ct-tempo__barra--atrasada" : ""} ${p.etapa === "publicado" ? "ct-tempo__barra--feita" : ""}`}
                    style={{ left: `${esquerda}%`, width: `${largura}%`, "--rede": REDES[p.redes[0]].cor, transformOrigin: "left" } as CSSProperties}
                    variants={{ fora: { scaleX: 0 }, dentro: { scaleX: 1, transition: { duration: 0.3, ease: CURVA, delay: 0.04 + Math.min(i, 6) * 0.018 } } }}
                  />
                  {etapas
                    .filter((e) => p.prazos[e.id] && p.prazos[e.id]! >= inicio && p.prazos[e.id]! <= fim)
                    .map((e) => {
                      const Icone = ICONE_ETAPA[e.id];
                      return (
                        <span
                          key={e.id}
                          className="ct-tempo__marco"
                          data-atual={e.id === p.etapa || undefined}
                          style={{ left: `${pos(p.prazos[e.id]!) + 100 / TOTAL / 2}%` }}
                          title={`${e.nome}: ${diaCurto(p.prazos[e.id]!)}`}
                        >
                          <Icone size={11} strokeWidth={2} />
                        </span>
                      );
                    })}
                </div>
              </motion.div>
            );
          })}
          {linhas.length === 0 && <p className="ct-vazio-curto">Nenhuma postagem nessas semanas.</p>}
        </div>
      </div>
    </div>
  );
}
