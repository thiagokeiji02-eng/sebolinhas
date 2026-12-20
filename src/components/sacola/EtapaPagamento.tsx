"use client";

import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, LockKeyhole, MapPin } from "lucide-react";
import { formatarPreco, type Livro } from "@/data/livros";
import { MINUTOS_RESERVA, PARCELAS_MAXIMAS, RETIRADA } from "@/data/loja";
import { formatarCep, linkWhatsappSacola } from "@/lib/sacola";
import { IconeSeta } from "../Icones";

/*
 * Etapa "Pagar agora" da sacola: dados, entrega (frete pelo Melhor Envio ou retirada) e
 * ida ao Mercado Pago. O preço que vale é o do servidor; aqui é só para a pessoa ver.
 */

type OpcaoFrete = { id: number; servico: string; empresa: string; preco: number; prazoMin: number; prazoMax: number };
type EnderecoCep = { logradouro: string; bairro: string; cidade: string; uf: string };
type Campo =
  | "nome"
  | "whatsapp"
  | "email"
  | "cep"
  | "frete"
  | "numero"
  | "complemento"
  | "logradouro"
  | "bairro"
  | "cidade";

const CHAVE_DADOS = "sebolinhas:dados-compra";

const MENSAGEM_FRETE: Record<string, string> = {
  "cep-inexistente": "Não encontramos esse CEP. Confira os números.",
  "cep-sem-entrega": "As transportadoras não entregam nesse CEP. Você pode retirar com a gente.",
  "pacote-grande": "São muitos livros para um pacote só. Fale com a gente pelo WhatsApp.",
  "livro-indisponivel": "Um dos livros da sacola não está mais disponível.",
  "muitas-consultas": "Muitas consultas seguidas. Espere um minuto e tente de novo.",
};
const ERRO_FRETE_PADRAO =
  "Não conseguimos calcular o frete para esse CEP agora. Confira o CEP ou escolha retirar com a gente.";
const ERRO_GERAL =
  "Não conseguimos abrir o pagamento agora. Seus livros continuam na sacola; tente de novo em instantes ou peça pelo WhatsApp.";

