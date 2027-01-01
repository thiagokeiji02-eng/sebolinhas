"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, LockKeyhole, MapPin } from "lucide-react";
import { contarItens, tipoDaLista } from "@/data/categorias";
import { formatarPreco, type Livro } from "@/data/livros";
import { MINUTOS_RESERVA, PARCELAS_MAXIMAS, RETIRADA } from "@/data/loja";
import { cpfValido, digitosCpf, mascaraCpf } from "@/lib/cpf";
import { emailValido } from "@/lib/email";
import { formatarCep, guardarPedidoAberto, lerPedidoAberto, linkWhatsappSacola, tentativaDaSacola } from "@/lib/sacola";
import { digitosWhatsapp, formatarWhatsapp, validarWhatsapp } from "@/lib/whatsapp";
import { IconeSeta } from "../Icones";
import { INSTAGRAM } from "../Secoes";

/*
 * Etapa "Finalizar pedido" da sacola: dados, entrega (frete pelo Melhor Envio ou retirada) e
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
  | "cidade"
  | "cpf";

const CHAVE_DADOS = "sebolinhas:dados-compra";

/** Máscara do WhatsApp enquanto a pessoa digita. Aceita o +55 (ou 55) do país na frente, como o `digitosWhatsapp`. */
function mascaraWhatsapp(texto: string): string {
  const d = texto.replace(/\D/g, "");
  const mais = texto.trimStart().startsWith("+");
  if (mais && d.length <= 2) return `+${d}`;
  // Com 55 na frente: é o país quando veio com "+", quando passa de 11 números ou quando o número
  // seguinte não é o 9 do celular (o DDD 55 seguido de celular começa com 9).
  const comPais = d.startsWith("55") && (mais || d.length > 11 || (d.length > 2 && d[2] !== "9"));
  if (!comPais) return formatarWhatsapp(d);
  return `+55 ${formatarWhatsapp(d.slice(2, 13))}`;
}

/** Mensagem de erro. `conversa`: leva junto o link para fazer o pedido pelo WhatsApp, com a lista pronta. */
type Erro = { texto: string; conversa?: boolean };

/** O servidor recalculou e o total é outro: a pessoa confere os valores antes de seguir. */
type MudancaValor = { frases: string[]; total: number };

/** O servidor devolveu um pedido que já existia: a pessoa vê qual é antes de ir para o pagamento. */
type PedidoRepetido = { codigo: string; total: number; checkoutUrl: string; pedidoUrl: string | null };

type RespostaCriar = {
  /** Esta tentativa já tinha criado o pedido. */
  repetido?: boolean;
  /** null quando o pedido repetido já não espera pagamento. */
  checkoutUrl?: string | null;
  codigo?: string;
  pedidoUrl?: string;
  reservaAte?: string;
  erro?: string;
  campo?: Campo | "entrega";
  livros?: string[];
  total?: number;
  /** Só no erro "valor-mudou": os valores de agora. */
  frete?: number;
  precos?: { id: string; preco: number }[];
};

const ERRO_CPF = "Confira o CPF: algum número não bate.";
const CAMPOS: Campo[] = ["nome", "whatsapp", "email", "cep", "frete", "logradouro", "numero", "complemento", "bairro", "cidade", "cpf"];
/** Quanto esperar a resposta do servidor, e quanto esperar o Mercado Pago abrir antes de destravar a tela. */
const ESPERA_RESPOSTA_MS = 30_000;
const ESPERA_ABRIR_MS = 12_000;

/**
 * O que a pessoa já preencheu, para fechar e abrir a sacola sem perder. Fica só na memória da página, e
 * some ao recarregar: o CPF e o endereço não são guardados no aparelho.
 */
type Rascunho = Partial<
  Record<"nome" | "whatsapp" | "email" | "cep" | "numero" | "complemento" | "logradouro" | "bairro" | "cidade" | "uf" | "cpf", string>
> & { entrega?: "envio" | "retirada"; servicoId?: number | null };
let rascunho: Rascunho = {};

const emCentavos = (valor: number) => Math.round(valor * 100);

const ERRO_FRETE: Record<string, Erro> = {
  "cep-invalido": { texto: "Confira o CEP: são 8 números." },
  "cep-inexistente": { texto: "Não encontramos esse CEP. Confira os números." },
  "cep-sem-entrega": {
    texto: `Não achamos entrega para esse CEP. Você pode retirar em ${RETIRADA.cidade} ou combinar com a gente.`,
    conversa: true,
  },
  "pacote-grande": { texto: "São muitos livros para um pedido só. Combine este com a gente.", conversa: true },
  "muitas-consultas": { texto: "Muitas consultas seguidas. Espere alguns minutos e tente de novo." },
};
const ERRO_FRETE_PADRAO: Erro = {
  texto: "Não conseguimos calcular o frete para esse CEP agora. Confira o CEP e tente de novo.",
  conversa: true,
};

