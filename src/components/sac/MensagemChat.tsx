"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import type { Conversa, Mensagem } from "@/lib/sac/tipos";
import { ATENDENTE, LIMITE_MENSAGEM } from "@/lib/sac/config";
import { formatarPrecoLivro } from "@/data/livros";
import { formatarWhatsapp, linkWhatsappLoja, validarWhatsapp } from "@/lib/whatsapp";
import { INSTAGRAM } from "@/components/Secoes";
import { SeloReservado } from "@/components/SeloEstado";

export function MensagemChat({
  m,
  ultima,
  conversa,
  aoEscolher,
  aoDeixarRecado,
  aoAvaliar,
}: {
  m: Mensagem;
  /** É a última mensagem da conversa: só ela mostra botões de atalho ativos. */
  ultima: boolean;
  conversa: Conversa;
  aoEscolher: (rotulo: string, valor: string) => void;
  aoDeixarRecado: (dados: { nome: string; whatsapp: string; mensagem: string }) => void;
  aoAvaliar: (nota: number) => void;
}) {
  if (m.autor === "sistema") {
    const entrou = m.tipo === "entrou";
    return (
      <p className="sac-sistema" data-simples={entrou ? undefined : ""}>
        {entrou && (
          <span className="sac-avatar" aria-hidden="true">
            {(m.nome ?? ATENDENTE.nome).slice(0, 1)}
          </span>
        )}
        {m.texto}
      </p>
    );
  }

  const quem =
    m.autor === "cliente" ? "Você" : m.autor === "equipe" ? (m.nome ?? "Equipe Seboreando") : "Seboreando";

  // Formulário de recado: só enquanto a pessoa ainda não deixou nome e contato.
  const mostraRecado = m.tipo === "recado" && conversa.foraDoHorario && !conversa.whatsapp && conversa.estado === "esperando";
  // Nota de 1 a 5: só na última pergunta e enquanto ela não foi respondida. Continua disponível
  // mesmo se a pessoa escreveu antes de avaliar (a conversa reabre, a pergunta fica).
  const ultimaAvaliacao = [...conversa.mensagens].reverse().find((x) => x.tipo === "avaliacao");
  const respondida = conversa.avaliacoes
    ? conversa.avaliacoes.some((a) => a.pergunta === m.id)
    : conversa.avaliacao !== undefined; // conversas antigas, sem histórico
  const mostraNotas = m.tipo === "avaliacao" && ultimaAvaliacao?.id === m.id && !respondida;

  return (
    <>
      <span className="sac-msg__quem">
        {m.autor === "equipe" && (
          <span className="sac-avatar" aria-hidden="true">
            {(m.nome ?? "E").slice(0, 1)}
          </span>
        )}
        {quem}
        <span className="sac-sr">:</span>
      </span>
      <p className="sac-balao">{m.texto}</p>

      {m.livros && m.livros.length > 0 && (
        <ul className="sac-livros">
          {m.livros.map((l) => (
            <li key={l.id}>
              <Link className="sac-livro" href={l.href}>
                <span>
                  <span className="sac-livro__titulo">{l.titulo}</span>
                  {l.autor && <span className="sac-livro__autor">{l.autor}</span>}
                </span>
                <span className="sac-livro__lado">
                  <span className="sac-livro__preco">{formatarPrecoLivro(l.preco)}</span>
                  {l.reservado && <SeloReservado />}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {m.link && (
        <Link className="sac-link" href={m.link.href}>
          {m.link.rotulo}
        </Link>
      )}
      {m.contato !== undefined && <BotaoContato mensagem={m.contato} />}

      {ultima && m.chips && m.chips.length > 0 && (
        <ul className="sac-chips" aria-label="Atalhos">
          {m.chips.map((c) => (
            <li key={c.valor}>
              <button type="button" className="sac-chip" onClick={() => aoEscolher(c.rotulo, c.valor)}>
                {c.rotulo}
              </button>
            </li>
          ))}
        </ul>
      )}

      {mostraRecado && <FormRecado aoEnviar={aoDeixarRecado} />}
      {mostraNotas && <Notas aoAvaliar={aoAvaliar} />}
    </>
  );
}

/** Leva ao WhatsApp da loja com a mensagem já escrita; sem o número configurado, ao Instagram. */
function BotaoContato({ mensagem }: { mensagem: string }) {
  const whatsapp = linkWhatsappLoja(mensagem);
  return (
    <a className="sac-acao" href={whatsapp ?? INSTAGRAM} target="_blank" rel="noopener noreferrer">
      {whatsapp ? "Chamar no WhatsApp" : "Chamar no Instagram"}
      <span className="sac-sr"> (abre em nova aba)</span>
    </a>
  );
}

function FormRecado({ aoEnviar }: { aoEnviar: (d: { nome: string; whatsapp: string; mensagem: string }) => void }) {
  const uid = useId();
  const idErro = `${uid}-erro`;
  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState<{ campo: "nome" | "whatsapp" | "mensagem"; texto: string } | null>(null);
  const nomeRef = useRef<HTMLInputElement>(null);
  const whatsappRef = useRef<HTMLInputElement>(null);
  const mensagemRef = useRef<HTMLTextAreaElement>(null);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) {
      setErro({ campo: "nome", texto: "Escreva seu nome." });
      nomeRef.current?.focus();
      return;
    }
    const valido = validarWhatsapp(whatsapp);
    if (!valido.ok) {
      setErro({ campo: "whatsapp", texto: valido.erro });
      whatsappRef.current?.focus();
      return;
    }
    if (!mensagem.trim()) {
      setErro({ campo: "mensagem", texto: "Conte em poucas palavras o que você precisa." });
      mensagemRef.current?.focus();
      return;
    }
    setErro(null);
    aoEnviar({
      nome: nome.trim().slice(0, 80),
      whatsapp: formatarWhatsapp(valido.digitos),
      mensagem: mensagem.trim().slice(0, LIMITE_MENSAGEM),
    });
  };

  return (
    <form className="sac-cartao" onSubmit={enviar} noValidate aria-label="Deixar recado">
      <label className="sac-campo">
        Seu nome
        <input
          ref={nomeRef}
          value={nome}
          onChange={(e) => {
            setNome(e.target.value);
            if (erro?.campo === "nome") setErro(null);
          }}
          aria-invalid={erro?.campo === "nome" || undefined}
          aria-describedby={erro?.campo === "nome" ? idErro : undefined}
          autoComplete="given-name"
          maxLength={80}
        />
      </label>
      <label className="sac-campo">
        WhatsApp com DDD
        <input
          ref={whatsappRef}
          value={whatsapp}
          onChange={(e) => {
            setWhatsapp(formatarWhatsapp(e.target.value));
            if (erro?.campo === "whatsapp") setErro(null);
          }}
          aria-invalid={erro?.campo === "whatsapp" || undefined}
          aria-describedby={erro?.campo === "whatsapp" ? idErro : undefined}
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="(11) 98765-4321"
        />
      </label>
      <label className="sac-campo">
        Mensagem
        <textarea
          ref={mensagemRef}
          rows={3}
          value={mensagem}
          onChange={(e) => {
            setMensagem(e.target.value);
            if (erro?.campo === "mensagem") setErro(null);
          }}
          aria-invalid={erro?.campo === "mensagem" || undefined}
          aria-describedby={erro?.campo === "mensagem" ? idErro : undefined}
          maxLength={LIMITE_MENSAGEM}
        />
      </label>
      {erro && (
        <p id={idErro} className="sac-erro" role="alert">
          {erro.texto}
        </p>
      )}
      <button type="submit" className="sac-acao">
        Deixar recado
      </button>
    </form>
  );
}

function Notas({ aoAvaliar }: { aoAvaliar: (nota: number) => void }) {
  const rotulos = ["Muito ruim", "Ruim", "Mais ou menos", "Bom", "Ótimo"];
  return (
    <div className="sac-cartao">
      <fieldset className="sac-notas">
        <legend>De 1 a 5</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className="sac-nota"
            aria-label={`${n}: ${rotulos[n - 1]}`}
            onClick={() => aoAvaliar(n)}
          >
            {n}
          </button>
        ))}
      </fieldset>
      <p className="sac-notas__legenda" aria-hidden="true">
        <span>Ruim</span>
        <span>Ótimo</span>
      </p>
    </div>
  );
}
