import type { Metadata } from "next";
import { Suspense } from "react";
import { CascaAcervo } from "@/components/acervo/CascaAcervo";
import { TituloAoAbrir } from "@/components/livro/chegada";
import { LivroCarregando } from "@/components/livro/LivroCarregando";
import { LivroForaDaEstante } from "@/components/livro/LivroForaDaEstante";
import { PaginaLivro } from "@/components/livro/PaginaLivro";
import { VoltarParaLista } from "@/components/livro/VoltarParaLista";
import { Rodape } from "@/components/Secoes";
import { VoltamosJa } from "@/components/VoltamosJa";
import { formatarPrecoLivro, separarEstado } from "@/data/livros";
import { carregarLivrosSiteServidor } from "@/lib/acervo/servidor";
import { autorConhecido } from "@/lib/autor";
import { imagemParaCompartilhar } from "@/lib/fotos";
import { acharLivro, linkLivro } from "@/lib/linkLivro";

type Props = { params: Promise<{ livro: string }> };

/** Livro ainda sem foto: o link compartilhado mostra a marca. */
const IMAGEM_DA_MARCA = { url: "/marca/compartilhar.png", width: 1080, height: 1080, alt: "Seboreando" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { livro: pedaco } = await params;
  const livros = await carregarLivrosSiteServidor();
  if (!livros) return {};
  const livro = acharLivro(livros, pedaco);
  if (!livro) return { title: "Livro não encontrado · Seboreando", robots: { index: false, follow: true } };

  const autor = autorConhecido(livro.autor);
  const nome = autor ? `${livro.titulo}, de ${autor}` : livro.titulo;
  const { categoria, descricao } = separarEstado(livro.estado);
  const preco = livro.preco > 0 ? `${formatarPrecoLivro(livro.preco)}.` : "Preço a combinar.";
  const description = [
    livro.reservado ? "Reservado no momento." : "",
    preco,
    `Livro usado, em estado ${categoria.toLowerCase()}.`,
    descricao,
    "Exemplar único no Seboreando.",
  ]
    .filter(Boolean)
    .join(" ");

  const foto = imagemParaCompartilhar(livro);
  const imagem = foto ? { url: foto, width: 1200, height: 630, alt: `Foto do exemplar: ${nome}` } : IMAGEM_DA_MARCA;
  return {
    title: `${nome} · Seboreando`,
    description,
    alternates: { canonical: linkLivro(livro) },
    openGraph: {
      type: "website",
      siteName: "Seboreando",
      locale: "pt_BR",
      url: linkLivro(livro),
      title: nome,
      description,
      images: [imagem],
    },
    twitter: { card: foto ? "summary_large_image" : "summary", title: nome, description, images: [imagem] },
  };
}

export default function PaginaDoLivro({ params }: Props) {
  return (
    <CascaAcervo pagina="livro" rodape={<Rodape />}>
      <div className="mx-auto w-full max-w-[1400px] px-4 pt-3 pb-16 md:px-8 md:pt-6 md:pb-24 lg:px-12">
        <TituloAoAbrir />
        <VoltarParaLista />
        <Suspense fallback={<LivroCarregando />}>
          <Conteudo params={params} />
        </Suspense>
      </div>
    </CascaAcervo>
  );
}

async function Conteudo({ params }: Props) {
  const { livro: pedaco } = await params;
  const livros = await carregarLivrosSiteServidor();
  if (!livros) {
    return (
      <div className="mt-4">
        <VoltamosJa />
      </div>
    );
  }
  const livro = acharLivro(livros, pedaco);
  if (!livro) return <LivroForaDaEstante livros={livros} />;
  return <PaginaLivro livro={livro} livros={livros} />;
}