const ERRO_PAGAMENTO: Record<string, Erro> = {
  "pagamento-indisponivel": {
    texto: "O pagamento pelo site não está disponível agora. Seus livros continuam na sacola.",
    conversa: true,
  },
  "livro-sem-preco": { texto: "Um dos livros ainda está sem preço. Combine este pedido com a gente.", conversa: true },
  "frete-mudou": { texto: "O valor do frete mudou agora há pouco. Confira a opção nova e continue." },
  "muitos-pedidos": {
    texto: "Não conseguimos abrir mais um pedido agora. Se você já tem um esperando pagamento, continue por ele ou fale com a gente.",
    conversa: true,
  },
  "muitas-tentativas": { texto: "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.", conversa: true },
};
const ERRO_DEMOROU: Erro = {
  texto: "A resposta está demorando. Confira sua conexão e tente de novo: se o pedido já foi criado, você continua por ele.",
};
const ERRO_GERAL: Erro = {
  texto: "Não conseguimos abrir o pagamento agora. Seus livros continuam na sacola: tente de novo em instantes.",
  conversa: true,
};

const prazoTexto = (o: OpcaoFrete) =>
  o.prazoMin === o.prazoMax ? `${o.prazoMax} dias úteis` : `${o.prazoMin} a ${o.prazoMax} dias úteis`;
const nomeServico = (o: OpcaoFrete) =>
  o.servico.toLowerCase().includes(o.empresa.toLowerCase()) ? o.servico : `${o.empresa} ${o.servico}`;

const CLASSE_LINK_ERRO =
  "-ml-1 inline-flex min-h-11 items-center rounded-p px-1 font-semibold underline underline-offset-2";

const CLASSE_CAMPO =
  "h-12 w-full rounded-m border bg-superficie px-3 text-base text-texto placeholder:text-texto-3 focus:border-verde-acao focus:outline-2 focus:outline-offset-1 focus:outline-foco aria-[invalid=true]:border-erro";

/** Máscara do CPF sem tirar o cursor do lugar, para dar para corrigir um número no meio. */
function lerCampoCpf(e: ChangeEvent<HTMLInputElement>): string {
  const campo = e.currentTarget;
  const antes = digitosCpf(campo.value.slice(0, campo.selectionStart ?? campo.value.length)).length;
  const novo = mascaraCpf(campo.value);
  if (campo.value === novo) return novo;
  campo.value = novo;
  let posicao = 0;
  for (let vistos = 0; posicao < novo.length && vistos < antes; posicao++) if (/\d/.test(novo[posicao])) vistos++;
  campo.setSelectionRange(posicao, posicao);
  return novo;
}

