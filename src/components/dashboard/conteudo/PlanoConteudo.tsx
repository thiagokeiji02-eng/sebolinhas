import type { CSSProperties } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  AVATARES_APOIO,
  AVATAR_PRINCIPAL,
  CATEGORIAS_CONTEUDO,
  DIVISAO_AVATARES,
  LINHA_EDITORIAL,
  type CategoriaConteudo,
} from "@/data/planoConteudo";
import { CabecalhoPagina } from "../CabecalhoPagina";
import "./plano.css";

const ordem = (i: number) => ({ "--i": i }) as CSSProperties;

export function PlanoConteudo() {
  return (
    <div className="pc">
      <Link href="/dashboard/conteudo" className="botao botao--discreto botao--p pc-voltar">
        <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
        Conteúdo
      </Link>
      <CabecalhoPagina titulo="Categorias de conteúdo" descricao="Com quem a gente fala e a intenção de cada postagem." />

      <div className="pc-linha entra" style={ordem(1)}>
        <p className="pc-linha__frase">{LINHA_EDITORIAL.frase}</p>
        <p>{LINHA_EDITORIAL.apoio}</p>
      </div>

      <section className="pc-secao entra" style={ordem(2)} aria-labelledby="pc-avatares">
        <h2 id="pc-avatares">Com quem a gente fala</h2>
        <h3 className="pc-avatar">{AVATAR_PRINCIPAL.nome}</h3>
        <p className="pc-rotulo">Avatar principal</p>
        <dl className="pc-perfil">
          {AVATAR_PRINCIPAL.perfil.map((p) => (
            <Dado key={p.rotulo} rotulo={p.rotulo} texto={p.texto} />
          ))}
        </dl>
        <h4 className="pc-subtitulo">O que trava a compra, e como o conteúdo responde</h4>
        <dl className="pc-travas">
          {AVATAR_PRINCIPAL.travas.map((t) => (
            <div key={t.trava}>
              <dt>{t.trava}</dt>
              <dd>{t.resposta}</dd>
            </div>
          ))}
        </dl>
        <h4 className="pc-subtitulo">Avatares de apoio</h4>
        <dl className="pc-travas">
          {AVATARES_APOIO.map((a) => (
            <div key={a.nome}>
              <dt>{a.nome}</dt>
              <dd>{a.texto}</dd>
            </div>
          ))}
        </dl>
        <p className="pc-nota">{DIVISAO_AVATARES}</p>
      </section>

      <nav className="pc-secao entra" style={ordem(3)} aria-labelledby="pc-hoje">
        <h2 id="pc-hoje">O que você quer que aconteça hoje?</h2>
        <ul className="pc-escolha">
          {CATEGORIAS_CONTEUDO.map((c) => (
            <li key={c.id}>
              <a href={`#${c.id}`}>
                <span>{c.objetivo}</span>
                <strong>{c.nome}</strong>
              </a>
            </li>
          ))}
        </ul>
        <p className="pc-nota">
          Cada conteúdo tem uma categoria só. Se parecer ter duas, escolha a que você mais quer que aconteça.
        </p>
      </nav>

      <section className="pc-secao entra" style={ordem(4)} aria-labelledby="pc-categorias">
        <h2 id="pc-categorias">As seis categorias</h2>
        {CATEGORIAS_CONTEUDO.map((c) => (
          <CartaoCategoria key={c.id} c={c} />
        ))}
        <p className="pc-nota">
          Datas como Natal e Dia do Leitor são a ocasião, não a categoria: o post de Natal pode emocionar, indicar ou vender.
        </p>
      </section>
    </div>
  );
}

function CartaoCategoria({ c }: { c: CategoriaConteudo }) {
  return (
    // tabIndex -1: o link da escolha rápida leva o foco junto, para teclado e leitor de tela.
    <article id={c.id} tabIndex={-1} className="cartao pc-categoria" aria-labelledby={`${c.id}-nome`}>
      <div>
        <h3 id={`${c.id}-nome`}>{c.nome}</h3>
        <p>{c.intencao}</p>
        <p className="pc-rotulo pc-categoria__rotulo">A pessoa termina pensando</p>
        <p className="pc-categoria__pensamento">{c.pensamento}</p>
      </div>
      <dl className="pc-categoria__dados">
        <Dado largo rotulo="Use no dia em que" texto={c.quando} />
        <Dado largo destaque rotulo="Gancho para a nostálgica das sagas" texto={c.gancho} />
        <Dado rotulo="Formatos" texto={c.formatos} />
        <Dado rotulo="Quadro fixo" texto={c.quadro} />
        <Dado rotulo="Convite" texto={c.convite} />
        <Dado rotulo="Deu certo se crescer" texto={c.sinal} />
        <div className="pc-dado pc-dado--largo">
          <dt className="pc-rotulo">Exemplos das nossas pautas</dt>
          {c.exemplos.length ? (
            c.exemplos.map((e) => <dd key={e}>{e}</dd>)
          ) : (
            <dd>Categoria nova, ainda sem pauta.</dd>
          )}
        </div>
      </dl>
    </article>
  );
}

function Dado({ rotulo, texto, largo, destaque }: { rotulo: string; texto: string; largo?: boolean; destaque?: boolean }) {
  return (
    <div className={`pc-dado${largo ? " pc-dado--largo" : ""}`}>
      <dt className="pc-rotulo">{rotulo}</dt>
      <dd className={destaque ? "pc-gancho" : undefined}>{texto}</dd>
    </div>
  );
}
