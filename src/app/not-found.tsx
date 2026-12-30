import type { Metadata } from "next";
import Link from "next/link";
import { IconeSeta } from "@/components/Icones";
import { Logo } from "@/components/Logo";
import { Rodape } from "@/components/Secoes";

export const metadata: Metadata = {
  title: "Página não encontrada · Seboreando",
};

/** 404 do site: endereço que não existe. O livro que saiu do acervo tem o aviso dele em livro/[livro]. */
export default function NaoEncontrada() {
  return (
    <>
      <header className="bg-fundo">
        <div className="mx-auto flex max-w-[1200px] items-center px-4 py-3 md:px-8 md:py-4 lg:px-12">
          <Link href="/" className="-mx-1 inline-flex min-h-11 items-center rounded-p px-1" aria-label="Seboreando, início">
            <Logo versao="cor" pequeno className="h-9 md:h-11" />
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center">
        <div className="mx-auto w-full max-w-[640px] px-4 py-16 md:px-8 md:py-24">
          <p className="sobretitulo text-cobre-texto">Erro 404</p>
          <h1 className="titulo mt-3 text-[48px] leading-[0.98] md:text-[64px]">
            esta página não está na estante
          </h1>
          <p className="mt-4 text-lg leading-7 text-texto-2">
            O endereço pode ter mudado ou ter sido digitado com algum erro. Os livros continuam aqui: comece pela
            página inicial ou procure no acervo.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/acervo"
              className="pressionavel inline-flex min-h-12 items-center gap-2 rounded-m bg-verde-acao px-5 py-3 font-semibold text-superficie hover:bg-verde-acao-hover"
            >
              Ver o acervo completo
              <IconeSeta />
            </Link>
            <Link
              href="/"
              className="pressionavel inline-flex min-h-12 items-center rounded-m border-[1.5px] border-verde-acao bg-superficie px-5 py-3 font-semibold text-verde-acao hover:bg-verde-suave"
            >
              Voltar à página inicial
            </Link>
          </div>
        </div>
      </main>

      <Rodape />
    </>
  );
}