export function EtapaPagamento({
  itens: daSacola,
  onVoltar,
  onOcupada,
}: {
  itens: Livro[];
  onVoltar: () => void;
  /** Avisa a gaveta que o pedido está sendo criado, para ela não fechar no meio. */
  onOcupada: (ocupada: boolean) => void;
}) {
  const id = useId();
  const router = useRouter();
  const avisoRef = useRef<HTMLParagraphElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const botaoRef = useRef<HTMLButtonElement>(null);

  const [nome, setNome] = useState(rascunho.nome ?? "");
  const [whatsapp, setWhatsapp] = useState(rascunho.whatsapp ?? "");
  const [email, setEmail] = useState(rascunho.email ?? "");
  const [entrega, setEntrega] = useState<"envio" | "retirada">(rascunho.entrega ?? "envio");
  const [cep, setCep] = useState(rascunho.cep ?? "");
  const [numero, setNumero] = useState(rascunho.numero ?? "");
  const [complemento, setComplemento] = useState(rascunho.complemento ?? "");
  const [logradouro, setLogradouro] = useState(rascunho.logradouro ?? "");
  const [bairro, setBairro] = useState(rascunho.bairro ?? "");
  const [cidade, setCidade] = useState(rascunho.cidade ?? "");
  const [uf, setUf] = useState(rascunho.uf ?? "");
  const [cpf, setCpf] = useState(rascunho.cpf ?? "");

  const [frete, setFrete] = useState<{
    chave: string;
    estado: "carregando" | "pronto" | "erro";
    opcoes: OpcaoFrete[];
    endereco: EnderecoCep | null;
    erro?: Erro;
  } | null>(null);
  const [servicoId, setServicoId] = useState<number | null>(rascunho.servicoId ?? null);

  const [erros, setErros] = useState<Partial<Record<Campo, string>>>({});
  const [erroGeral, setErroGeral] = useState<Erro | null>(null);
  /** Livros que o servidor recusou nesta etapa: saem do pedido na hora. */
  const [recusados, setRecusados] = useState<string[]>([]);
  const [avisoRecusados, setAvisoRecusados] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [mudanca, setMudanca] = useState<MudancaValor | null>(null);
  const [repetido, setRepetido] = useState<PedidoRepetido | null>(null);
  /** O primeiro envio de cada tentativa nesta página: diz se um pedido repetido foi feito com estes mesmos dados. */
  const primeiroEnvioRef = useRef<{ tentativa: string; corpo: string } | null>(null);
  /** Destrava a tela se o Mercado Pago não abrir. null fora dessa espera. */
  const esperaAbrirRef = useRef<number | null>(null);
  /** Preços que o servidor informou nesta etapa e valem mais que os da sacola. */
  const [precosNovos, setPrecosNovos] = useState<Record<string, number>>({});
  const [tentativaFrete, setTentativaFrete] = useState(0);
  const freteConsultadoRef = useRef<string | null>(null);

  // Dados da última compra neste aparelho (nome, WhatsApp e e-mail), para não digitar de novo.
  useEffect(() => {
    try {
      const salvo = JSON.parse(window.localStorage.getItem(CHAVE_DADOS) ?? "null") as
        | { nome?: string; whatsapp?: string; email?: string }
        | null;
      /* eslint-disable react-hooks/set-state-in-effect -- preenche com o que ficou guardado no aparelho */
      if (salvo?.nome) setNome((v) => v || salvo.nome!);
      if (salvo?.whatsapp) setWhatsapp((v) => v || formatarWhatsapp(salvo.whatsapp!));
      if (salvo?.email) setEmail((v) => v || salvo.email!);
      /* eslint-enable react-hooks/set-state-in-effect */
    } catch {
      // sem localStorage: segue em branco
    }
  }, []);

  useEffect(() => {
    rascunho = { nome, whatsapp, email, entrega, cep, numero, complemento, logradouro, bairro, cidade, uf, cpf, servicoId };
  }, [nome, whatsapp, email, entrega, cep, numero, complemento, logradouro, bairro, cidade, uf, cpf, servicoId]);

  useEffect(() => {
    onOcupada(enviando);
    return () => onOcupada(false);
  }, [enviando, onOcupada]);

  /** O pedido existe, mas o Mercado Pago não abriu (ou a pessoa voltou dele): a sacola mostra como continuar. */
  const voltarParaPedido = useCallback(() => {
    if (esperaAbrirRef.current === null) return;
    window.clearTimeout(esperaAbrirRef.current);
    esperaAbrirRef.current = null;
    setEnviando(false);
    router.refresh();
    onVoltar();
  }, [router, onVoltar]);

  useEffect(() => {
    // Voltou do Mercado Pago pelo botão do navegador, com a página guardada na memória dele.
    const aoMostrar = (e: PageTransitionEvent) => {
      if (e.persisted) voltarParaPedido();
    };
    window.addEventListener("pageshow", aoMostrar);
    return () => window.removeEventListener("pageshow", aoMostrar);
  }, [voltarParaPedido]);
  useEffect(
    () => () => {
      if (esperaAbrirRef.current !== null) window.clearTimeout(esperaAbrirRef.current);
    },
    [],
  );

  const itens = useMemo(
    () =>
      daSacola
        .filter((l) => !recusados.includes(l.id))
        .map((l) => (precosNovos[l.id] === undefined ? l : { ...l, preco: precosNovos[l.id] })),
    [daSacola, recusados, precosNovos],
  );

  /**
   * O servidor recusou estes livros: alguém comprou ou reservou há pouco, e a resposta não diz qual dos
   * dois. Saem do pedido, e a vitrine é lida de novo: o vendido some da sacola, o reservado fica com o selo.
   */
  const tirarDoPedido = useCallback(
    (idsRecusados: string[] = []) => {
      router.refresh();
      const saem = itens.filter((l) => idsRecusados.includes(l.id));
      if (saem.length === 0) {
        setErroGeral({ texto: "Um dos livros não está mais disponível. Volte para a sacola e confira a lista." });
        return;
      }
      // Livros que já estão num pedido deste aparelho esperando pagamento (feito em outra aba, por exemplo).
      const pedido = lerPedidoAberto();
      const jaNoPedido = pedido !== null && saem.every((l) => pedido.livros.includes(l.id));
      if (jaNoPedido && saem.length === itens.length) {
        // Todos: a sacola mostra esse pedido, com o caminho para continuar o pagamento.
        onVoltar();
        return;
      }
      const titulos = new Intl.ListFormat("pt-BR").format(saem.map((l) => `“${l.titulo}”`));
      setRecusados((atual) => [...atual, ...saem.map((l) => l.id)]);
      setAvisoRecusados(
        jaNoPedido
          ? saem.length === 1
            ? `${titulos} já está no seu pedido ${pedido.codigo}, esperando pagamento, e ficou fora deste.`
            : `${titulos} já estão no seu pedido ${pedido.codigo}, esperando pagamento, e ficaram fora deste.`
          : saem.length === 1
            ? `${titulos} não está mais disponível e ficou fora do pedido.`
            : `${titulos} não estão mais disponíveis e ficaram fora do pedido.`,
      );
      requestAnimationFrame(() => avisoRef.current?.focus());
    },
    [itens, router, onVoltar],
  );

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
          livros?: string[];
        };
        // Sem o livro recusado a lista muda, e o frete é calculado de novo.
        if (corpo.erro === "livro-indisponivel") tirarDoPedido(corpo.livros);
        if (!resp.ok || !Array.isArray(corpo.opcoes) || corpo.opcoes.length === 0) {
          setFrete({
            chave: chaveFrete,
            estado: "erro",
            opcoes: [],
            endereco: null,
            erro: ERRO_FRETE[corpo.erro ?? ""] ?? ERRO_FRETE_PADRAO,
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
  }, [entrega, cepLimpo, ids, chaveFrete, tirarDoPedido]);

  const freteAtual = frete?.chave === chaveFrete ? frete : null;
  const opcaoEscolhida = freteAtual?.estado === "pronto" ? freteAtual.opcoes.find((o) => o.id === servicoId) ?? null : null;
  const valorFrete = entrega === "retirada" ? 0 : opcaoEscolhida?.preco ?? null;
  const total = valorFrete === null ? null : subtotal + valorFrete;
  const enderecoDoCep = freteAtual?.endereco ?? null;
  // Endereço que o CEP não trouxe (CEP de cidade inteira, ou ViaCEP fora): a pessoa digita.
  const pedeLogradouro = freteAtual?.estado === "pronto" && !enderecoDoCep?.logradouro;
  const pedeBairro = freteAtual?.estado === "pronto" && !enderecoDoCep?.bairro;
  const pedeCidade = freteAtual?.estado === "pronto" && !enderecoDoCep;
  /** Conversa com a gente, com a lista pronta: na retirada e nos erros em que o site não resolve. */
  const linkConversa = useMemo(() => linkWhatsappSacola(itens, entrega === "envio" ? cep : ""), [itens, entrega, cep]);

  function validar(): Partial<Record<Campo, string>> {
    const e: Partial<Record<Campo, string>> = {};
    if ((nome.match(/\p{L}/gu)?.length ?? 0) < 2) e.nome = "Escreva seu nome.";
    const celular = validarWhatsapp(whatsapp);
    if (!celular.ok) e.whatsapp = celular.erro;
    if (!emailValido(email.trim().toLowerCase())) e.email = "Escreva um e-mail válido.";
    if (entrega === "envio") {
      if (cepLimpo.length !== 8) e.cep = "Escreva o CEP com 8 números.";
      else if (freteAtual?.estado === "erro") e.cep = freteAtual.erro?.texto;
      else if (!opcaoEscolhida) e.frete = "Espere o cálculo do frete e escolha uma opção.";
      // O resto do endereço só aparece com o frete calculado.
      if (freteAtual?.estado !== "pronto") return e;
      if (!numero.trim()) e.numero = "Escreva o número (ou “s/n”).";
      if (pedeLogradouro && !logradouro.trim()) e.logradouro = "Escreva a rua.";
      if (pedeBairro && !bairro.trim()) e.bairro = "Escreva o bairro.";
      if (pedeCidade && (!cidade.trim() || !/^[A-Za-z]{2}$/.test(uf.trim()))) e.cidade = "Escreva a cidade e a sigla do estado.";
      const digitos = digitosCpf(cpf);
      if (!digitos) e.cpf = "Escreva o CPF.";
      else if (digitos.length < 11) e.cpf = "Escreva o CPF com 11 números.";
      else if (!cpfValido(digitos)) e.cpf = ERRO_CPF;
    }
    return e;
  }

  function focarPrimeiroErro(e: Partial<Record<Campo, string>>) {
    const primeiro = CAMPOS.find((c) => e[c]);
    if (!primeiro) return;
    requestAnimationFrame(() => {
      const alvo = formRef.current?.querySelector<HTMLElement>(`[data-campo="${primeiro}"]`);
      alvo?.focus();
      alvo?.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  }

  function aoEnviar(ev: FormEvent) {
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
        JSON.stringify({ nome: nome.trim(), whatsapp: digitosWhatsapp(whatsapp), email: email.trim() }),
      );
    } catch {
      // segue sem guardar
    }
    if (total !== null) void abrirPagamento(total);
  }

  /** `totalVisto`: o total que a pessoa viu na tela. Se não for mais esse, o servidor avisa e nada é reservado. */
  async function abrirPagamento(totalVisto: number) {
    if (enviando) return;
    setErroGeral(null);
    // O foco sai do campo antes de o formulário travar (no celular, isso também fecha o teclado).
    botaoRef.current?.focus({ preventScroll: true });
    setEnviando(true);
    try {
      const tentativa = tentativaDaSacola(ids);
      const envio = JSON.stringify({
        livros: ids,
        tentativa,
        cliente: {
          nome: nome.trim(),
          whatsapp: digitosWhatsapp(whatsapp),
          email: email.trim(),
          ...(entrega === "envio" ? { cpf: digitosCpf(cpf) } : {}),
        },
        totalVisto: emCentavos(totalVisto) / 100,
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
      });
      const primeiroEnvio = tentativa !== undefined && primeiroEnvioRef.current?.tentativa !== tentativa;
      if (primeiroEnvio) primeiroEnvioRef.current = { tentativa, corpo: envio };
      const resp = await fetch("/api/pagamento/criar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: envio,
        signal: AbortSignal.timeout(ESPERA_RESPOSTA_MS),
      });
      const corpo = (await resp.json().catch(() => ({}))) as RespostaCriar;
      if (resp.ok && corpo.repetido && !corpo.checkoutUrl && corpo.pedidoUrl) {
        // O pedido desta tentativa já andou (foi pago, por exemplo): a página dele conta o que houve.
        irPara(corpo.pedidoUrl);
        return;
      }
      if (resp.ok && corpo.checkoutUrl) {
        // A sacola lembra deste pedido até o prazo da reserva, para a pessoa voltar ao pagamento.
        if (corpo.codigo && corpo.pedidoUrl) {
          const pagina = new URL(corpo.pedidoUrl, window.location.href);
          guardarPedidoAberto(
            { codigo: corpo.codigo, link: pagina.pathname + pagina.search, livros: ids },
            corpo.reservaAte,
            MINUTOS_RESERVA,
          );
        }
        const mesmosDados = !primeiroEnvio && primeiroEnvioRef.current?.corpo === envio;
        const mesmoTotal = corpo.total === undefined || emCentavos(corpo.total) === emCentavos(totalVisto);
        if (corpo.repetido && !(mesmosDados && mesmoTotal)) {
          setEnviando(false);
          setMudanca(null);
          setRepetido({
            codigo: corpo.codigo ?? "",
            total: corpo.total ?? totalVisto,
            checkoutUrl: corpo.checkoutUrl,
            pedidoUrl: corpo.pedidoUrl ?? null,
          });
          return;
        }
        irPara(corpo.checkoutUrl);
        return;
      }
      setEnviando(false);
      if (corpo.erro === "valor-mudou" && mostrarMudanca(corpo, totalVisto)) return;
      fecharMudanca();
      tratarErro(corpo);
    } catch (falha) {
      setEnviando(false);
      fecharMudanca();
      setErroGeral((falha as { name?: string })?.name === "TimeoutError" ? ERRO_DEMOROU : ERRO_GERAL);
    }
  }

  /** Troca de página. A tela continua travada até lá, mas não para sempre. */
  function irPara(endereco: string) {
    setEnviando(true);
    esperaAbrirRef.current = window.setTimeout(voltarParaPedido, ESPERA_ABRIR_MS);
    window.location.assign(endereco);
  }

  /** Volta para o formulário com o foco no botão de pagar (quem trata um erro de campo muda o foco depois). */
  function fecharMudanca() {
    if (!mudanca) return;
    setMudanca(null);
    requestAnimationFrame(() => botaoRef.current?.focus());
  }

  /** Mostra o que mudou e passa a usar os valores novos. `false` se a resposta não trouxe o total. */
  function mostrarMudanca(corpo: RespostaCriar, totalVisto: number): boolean {
    const novoTotal = corpo.total;
    if (typeof novoTotal !== "number" || !Number.isFinite(novoTotal)) return false;
    const frases: string[] = [];
    const precos: Record<string, number> = {};
    for (const { id: livroId, preco } of corpo.precos ?? []) {
      const livro = itens.find((l) => l.id === livroId);
      if (!livro || emCentavos(livro.preco) === emCentavos(preco)) continue;
      precos[livroId] = preco;
      frases.push(`“${livro.titulo}” mudou de ${formatarPreco(livro.preco)} para ${formatarPreco(preco)}.`);
    }
    const novoFrete = corpo.frete;
    if (entrega === "envio" && opcaoEscolhida && typeof novoFrete === "number" && emCentavos(novoFrete) !== emCentavos(opcaoEscolhida.preco)) {
      frases.push(`O frete mudou de ${formatarPreco(opcaoEscolhida.preco)} para ${formatarPreco(novoFrete)}.`);
      const servico = opcaoEscolhida.id;
      setFrete((f) => f && { ...f, opcoes: f.opcoes.map((o) => (o.id === servico ? { ...o, preco: novoFrete } : o)) });
    }
    if (frases.length === 0) frases.push(`O total mudou de ${formatarPreco(totalVisto)} para ${formatarPreco(novoTotal)}.`);
    if (Object.keys(precos).length > 0) {
      setPrecosNovos((atuais) => ({ ...atuais, ...precos }));
      router.refresh(); // a vitrine e a sacola passam a mostrar o preço novo
    }
    setMudanca({ frases, total: novoTotal });
    return true;
  }

  function tratarErro(corpo: RespostaCriar) {
    switch (corpo.erro) {
      case "livro-indisponivel":
        tirarDoPedido(corpo.livros);
        return;
      case "cep-inexistente": {
        const e = { cep: ERRO_FRETE["cep-inexistente"].texto };
        setErros(e);
        focarPrimeiroErro(e);
        return;
      }
      case "cep-sem-entrega":
      case "pacote-grande":
      case "frete-indisponivel":
        setErroGeral(ERRO_FRETE[corpo.erro] ?? ERRO_FRETE_PADRAO);
        return;
      case "dados-invalidos": {
        const campo = CAMPOS.find((c) => c === corpo.campo);
        if (campo) {
          const e = { [campo]: campo === "cpf" ? ERRO_CPF : "Confira este campo." };
          setErros(e);
          focarPrimeiroErro(e);
        } else setErroGeral({ texto: "Confira os dados e tente de novo." });
        return;
      }
      case "frete-mudou":
        setTentativaFrete((n) => n + 1);
        break;
      case "livro-sem-preco":
        router.refresh(); // a sacola passa a mostrar "A combinar"
        break;
    }
    setErroGeral(ERRO_PAGAMENTO[corpo.erro ?? ""] ?? ERRO_GERAL);
  }

  const campoProps = (campo: Campo, comDica = false) => ({
    "data-campo": campo,
    "aria-invalid": erros[campo] ? (true as const) : undefined,
    "aria-describedby":
      [erros[campo] && `${id}-${campo}-erro`, comDica && `${id}-${campo}-dica`].filter(Boolean).join(" ") || undefined,
  });
  const erroDe = (campo: Campo) =>
    erros[campo] ? (
      <p id={`${id}-${campo}-erro`} className="mt-1.5 text-sm text-erro">
        {erros[campo]}
      </p>
    ) : null;
  const limparErro = (campo: Campo) => setErros((e) => (e[campo] ? { ...e, [campo]: undefined } : e));

  const aviso = avisoRecusados && (
    <p
      ref={avisoRef}
      tabIndex={-1}
      className="rounded-m bg-aviso-fundo px-3 py-2 text-sm leading-6 text-aviso outline-none"
    >
      {avisoRecusados}
    </p>
  );

  if (itens.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-12 text-center">
        {aviso}
        <p className="mt-4 text-texto-2">Não sobrou nenhum livro neste pedido.</p>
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

  if (repetido) {
    return (
      <JaTemPedido
        pedido={repetido}
        enviando={enviando}
        linkConversa={linkConversa}
        onContinuar={() => irPara(repetido.checkoutUrl)}
        onVoltar={() => {
          router.refresh();
          onVoltar();
        }}
      />
    );
  }
  if (mudanca) {
    return (
      <MudouValor
        mudanca={mudanca}
        enviando={enviando}
        onContinuar={() => void abrirPagamento(mudanca.total)}
        onVoltar={fecharMudanca}
      />
    );
  }

  return (
    <form ref={formRef} onSubmit={aoEnviar} noValidate className="flex min-h-0 flex-1 flex-col">
      <div data-lenis-prevent className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-4">
        <div>
          <button
            type="button"
            onClick={onVoltar}
            disabled={enviando}
            className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-m px-2 text-sm font-medium text-texto-2 hover:bg-superficie-2 hover:text-texto disabled:opacity-50"
          >
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden />
            Voltar para a sacola
          </button>
          <p className="mt-1 text-sm leading-6 text-texto-2">
            {contarItens(itens.length, tipoDaLista(itens))} · {formatarPreco(subtotal)}
          </p>
        </div>

        {aviso}

        <fieldset disabled={enviando} className="space-y-4 disabled:opacity-70">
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
                setWhatsapp(mascaraWhatsapp(e.target.value));
                limparErro("whatsapp");
              }}
              className={`${CLASSE_CAMPO} tabular-nums ${erros.whatsapp ? "border-erro" : "border-borda-campo"}`}
            />
            {erroDe("whatsapp")}
          </Campo>
          <Campo id={`${id}-email`} rotulo="E-mail" dica="Vamos mandar as novidades do pedido para este e-mail.">
            <input
              id={`${id}-email`}
              {...campoProps("email", true)}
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

        <fieldset disabled={enviando} className="disabled:opacity-70">
          <legend className="mb-3 text-base font-semibold text-texto">Entrega</legend>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["envio", "Receber em casa", "Frete calculado pelo CEP"],
                ["retirada", `Retirar em ${RETIRADA.cidade}`, "Sem frete"],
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
                {freteAtual?.estado !== "erro" && erroDe("cep")}
              </Campo>

              <p role="status" className="sr-only">
                {freteAtual?.estado === "carregando"
                  ? "Calculando o frete…"
                  : freteAtual?.estado === "pronto"
                    ? `Frete calculado. ${freteAtual.opcoes.length === 1 ? "1 opção" : `${freteAtual.opcoes.length} opções`}, a partir de ${formatarPreco(Math.min(...freteAtual.opcoes.map((o) => o.preco)))}. Agora falta o resto do endereço.`
                    : ""}
              </p>
              {freteAtual?.estado === "carregando" && (
                <p aria-hidden className="text-sm text-texto-2">
                  Calculando o frete…
                </p>
              )}
              {freteAtual?.estado === "erro" && (
                <div role="alert" className="rounded-m bg-aviso-fundo px-3 py-2 text-sm leading-6 text-aviso">
                  <p id={`${id}-cep-erro`}>{freteAtual.erro?.texto}</p>
                  <div className="flex flex-wrap gap-x-4">
                    <button
                      type="button"
                      onClick={() => setTentativaFrete((n) => n + 1)}
                      className={CLASSE_LINK_ERRO}
                    >
                      Calcular de novo
                    </button>
                    {freteAtual.erro?.conversa && <LinkConversa href={linkConversa} className={CLASSE_LINK_ERRO} />}
                  </div>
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
                  <div className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)] items-end gap-3">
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
                  <Campo
                    id={`${id}-cpf`}
                    rotulo="CPF"
                    dica="Os Correios e as transportadoras pedem o CPF de quem recebe."
                  >
                    <input
                      id={`${id}-cpf`}
                      {...campoProps("cpf", true)}
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="000.000.000-00"
                      value={cpf}
                      onChange={(e) => {
                        setCpf(lerCampoCpf(e));
                        limparErro("cpf");
                      }}
                      className={`${CLASSE_CAMPO} max-w-52 tabular-nums ${erros.cpf ? "border-erro" : "border-borda-campo"}`}
                    />
                    {erroDe("cpf")}
                  </Campo>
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
                  {RETIRADA.cidade} · CEP {RETIRADA.cep}
                  <br />
                  {RETIRADA.horario}
                </span>
              </p>
              <p className="mt-2">Pague pelo site e combine o dia da retirada com a gente, ou combine tudo antes.</p>
              <LinkConversa
                href={linkConversa}
                verbo="Combinar"
                className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-m border border-borda bg-superficie px-4 font-semibold text-texto hover:bg-superficie-2"
              />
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
            Você paga no ambiente seguro do Mercado Pago, com Pix, cartão (até {PARCELAS_MAXIMAS}x) ou saldo do Mercado
            Pago. Quando o pagamento abre, separamos estes livros para você por {MINUTOS_RESERVA} minutos.
          </span>
        </p>
      </div>

      <footer className="shrink-0 space-y-2 border-t border-borda bg-superficie-2 px-5 py-4">
        {erros.frete && freteAtual?.estado !== "pronto" && (
          <p role="alert" className="rounded-m bg-aviso-fundo px-3 py-2 text-sm leading-5 text-aviso">
            {erros.frete}
          </p>
        )}
        {erroGeral && (
          <div role="alert" className="rounded-m bg-erro-fundo px-3 py-2 text-sm leading-5 text-erro">
            <p>{erroGeral.texto}</p>
            {erroGeral.conversa && <LinkConversa href={linkConversa} className={CLASSE_LINK_ERRO} />}
          </div>
        )}
        <button
          ref={botaoRef}
          type="submit"
          aria-disabled={enviando}
          aria-busy={enviando}
          className="pressionavel inline-flex h-12 w-full items-center justify-center gap-2 rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover aria-disabled:opacity-70"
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

