"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { linkWhatsappLoja } from "@/lib/whatsapp";
import { IconeInstagram } from "./Icones";
import { Simbolo } from "./Logo";
import { useSacolaUi } from "./SacolaGaveta";
import { INSTAGRAM } from "./Secoes";

/*
 * O que aparece no lugar dos livros quando não há livro para mostrar. São dois casos, e a loja
 * nunca põe livros de exemplo no lugar:
 *   - VoltamosJa: não deu para ler o acervo agora (`null`);
 *   - EstanteVazia: o acervo abriu, mas não há livro à venda (lista vazia).
 */

type PropsAviso = {
  /** id do título, para a seção que o cerca usar em aria-labelledby. */
  idTitulo?: string;
};

export function VoltamosJa({ idTitulo }: PropsAviso) {
  const router = useRouter();
  const [tentando, iniciar] = useTransition();
  const [tentou, setTentou] = useState(false);

  // Busca a página de novo sem recarregar: a rolagem e a sacola ficam como estão. Se o acervo
  // voltar, os livros entram no lugar deste aviso.
  const tentarDeNovo = () => {
    if (tentando) return;
    setTentou(true);
    iniciar(() => router.refresh());
  };

  return (
    <Aviso
      idTitulo={idTitulo}
      titulo="Voltamos já"
      texto="Não conseguimos abrir a estante agora. Espere um pouco e tente de novo."
      mensagem="Oi, sebolinhas! Não consegui ver os livros no site. Pode me ajudar?"
      situacao={tentou && !tentando ? "Ainda não deu. Tente de novo daqui a alguns minutos." : ""}
    >
      <button
        type="button"
        aria-disabled={tentando}
        onClick={tentarDeNovo}
        className="pressionavel inline-flex h-12 min-w-[10.5rem] items-center justify-center rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover"
      >
        {tentando ? "Tentando…" : "Tentar de novo"}
      </button>
    </Aviso>
  );
}

export function EstanteVazia({ idTitulo }: PropsAviso) {
  // O acervo abriu e está vazio: a sacola precisa saber disso (e não achar que o catálogo não chegou),
  // para dizer que os livros dela não estão mais à venda em vez de "Não deu para carregar agora".
  const { registrarCatalogo } = useSacolaUi();
  useEffect(() => registrarCatalogo([], () => {}), [registrarCatalogo]);

  return (
    <Aviso
      idTitulo={idTitulo}
      titulo="A estante está vazia por enquanto"
      texto="Nenhum livro à venda no momento. Quando entrar livro novo, ele aparece aqui."
      mensagem="Oi, sebolinhas! Estou procurando um livro. Pode me ajudar?"
    />
  );
}

/** O cartão dos dois avisos: símbolo, título, frase e as ações, com o contato da loja no fim. */
function Aviso({
  idTitulo,
  titulo,
  texto,
  mensagem,
  situacao,
  children,
}: PropsAviso & {
  titulo: string;
  texto: string;
  /** Mensagem já escrita no WhatsApp. */
  mensagem: string;
  /** Resposta do botão, lida em voz alta quando muda. */
  situacao?: string;
  children?: ReactNode;
}) {
  // Sem o número configurado, o contato é o Instagram.
  const whatsapp = linkWhatsappLoja(mensagem);
  return (
    <div className="flex flex-col items-center rounded-g border border-borda bg-superficie px-6 py-12 text-center md:py-16">
      <Simbolo className="h-16 w-auto" />
      <h2 id={idTitulo} className="titulo mt-6 max-w-[20ch] text-[26px] leading-[34px] md:text-[32px] md:leading-10">
        {titulo}
      </h2>
      <p className="mt-3 max-w-[44ch] text-lg leading-7 text-texto-2">{texto}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {children}
        <a
          href={whatsapp ?? INSTAGRAM}
          target="_blank"
          rel="noopener noreferrer"
          className="pressionavel inline-flex h-12 items-center gap-2 rounded-m border-[1.5px] border-verde-acao bg-superficie px-5 font-semibold text-verde-acao hover:bg-verde-suave"
        >
          {!whatsapp && <IconeInstagram />}
          {whatsapp ? "Chamar no WhatsApp" : "Chamar no Instagram"}
        </a>
      </div>
      {situacao !== undefined && (
        <p role="status" className="mt-4 min-h-6 text-texto-2">
          {situacao}
        </p>
      )}
    </div>
  );
}
