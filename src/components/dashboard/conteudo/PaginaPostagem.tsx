"use client";

import { use, useId } from "react";
import { browser } from "react-dom";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { CURVA } from "../movimento";
import { EstadoVazio } from "../CabecalhoPagina";
import { Conflitos } from "./Conflitos";
import { useHoje } from "./datas";
import { IndicadorSincronizacao } from "./IndicadorSincronizacao";
import { acoes, recarregarConteudo, useConteudo, useStatusSincronizacao } from "./loja";
import { MenuMover } from "./MenuMover";
import { PostagemDetalhe } from "./PostagemDetalhe";
import "./conteudo.css";

/** A postagem em página cheia (o "Abrir como página" do Notion). */
export function PaginaPostagem() {
  use(browser("A postagem fica salva no localStorage deste navegador."));
  const id = useSearchParams().get("id") ?? "";
  const { postagens, etapas } = useConteudo();
  const sync = useStatusSincronizacao();
  const hoje = useHoje();
  const router = useRouter();
  const idTitulo = useId();
  const p = postagens.find((x) => x.id === id);

  if (!p && !sync.carregou) {
    if (!sync.erro)
      return (
        <div className="esqueleto ct-pagina-esqueleto" aria-busy="true" role="status" aria-label="Carregando postagem">
          <div className="esqueleto__bloco esqueleto__bloco--titulo" />
          <div className="esqueleto__bloco esqueleto__bloco--grande" />
        </div>
      );
    return (
      <EstadoVazio
        frase="Não consegui abrir esta postagem agora."
        detalhe={sync.erro}
        acao={
          <button type="button" className="botao botao--secundario" onClick={() => void recarregarConteudo()}>
            Tentar agora
          </button>
        }
      />
    );
  }

  if (!p)
    return (
      <>
        <Conflitos id={id} />
        <EstadoVazio
          frase="Não encontrei essa postagem."
          detalhe="Ela pode ter sido excluída ou criada em outro navegador."
          acao={
            <Link href="/dashboard/conteudo" className="botao botao--secundario">
              Voltar ao conteúdo
            </Link>
          }
        />
      </>
    );

  return (
    <div className="ct-pagina">
      <div className="ct-pagina__barra">
        <Link href="/dashboard/conteudo" className="botao botao--discreto botao--p">
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
          Conteúdo
        </Link>
        <div className="ct-pagina__barra-acoes">
          <IndicadorSincronizacao compacto />
          <MenuMover
            postagem={p}
            etapas={etapas}
            pequeno={false}
            aoExcluir={() => {
              acoes.excluir(p.id);
              router.push("/dashboard/conteudo");
            }}
          />
        </div>
      </div>
      <motion.div
        className="cartao ct-pagina__cartao"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: CURVA }}
      >
        <PostagemDetalhe key={p.id} postagem={p} etapas={etapas} hoje={hoje} modo="pagina" idTitulo={idTitulo} />
      </motion.div>
    </div>
  );
}