/** "O frete mudou de… para…": nada segue para o pagamento sem a pessoa ver o total novo. */
function MudouValor({
  mudanca,
  enviando,
  onContinuar,
  onVoltar,
}: {
  mudanca: MudancaValor;
  enviando: boolean;
  onContinuar: () => void;
  onVoltar: () => void;
}) {
  const tituloRef = useRef<HTMLHeadingElement>(null);
  // Também quando muda de novo depois do "Continuar".
  useEffect(() => tituloRef.current?.focus(), [mudanca]);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6">
        <h3 ref={tituloRef} tabIndex={-1} className="text-[20px] leading-7 font-medium outline-none">
          O valor mudou
        </h3>
        <div className="mt-4 space-y-1 rounded-m bg-aviso-fundo px-4 py-3 leading-6 text-aviso">
          {mudanca.frases.map((frase) => (
            <p key={frase}>{frase}</p>
          ))}
        </div>
        <p className="mt-4 text-lg leading-7 font-semibold text-texto tabular-nums">
          Novo total: {formatarPreco(mudanca.total)}
        </p>
        <p className="mt-1 text-sm leading-6 text-texto-2">Nada foi cobrado ainda.</p>
      </div>
      <footer className="shrink-0 space-y-2 border-t border-borda bg-superficie-2 px-5 py-4">
        <button
          type="button"
          onClick={onContinuar}
          aria-disabled={enviando}
          aria-busy={enviando}
          className="pressionavel inline-flex h-12 w-full items-center justify-center gap-2 rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover aria-disabled:opacity-70"
        >
          {enviando ? "Abrindo o Mercado Pago…" : "Continuar"}
          {!enviando && <IconeSeta />}
        </button>
        <button
          type="button"
          onClick={onVoltar}
          disabled={enviando}
          className="pressionavel inline-flex h-12 w-full items-center justify-center rounded-m border border-borda bg-superficie px-5 font-semibold text-texto hover:bg-superficie-2 disabled:opacity-70"
        >
          Voltar
        </button>
      </footer>
    </div>
  );
}