function formatarWhatsapp(texto: string) {
  const d = texto.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

const prazoTexto = (o: OpcaoFrete) =>
  o.prazoMin === o.prazoMax ? `${o.prazoMax} dias úteis` : `${o.prazoMin} a ${o.prazoMax} dias úteis`;
const nomeServico = (o: OpcaoFrete) =>
  o.servico.toLowerCase().includes(o.empresa.toLowerCase()) ? o.servico : `${o.empresa} ${o.servico}`;

const CLASSE_CAMPO =
  "h-12 w-full rounded-m border bg-superficie px-3 text-base text-texto placeholder:text-texto-3 focus:border-verde-acao focus:outline-2 focus:outline-offset-1 focus:outline-foco aria-[invalid=true]:border-erro";

export function EtapaPagamento({
  itens,
  onVoltar,
  onRemover,
}: {
  itens: Livro[];
  onVoltar: () => void;
  onRemover: (id: string) => void;
}) {
  const id = useId();
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [entrega, setEntrega] = useState<"envio" | "retirada">("envio");
  const [cep, setCep] = useState("");
  const [numero, setNumero] = useState("");
  const [complemento, setComplemento] = useState("");
  const [logradouro, setLogradouro] = useState("");
  const [bairro, setBairro] = useState("");
  const [cidade, setCidade] = useState("");
  const [uf, setUf] = useState("");

  const [frete, setFrete] = useState<{
    chave: string;
    estado: "carregando" | "pronto" | "erro";
    opcoes: OpcaoFrete[];
    endereco: EnderecoCep | null;
    erro?: string;
  } | null>(null);
  const [servicoId, setServicoId] = useState<number | null>(null);

  const [erros, setErros] = useState<Partial<Record<Campo, string>>>({});
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [avisoRetirados, setAvisoRetirados] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [tentativaFrete, setTentativaFrete] = useState(0);
  const freteConsultadoRef = useRef<string | null>(null);

  // Dados da última compra neste aparelho (nome, WhatsApp e e-mail), para não digitar de novo.
  useEffect(() => {
    try {
      const salvo = JSON.parse(window.localStorage.getItem(CHAVE_DADOS) ?? "null") as
        | { nome?: string; whatsapp?: string; email?: string }
        | null;
      /* eslint-disable react-hooks/set-state-in-effect -- preenche com o que ficou guardado no aparelho */
      if (salvo?.nome) setNome(salvo.nome);
      if (salvo?.whatsapp) setWhatsapp(formatarWhatsapp(salvo.whatsapp));
      if (salvo?.email) setEmail(salvo.email);
      /* eslint-enable react-hooks/set-state-in-effect */
    } catch {
      // sem localStorage: segue em branco
    }
    tituloRef.current?.focus({ preventScroll: true });
  }, []);

  const ids = useMemo(() => itens.map((l) => l.id), [itens]);
  const subtotal = useMemo(() => itens.reduce((s, l) => s + l.preco, 0), [itens]);
  const cepLimpo = cep.replace(/\D/g, "");
  const chaveFrete = `${cepLimpo}:${ids.join(",")}:${tentativaFrete}`;

  // Calcula o frete assim que o CEP fica completo (e de novo se a sacola mudar).
  useEffect(() => {
    if (entrega !== "envio" || cepLimpo.length !== 8 || ids.length === 0) return;
    if (freteConsultadoRef.current === chaveFrete) return;
    freteConsultadoRef.current = chaveFrete;
    let concluido = false;
    const controle = new AbortController();
    setFrete({ chave: chaveFrete, estado: "carregando", opcoes: [], endereco: null });
    fetch("/api/frete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cep: cepLimpo, livros: ids }),
      signal: controle.signal,
    })
      .then(async (resp) => {
        concluido = true;
        const corpo = (await resp.json().catch(() => ({}))) as {
          opcoes?: OpcaoFrete[];
          endereco?: EnderecoCep | null;
          erro?: string;
        };
        if (!resp.ok || !Array.isArray(corpo.opcoes) || corpo.opcoes.length === 0) {
          setFrete({
            chave: chaveFrete,
            estado: "erro",
            opcoes: [],
            endereco: null,
            erro: MENSAGEM_FRETE[corpo.erro ?? ""] ?? ERRO_FRETE_PADRAO,
          });
          return;
        }
        const opcoes = corpo.opcoes;
        setFrete({ chave: chaveFrete, estado: "pronto", opcoes, endereco: corpo.endereco ?? null });
        setServicoId((atual) => (atual && opcoes.some((o) => o.id === atual) ? atual : opcoes[0].id));
        if (corpo.endereco) {
          setCidade(corpo.endereco.cidade);
          setUf(corpo.endereco.uf);
          setLogradouro(corpo.endereco.logradouro);
          setBairro(corpo.endereco.bairro);
        }
        setErros((e) => ({ ...e, cep: undefined, frete: undefined }));
      })
      .catch((e: unknown) => {
        if ((e as { name?: string })?.name === "AbortError") return;
        concluido = true;
        setFrete({ chave: chaveFrete, estado: "erro", opcoes: [], endereco: null, erro: ERRO_FRETE_PADRAO });
      });
    return () => {
      controle.abort();
      // Cancelada no meio (trocou para retirada, por exemplo): pode consultar de novo depois.
      if (!concluido && freteConsultadoRef.current === chaveFrete) freteConsultadoRef.current = null;
    };
  }, [entrega, cepLimpo, ids, chaveFrete]);

  const freteAtual = frete?.chave === chaveFrete ? frete : null;
  const opcaoEscolhida = freteAtual?.estado === "pronto" ? freteAtual.opcoes.find((o) => o.id === servicoId) ?? null : null;
  const valorFrete = entrega === "retirada" ? 0 : opcaoEscolhida?.preco ?? null;
  const total = valorFrete === null ? null : subtotal + valorFrete;
  const enderecoDoCep = freteAtual?.endereco ?? null;
  // Endereço que o CEP não trouxe (CEP de cidade inteira, ou ViaCEP fora): a pessoa digita.
  const pedeLogradouro = freteAtual?.estado === "pronto" && !enderecoDoCep?.logradouro;
  const pedeBairro = freteAtual?.estado === "pronto" && !enderecoDoCep?.bairro;
  const pedeCidade = freteAtual?.estado === "pronto" && !enderecoDoCep;
  const whatsappRetirada = useMemo(() => linkWhatsappSacola(itens), [itens]);

  function validar(): Partial<Record<Campo, string>> {
    const e: Partial<Record<Campo, string>> = {};
    if (nome.trim().length < 2) e.nome = "Escreva seu nome.";
    const w = whatsapp.replace(/\D/g, "");
    if (w.length !== 10 && w.length !== 11) e.whatsapp = "Escreva o WhatsApp com DDD, por exemplo (67) 99999-1234.";
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) e.email = "Escreva um e-mail válido. O Mercado Pago manda o recibo para ele.";
    if (entrega === "envio") {
      if (cepLimpo.length !== 8) e.cep = "Escreva o CEP com 8 números.";
      else if (freteAtual?.estado === "erro") e.cep = freteAtual.erro;
      else if (!opcaoEscolhida) e.frete = "Espere o cálculo do frete e escolha uma opção.";
      if (!numero.trim()) e.numero = "Escreva o número (ou “s/n”).";
      if (pedeLogradouro && !logradouro.trim()) e.logradouro = "Escreva a rua.";
      if (pedeBairro && !bairro.trim()) e.bairro = "Escreva o bairro.";
      if (pedeCidade && (!cidade.trim() || !/^[A-Za-z]{2}$/.test(uf.trim()))) e.cidade = "Escreva a cidade e a sigla do estado.";
    }
    return e;
  }

  function focarPrimeiroErro(e: Partial<Record<Campo, string>>) {
    const ordem: Campo[] = ["nome", "whatsapp", "email", "cep", "frete", "logradouro", "numero", "complemento", "bairro", "cidade"];
    const primeiro = ordem.find((c) => e[c]);
    if (!primeiro) return;
    requestAnimationFrame(() => {
      const alvo = formRef.current?.querySelector<HTMLElement>(`[data-campo="${primeiro}"]`);
      alvo?.focus();
      alvo?.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  }

  async function aoEnviar(ev: FormEvent) {
    ev.preventDefault();
    if (enviando) return;
    setErroGeral(null);
    const e = validar();
    setErros(e);
    if (Object.keys(e).length > 0) {
      focarPrimeiroErro(e);
      return;
    }
    try {
      window.localStorage.setItem(
        CHAVE_DADOS,
        JSON.stringify({ nome: nome.trim(), whatsapp: whatsapp.replace(/\D/g, ""), email: email.trim() }),
      );
    } catch {
      // segue sem guardar
    }

    setEnviando(true);
    try {
      const resp = await fetch("/api/pagamento/criar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          livros: ids,
          cliente: { nome: nome.trim(), whatsapp: whatsapp.replace(/\D/g, ""), email: email.trim() },
          entrega:
            entrega === "retirada"
              ? { tipo: "retirada" }
              : {
                  tipo: "envio",
                  cep: cepLimpo,
                  servicoId,
                  numero: numero.trim(),
                  complemento: complemento.trim(),
                  logradouro: logradouro.trim(),
                  bairro: bairro.trim(),
                  cidade: cidade.trim(),
                  uf: uf.trim(),
                },
        }),
      });
      const corpo = (await resp.json().catch(() => ({}))) as {
        checkoutUrl?: string;
        erro?: string;
        campo?: Campo | "entrega";
        livros?: string[];
      };
      if (resp.ok && corpo.checkoutUrl) {
        window.location.assign(corpo.checkoutUrl);
        return; // continua "enviando" até a página trocar
      }
      setEnviando(false);
      tratarErro(corpo);
    } catch {
      setEnviando(false);
      setErroGeral(ERRO_GERAL);
    }
  }

  function tratarErro(corpo: { erro?: string; campo?: Campo | "entrega"; livros?: string[] }) {
    switch (corpo.erro) {
      case "livro-indisponivel": {
        const fora = itens.filter((l) => corpo.livros?.includes(l.id));
        for (const l of fora) onRemover(l.id);
        setAvisoRetirados(
          fora.length === 1
            ? `Ah, que pena: “${fora[0].titulo}” acabou de ser reservado por outra pessoa. Tiramos ele da sua sacola.`
            : `Ah, que pena: ${fora.length || "alguns"} livros acabaram de ser reservados por outra pessoa. Tiramos eles da sua sacola.`,
        );
        tituloRef.current?.focus();
        return;
      }
      case "livro-sem-preco":
        setErroGeral("Um dos livros ainda não tem preço. Volte para a sacola e peça esse pelo WhatsApp.");
        return;
      case "frete-mudou":
        setTentativaFrete((n) => n + 1);
        setErroGeral("O valor do frete mudou agora há pouco. Confira a nova opção e toque em pagar de novo.");
        return;
      case "cep-inexistente":
      case "cep-sem-entrega":
      case "pacote-grande":
      case "frete-indisponivel": {
        const e = { cep: MENSAGEM_FRETE[corpo.erro] ?? ERRO_FRETE_PADRAO };
        setErros(e);
        focarPrimeiroErro(e);
        return;
      }
      case "muitos-pedidos":
        setErroGeral(
          "Já existem pedidos abertos esperando pagamento com este WhatsApp. Termine um deles (o link está no seu e-mail) ou fale com a gente.",
        );
        return;
      case "muitas-tentativas":
        setErroGeral("Muitas tentativas seguidas. Espere alguns minutos e tente de novo.");
        return;
      case "dados-invalidos": {
        const campo = corpo.campo && corpo.campo !== "entrega" ? corpo.campo : null;
        if (campo) {
          const e = { [campo]: "Confira este campo." };
          setErros(e);
          focarPrimeiroErro(e);
        } else setErroGeral("Confira os dados e tente de novo.");
        return;
      }
      default:
        setErroGeral(ERRO_GERAL);
    }
  }

  const campoProps = (campo: Campo) => ({
    "data-campo": campo,
    "aria-invalid": erros[campo] ? (true as const) : undefined,
    "aria-describedby": erros[campo] ? `${id}-${campo}-erro` : undefined,
  });
  const erroDe = (campo: Campo) =>
    erros[campo] ? (
      <p id={`${id}-${campo}-erro`} className="mt-1.5 text-sm text-erro">
        {erros[campo]}
      </p>
    ) : null;
  const limparErro = (campo: Campo) => setErros((e) => (e[campo] ? { ...e, [campo]: undefined } : e));

  if (itens.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-12 text-center">
        {avisoRetirados && <p className="mb-4 rounded-m bg-aviso-fundo px-3 py-2 text-sm text-aviso">{avisoRetirados}</p>}
        <p className="text-texto-2">Sua sacola ficou vazia.</p>
        <button
          type="button"
          onClick={onVoltar}
          className="pressionavel mt-4 inline-flex h-12 items-center rounded-m bg-verde-acao px-5 font-semibold text-superficie"
        >
          Voltar para a sacola
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={aoEnviar} noValidate className="flex min-h-0 flex-1 flex-col">
      <div data-lenis-prevent className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-4">
        <div>
          <button
            type="button"
            onClick={onVoltar}
            className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-m px-2 text-sm font-medium text-texto-2 hover:bg-superficie-2 hover:text-texto"
          >
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden />
            Voltar para a sacola
          </button>
          <h3 ref={tituloRef} tabIndex={-1} className="titulo mt-2 text-[22px] leading-7 text-texto outline-none">
            Pagar agora
          </h3>
          <p className="mt-1 text-sm leading-6 text-texto-2">
            {itens.length === 1 ? "1 livro" : `${itens.length} livros`} · {formatarPreco(subtotal)}
          </p>
        </div>

        {avisoRetirados && (
          <p role="status" className="rounded-m bg-aviso-fundo px-3 py-2 text-sm leading-6 text-aviso">
            {avisoRetirados}
          </p>
        )}

        <fieldset className="space-y-4">
          <legend className="mb-3 text-base font-semibold text-texto">Seus dados</legend>
          <Campo id={`${id}-nome`} rotulo="Nome">
            <input
              id={`${id}-nome`}
              {...campoProps("nome")}
              autoComplete="name"
              value={nome}
              maxLength={120}
              onChange={(e) => {
                setNome(e.target.value);
                limparErro("nome");
              }}
              className={`${CLASSE_CAMPO} ${erros.nome ? "border-erro" : "border-borda-campo"}`}
            />
            {erroDe("nome")}
          </Campo>
          <Campo id={`${id}-whatsapp`} rotulo="WhatsApp com DDD">
            <input
              id={`${id}-whatsapp`}
              {...campoProps("whatsapp")}
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="(67) 99999-1234"
              value={whatsapp}
              onChange={(e) => {
                setWhatsapp(formatarWhatsapp(e.target.value));
                limparErro("whatsapp");
              }}
              className={`${CLASSE_CAMPO} tabular-nums ${erros.whatsapp ? "border-erro" : "border-borda-campo"}`}
            />
            {erroDe("whatsapp")}
          </Campo>
          <Campo id={`${id}-email`} rotulo="E-mail" dica="O Mercado Pago manda o recibo para ele.">
            <input
              id={`${id}-email`}
              {...campoProps("email")}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="off"
              spellCheck={false}
              value={email}
              maxLength={160}
              onChange={(e) => {
                setEmail(e.target.value);
                limparErro("email");
              }}
              className={`${CLASSE_CAMPO} ${erros.email ? "border-erro" : "border-borda-campo"}`}
            />
            {erroDe("email")}
          </Campo>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-base font-semibold text-texto">Entrega</legend>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["envio", "Receber em casa", "Frete calculado pelo CEP"],
                ["retirada", "Retirar com a gente", "Sem frete"],
              ] as const
            ).map(([valor, rotulo, sub]) => (
              <label
                key={valor}
                className={`flex min-h-16 cursor-pointer flex-col justify-center rounded-m border px-3 py-2.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-foco ${
                  entrega === valor ? "border-verde-acao bg-verde-suave" : "border-borda bg-superficie hover:bg-superficie-2"
                }`}
              >
                <input
                  type="radio"
                  name={`${id}-entrega`}
                  value={valor}
                  checked={entrega === valor}
                  onChange={() => {
                    setEntrega(valor);
                    setErros({});
                  }}
                  className="sr-only"
                />
                <span className="font-semibold text-texto">{rotulo}</span>
                <span className="text-xs text-texto-2">{sub}</span>
              </label>
            ))}
          </div>

          {entrega === "envio" ? (
            <div className="mt-4 space-y-4">
              <Campo id={`${id}-cep`} rotulo="CEP">
                <input
                  id={`${id}-cep`}
                  {...campoProps("cep")}
                  inputMode="numeric"
                  autoComplete="postal-code"
                  placeholder="00000-000"
                  value={cep}
                  onChange={(e) => {
                    setCep(formatarCep(e.target.value));
                    limparErro("cep");
                    limparErro("frete");
                  }}
                  className={`${CLASSE_CAMPO} max-w-44 tabular-nums ${erros.cep ? "border-erro" : "border-borda-campo"}`}
                />
                {erroDe("cep")}
              </Campo>

              {freteAtual?.estado === "carregando" && (
                <p role="status" aria-busy="true" className="text-sm text-texto-2">
                  Calculando o frete…
                </p>
              )}
              {freteAtual?.estado === "erro" && !erros.cep && (
                <div role="alert" className="rounded-m bg-aviso-fundo px-3 py-2 text-sm leading-6 text-aviso">
                  <p>{freteAtual.erro}</p>
                  <button
                    type="button"
                    onClick={() => setTentativaFrete((n) => n + 1)}
                    className="-ml-1 mt-1 inline-flex min-h-11 items-center rounded-p px-1 font-semibold underline underline-offset-2"
                  >
                    Calcular de novo
                  </button>
                </div>
              )}

              {freteAtual?.estado === "pronto" && (
                <>
                  <fieldset aria-describedby={erros.frete ? `${id}-frete-erro` : undefined}>
                    <legend className="mb-2 text-sm font-medium text-texto-2">Escolha o frete</legend>
                    <div className="space-y-2">
                      {freteAtual.opcoes.map((o, i) => (
                        <label
                          key={o.id}
                          className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-m border px-3 py-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-foco ${
                            servicoId === o.id ? "border-verde-acao bg-verde-suave" : "border-borda bg-superficie hover:bg-superficie-2"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`${id}-frete`}
                            data-campo={i === 0 ? "frete" : undefined}
                            checked={servicoId === o.id}
                            onChange={() => {
                              setServicoId(o.id);
                              limparErro("frete");
                            }}
                            className="h-[18px] w-[18px] shrink-0 accent-verde-acao"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block font-medium text-texto">
                              {nomeServico(o)}
                              {i === 0 && freteAtual.opcoes.length > 1 && (
                                <span className="ml-2 inline-block whitespace-nowrap rounded-p bg-superficie-2 px-1.5 py-0.5 text-xs font-medium text-texto-2">
                                  mais barato
                                </span>
                              )}
                            </span>
                            <span className="block text-sm text-texto-2">{prazoTexto(o)}</span>
                          </span>
                          <span className="shrink-0 font-semibold tabular-nums">{formatarPreco(o.preco)}</span>
                        </label>
                      ))}
                    </div>
                    {erroDe("frete")}
                  </fieldset>

                  {enderecoDoCep && (
                    <p className="flex items-start gap-2 text-sm leading-6 text-texto-2">
                      <MapPin size={16} strokeWidth={1.75} aria-hidden className="mt-1 shrink-0" />
                      <span>
                        {[enderecoDoCep.logradouro, enderecoDoCep.bairro].filter(Boolean).join(", ")}
                        {enderecoDoCep.logradouro || enderecoDoCep.bairro ? " · " : ""}
                        {enderecoDoCep.cidade}/{enderecoDoCep.uf}
                      </span>
                    </p>
                  )}
                  {pedeLogradouro && (
                    <Campo id={`${id}-logradouro`} rotulo="Rua">
                      <input
                        id={`${id}-logradouro`}
                        {...campoProps("logradouro")}
                        autoComplete="address-line1"
                        value={logradouro}
                        maxLength={120}
                        onChange={(e) => {
                          setLogradouro(e.target.value);
                          limparErro("logradouro");
                        }}
                        className={`${CLASSE_CAMPO} ${erros.logradouro ? "border-erro" : "border-borda-campo"}`}
                      />
                      {erroDe("logradouro")}
                    </Campo>
                  )}
                  <div className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)] gap-3">
                    <Campo id={`${id}-numero`} rotulo="Número">
                      <input
                        id={`${id}-numero`}
                        {...campoProps("numero")}
                        autoComplete="address-line2"
                        value={numero}
                        maxLength={20}
                        onChange={(e) => {
                          setNumero(e.target.value);
                          limparErro("numero");
                        }}
                        className={`${CLASSE_CAMPO} ${erros.numero ? "border-erro" : "border-borda-campo"}`}
                      />
                    </Campo>
                    <Campo id={`${id}-complemento`} rotulo="Complemento" opcional>
                      <input
                        id={`${id}-complemento`}
                        {...campoProps("complemento")}
                        placeholder="Apto, bloco…"
                        value={complemento}
                        maxLength={60}
                        onChange={(e) => setComplemento(e.target.value)}
                        className={`${CLASSE_CAMPO} border-borda-campo`}
                      />
                    </Campo>
                  </div>
                  {erroDe("numero")}
                  {pedeBairro && (
                    <Campo id={`${id}-bairro`} rotulo="Bairro">
                      <input
                        id={`${id}-bairro`}
                        {...campoProps("bairro")}
                        value={bairro}
                        maxLength={80}
                        onChange={(e) => {
                          setBairro(e.target.value);
                          limparErro("bairro");
                        }}
                        className={`${CLASSE_CAMPO} ${erros.bairro ? "border-erro" : "border-borda-campo"}`}
                      />
                      {erroDe("bairro")}
                    </Campo>
                  )}
                  {pedeCidade && (
                    <div className="grid grid-cols-[minmax(0,1fr)_5rem] gap-3">
                      <Campo id={`${id}-cidade`} rotulo="Cidade">
                        <input
                          id={`${id}-cidade`}
                          {...campoProps("cidade")}
                          autoComplete="address-level2"
                          value={cidade}
                          maxLength={80}
                          onChange={(e) => {
                            setCidade(e.target.value);
                            limparErro("cidade");
                          }}
                          className={`${CLASSE_CAMPO} ${erros.cidade ? "border-erro" : "border-borda-campo"}`}
                        />
                      </Campo>
                      <Campo id={`${id}-uf`} rotulo="UF">
                        <input
                          id={`${id}-uf`}
                          autoComplete="address-level1"
                          value={uf}
                          maxLength={2}
                          onChange={(e) => {
                            setUf(e.target.value.toUpperCase());
                            limparErro("cidade");
                          }}
                          className={`${CLASSE_CAMPO} uppercase ${erros.cidade ? "border-erro" : "border-borda-campo"}`}
                        />
                      </Campo>
                    </div>
                  )}
                  {pedeCidade && erroDe("cidade")}
                </>
              )}
            </div>
          ) : (
            <div className="mt-4 rounded-m border border-borda bg-superficie-2 px-4 py-3 text-sm leading-6 text-texto-2">
              <p className="flex items-start gap-2">
                <MapPin size={16} strokeWidth={1.75} aria-hidden className="mt-1 shrink-0" />
                <span>
                  <strong className="font-semibold text-texto">{RETIRADA.endereco}</strong>
                  <br />
                  CEP {RETIRADA.cep} · {RETIRADA.horario}
                </span>
              </p>
              <p className="mt-2">Pague agora e combine o dia da retirada com a gente, ou combine tudo pelo WhatsApp.</p>
              {whatsappRetirada && (
                <a
                  href={whatsappRetirada}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-m border border-borda bg-superficie px-4 font-semibold text-texto hover:bg-superficie-2"
                >
                  Combinar pelo WhatsApp
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
              )}
            </div>
          )}
        </fieldset>

        <dl className="space-y-1.5 border-t border-borda pt-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-texto-2">Livros</dt>
            <dd className="tabular-nums">{formatarPreco(subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-texto-2">{entrega === "retirada" ? "Retirada" : "Frete"}</dt>
            <dd className="tabular-nums">
              {entrega === "retirada" ? "Grátis" : valorFrete === null ? "Informe o CEP" : formatarPreco(valorFrete)}
            </dd>
          </div>
          <div className="flex justify-between gap-4 pt-1 text-base font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{total === null ? "—" : formatarPreco(total)}</dd>
          </div>
        </dl>

        <p className="flex items-start gap-2 text-xs leading-5 text-texto-3">
          <LockKeyhole size={14} strokeWidth={1.75} aria-hidden className="mt-0.5 shrink-0" />
          <span>
            Você paga no ambiente seguro do Mercado Pago, com Pix, cartão (até {PARCELAS_MAXIMAS}x) ou boleto. Separamos
            estes livros para você por {MINUTOS_RESERVA} minutos.
          </span>
        </p>
      </div>

      <footer className="shrink-0 space-y-2 border-t border-borda bg-superficie-2 px-5 py-4">
        {erroGeral && (
          <p role="alert" className="rounded-m bg-erro-fundo px-3 py-2 text-sm leading-5 text-erro">
            {erroGeral}
          </p>
        )}
        <button
          type="submit"
          disabled={enviando}
          aria-busy={enviando}
          className="pressionavel inline-flex h-12 w-full items-center justify-center gap-2 rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover disabled:opacity-70"
        >
          {enviando
            ? "Abrindo o Mercado Pago…"
            : total === null
              ? "Ir para o pagamento"
              : `Ir para o pagamento (${formatarPreco(total)})`}
          {!enviando && <IconeSeta />}
        </button>
      </footer>
    </form>
  );
}

function Campo({
  id,
  rotulo,
  dica,
  opcional,
  children,
}: {
  id: string;
  rotulo: string;
  dica?: string;
  opcional?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-texto">
        {rotulo}
        {opcional && <span className="font-normal text-texto-3"> (opcional)</span>}
      </label>
      {children}
      {dica && <p className="mt-1.5 text-xs text-texto-3">{dica}</p>}
    </div>
  );
}
