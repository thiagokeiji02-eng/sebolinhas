"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { AnimatePresence, MotionConfig } from "motion/react";
import { livrosDaEstante, livrosDaSaga, parecidos, type Livro } from "@/data/livros";
import { useSacola } from "@/lib/sacola";
import { useFicha } from "./acervo/useFicha";
import { Cabecalho } from "./Cabecalho";
import { Estante } from "./Estante";
import { IconeSeta } from "./Icones";
import { LivroAberto } from "./LivroAberto";
import { Revelar } from "./Revelar";
import { RolagemSuave } from "./RolagemSuave";
import { ProvedorSacola, useSacolaUi } from "./SacolaGaveta";
import { EstanteVazia, VoltamosJa } from "./VoltamosJa";

/** Usada quando o acervo não abriu. Fica fora do componente para ser sempre a mesma lista. */
const SEM_LIVROS: Livro[] = [];

type Props = {
  /**
   * O acervo inteiro: a estante mostra só as novidades, a busca procura em tudo.
   * `null`: não deu para ler o acervo; a estante dá lugar ao aviso de "voltamos já".
   */
  livros: Livro[] | null;
  /** Abertura, acima da estante. */
  abertura: ReactNode;
  /** Seções fixas abaixo da estante (categorias, quem está por trás, etc.). */
  children: ReactNode;
  rodape: ReactNode;
};

/**
 * A loja: guarda o estado compartilhado (livro aberto e sacola) e monta a página.
 * A sacola fica no localStorage (lib/sacola), igual no acervo.
 * MotionConfig reducedMotion="user": com prefers-reduced-motion, o Motion tira
 * deslocamentos e escalas e mantém só os fades.
 */
export function Vitrine({ livros, abertura, children, rodape }: Props) {
  const { ficha, abrir, trocar, fechar, abertoId, voar } = useFicha(livros ?? SEM_LIVROS);

  return (
    <MotionConfig reducedMotion="user">
      {/* Sem o acervo, a sacola não recebe lista nenhuma: assim ela não tira o que a pessoa separou. */}
      <ProvedorSacola pagina="inicio" livros={livros ?? undefined} onAbrirLivro={(l) => abrir(l, null, null)}>
        <VitrineConteudo
          livros={livros}
          abertura={abertura}
          rodape={rodape}
          ficha={ficha}
          abrir={abrir}
          trocar={trocar}
          fechar={fechar}
          abertoId={abertoId}
          voar={voar}
        >
          {children}
        </VitrineConteudo>
      </ProvedorSacola>
    </MotionConfig>
  );
}

function VitrineConteudo({
  livros,
  abertura,
  children,
  rodape,
  ficha,
  abrir,
  trocar,
  fechar,
  abertoId,
  voar,
}: Props & ReturnType<typeof useFicha>) {
  const { ids: sacola, adicionar, remover } = useSacola();
  const { aberta: sacolaAberta, abrirSacola } = useSacolaUi();
  const acervo = livros ?? SEM_LIVROS;
  const estante = useMemo(() => livrosDaEstante(acervo), [acervo]);
  const aberto = ficha?.livro ?? null;

  return (
    <>
      <RolagemSuave />
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-m focus:bg-superficie focus:px-4 focus:py-2 focus:font-semibold focus:text-texto focus:shadow-2 focus:outline-2 focus:outline-offset-2 focus:outline-foco"
      >
        Pular para o conteúdo
      </a>
      <Cabecalho
        pagina="inicio"
        itensNaSacola={sacola.length}
        sacolaAberta={sacolaAberta}
        onAbrirSacola={abrirSacola}
        livros={acervo}
        onAbrirLivro={(l, campo) => abrir(l, null, campo)}
      />

      <main id="conteudo-principal" tabIndex={-1} className="flex-1 outline-none">
        {abertura}

        {/* 3. Chegaram agora: só as novidades, na estante com lupa. */}
        <section
          id="acervo"
          aria-labelledby="titulo-acervo"
          className="mx-auto w-full max-w-[1200px] px-4 py-12 md:px-8 md:py-16 lg:px-12"
        >
          {acervo.length === 0 ? (
            livros ? (
              <EstanteVazia idTitulo="titulo-acervo" />
            ) : (
              <VoltamosJa idTitulo="titulo-acervo" />
            )
          ) : (
            <>
              <Revelar>
                <p className="sobretitulo text-verde-acao">Novidades</p>
                <h2 id="titulo-acervo" className="titulo mt-3 text-[26px] leading-[34px] md:text-[32px] md:leading-10">
                  Chegaram agora
                </h2>
                <p className="mt-3 max-w-[640px] text-lg leading-7 text-texto-2">
                  Os últimos livros que entraram na loja.{" "}
                  <span className="so-toque">Toque num livro para ver de perto.</span>
                  <span className="so-mouse">Passe o mouse para ver de perto.</span>
                </p>
              </Revelar>

              <Revelar className="mt-8 overflow-hidden rounded-g border border-borda bg-superficie px-6 pt-8 pb-4 shadow-1 md:pt-6">
                <Estante
                  livros={estante}
                  abertoId={abertoId}
                  onAbrir={abrir}
                  fim={{ href: "/acervo", total: acervo.length }}
                />
              </Revelar>

              <Revelar className="mt-8 flex justify-center">
                <Link
                  href="/acervo"
                  className="pressionavel inline-flex min-h-14 items-center gap-2 rounded-m bg-verde-acao px-6 py-3 text-center text-lg font-semibold text-superficie tabular-nums hover:bg-verde-acao-hover"
                >
                  Ver o acervo completo ({acervo.length} livros)
                  <IconeSeta />
                </Link>
              </Revelar>
            </>
          )}
        </section>

        {children}
      </main>

      {rodape}

      <AnimatePresence>
        {aberto && ficha && (
          <LivroAberto
            key={ficha.chave}
            livro={aberto}
            voar={voar}
            naSacola={sacola.includes(aberto.id)}
            onAdicionar={() => adicionar(aberto.id)}
            onRemover={() => remover(aberto.id)}
            onVerSacola={() => {
              fechar();
              window.setTimeout(() => abrirSacola(), 60);
            }}
            onFechar={fechar}
            sugestoes={parecidos(aberto, acervo)}
            onEscolherSugestao={trocar}
            volumesSaga={livrosDaSaga(aberto, acervo)}
            idsSacola={sacola}
            onAdicionarVarios={(ids) => ids.forEach((id) => adicionar(id))}
          />
        )}
      </AnimatePresence>
    </>
  );
}