/** Esta tentativa já tinha criado um pedido, com outro total ou outros dados: a pessoa confere antes de pagar. */
function JaTemPedido({
  pedido,
  enviando,
  linkConversa,
  onContinuar,
  onVoltar,
}: {
  pedido: PedidoRepetido;
  enviando: boolean;
  linkConversa: string | null;
  onContinuar: () => void;
  onVoltar: () => void;
}) {
  const tituloRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => tituloRef.current?.focus(), []);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6">
        <h3 ref={tituloRef} tabIndex={-1} className="text-[20px] leading-7 font-medium outline-none">
          Você já tem um pedido com estes livros
        </h3>
        <p className="mt-4 leading-6 text-texto-2">
          O pedido {pedido.codigo} está esperando pagamento. Ele vale com os dados e a entrega que você escolheu quando
          ele foi criado.
        </p>
        <p className="mt-4 text-lg leading-7 font-semibold text-texto tabular-nums">Total: {formatarPreco(pedido.total)}</p>
        {pedido.pedidoUrl && (
          <a
            href={pedido.pedidoUrl}
            className="-ml-1 mt-1 inline-flex min-h-11 items-center rounded-p px-1 font-semibold text-verde-acao underline underline-offset-2"
          >
            Ver o pedido
          </a>
        )}
        <p className="mt-2 text-sm leading-6 text-texto-2">Precisa mudar alguma coisa nele? Fale com a gente antes de pagar.</p>
        <LinkConversa href={linkConversa} verbo="Falar" className={`${CLASSE_LINK_ERRO} text-verde-acao`} />
      </div>
      <footer className="shrink-0 space-y-2 border-t border-borda bg-superficie-2 px-5 py-4">
        <button
          type="button"
          onClick={() => !enviando && onContinuar()}
          aria-disabled={enviando}
          aria-busy={enviando}
          className="pressionavel inline-flex h-12 w-full items-center justify-center gap-2 rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover aria-disabled:opacity-70"
        >
          {enviando ? "Abrindo o Mercado Pago…" : "Continuar o pagamento"}
          {!enviando && <IconeSeta />}
        </button>
        <button
          type="button"
          onClick={onVoltar}
          disabled={enviando}
          className="pressionavel inline-flex h-12 w-full items-center justify-center rounded-m border border-borda bg-superficie px-5 font-semibold text-texto hover:bg-superficie-2 disabled:opacity-70"
        >
          Voltar para a sacola
        </button>
      </footer>
    </div>
  );
}

/** Leva o pedido para a conversa com a gente. Sem o número da loja configurado, abre o Instagram. */
function LinkConversa({
  href,
  verbo = "Pedir",
  className,
}: {
  href: string | null;
  verbo?: "Pedir" | "Combinar" | "Falar";
  className: string;
}) {
  return (
    <a href={href ?? INSTAGRAM} target="_blank" rel="noopener noreferrer" className={className}>
      {verbo} pelo {href ? "WhatsApp" : "Instagram"}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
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
      {dica && <p id={`${id}-dica`} className="mt-1.5 text-xs text-texto-3">{dica}</p>}
    </div>
  );
}
