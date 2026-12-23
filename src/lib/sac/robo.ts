// O robô do atendimento: lê a mensagem, decide o assunto e responde.
// Textos e gatilhos ficam em intencoes.ts; aqui só fica a lógica e as regras de passagem (7.4).
// Sem a equipe no chat (EQUIPE_NO_CHAT, em config.ts), o que precisa de gente vai para o WhatsApp da loja.

import { linkAcervo } from "@/data/categorias";
import { formatarWhatsapp, validarWhatsapp } from "@/lib/whatsapp";
import { CONFIRMAR_A_CADA_MS, EQUIPE_NO_CHAT, estaNoHorario } from "./config";
import {
  acharCep,
  acharCodigo,
  buscarLivros,
  dadosDoTexto,
  nomeProcurado,
  rotuloProcurado,
  pedeLivro,
  semSaudacao,
  temOQueBuscar,
  termosDaBusca,
} from "./consultas";
import {
  ATALHOS,
  DESISTE,
  JA_PAGOU,
  LINK_DO_PEDIDO,
  INTENCOES,
  NAO,
  DEFEITO,
  NAO_RECEBI,
  PEDE_CONTATO,
  PRONTA,
  PERGUNTA_FOTO,
  PERGUNTA_USADO,
  PROBLEMA_PAGAMENTO,
  R,
  SIM,
  citar,
  citarSeContar,
  nomeDaIntencao,
} from "./intencoes";
import { bate, contem, cortar, idNovo, lerPalavras, soEmoji, temEmojiBravo } from "./texto";
import type { Contexto, Conversa, IntencaoId, Mensagem } from "./tipos";

type Nova = Omit<Mensagem, "id" | "em">;

export type Entrada = { texto: string; comando?: string };

const CHIPS_RESOLVEU = [
  { rotulo: "Sim", valor: "sim" },
  { rotulo: "Não", valor: "nao" },
];

/** Uma mensagem do robô pronta para entrar na conversa. */
export function mensagem(dados: Nova, deslocamento = 0): Mensagem {
  return { id: idNovo(), em: Date.now() + deslocamento, ...dados };
}

/** "Já faz 15 dias", "há 2 semanas": a pessoa está esperando um pedido. */
const ESPERA_LONGA =
  /\b(?:faz|h[aá]|j[aá])\b[^.!?]{0,20}?\b(?:\d+|uma?|dois|duas|tr[eê]s|quatro|cinco|quinze|vinte|trinta|v[aá]ri[oa]s|muit[oa]s)\s+(?:dias?|semanas?|m[eê]s(?:es)?)\b/i;

/** O livro chegou com problema ("veio rasgado", "mandaram o livro errado"); "tem livro rasgado?" não conta. */
const RECEBEU = ["veio", "vieram", "chegou", "chegaram", "recebi", "recebido", "mandaram", "enviaram"];
const DEFEITO_CLARO = ["defeito*", "veio errado", "livro errado", "veio outro"];
const temDefeito = (texto: string) =>
  tem(texto, DEFEITO_CLARO) || (tem(texto, DEFEITO) && (tem(texto, RECEBEU) || !/\?\s*$/.test(texto)));

/** Não recebeu ou está esperando o pedido. */
const naoRecebeu = (texto: string) => tem(texto, NAO_RECEBI) || ESPERA_LONGA.test(texto);

/** Pontua cada assunto pelos gatilhos encontrados (expressões valem mais). */
export function detectar(textoOriginal: string): { id: IntencaoId; pontos: number }[] {
  // Trechos mascarados (cartão, CPF) não contam: "•••• 1111" não é número de pedido.
  const texto = textoOriginal.replace(/•[•\s.-]*\d{0,4}/g, " ");
  // "Vocês têm Percy Jackson pra vender?" é pedido de livro, não oferta de livros.
  const ps = lerPalavras(pedeLivro(texto) ? texto.replace(/\b(?:pra|para|a|à) vend(?:er|a)\b/gi, " ") : texto);
  // Cada palavra conta uma vez por assunto ("troca" bate com "troca" e com "trocar", mas vale 1);
  // expressões ("nao chegou") valem o número de palavras.
  const achados = INTENCOES.map((i) => {
    const soltas = i.gatilhos.filter((g) => !g.includes(" "));
    const palavrasQueBatem = ps.filter((p) => soltas.some((g) => bate(p, g))).length;
    const expressoes = i.gatilhos
      .filter((g) => g.includes(" "))
      .reduce((soma, g) => (contem(ps, g) ? soma + g.split(" ").length : soma), 0);
    return { id: i.id, pontos: palavrasQueBatem + expressoes };
  }).filter((x) => x.pontos > 0);
  // "Como funciona?" sozinho é "como comprar"; "como funciona a troca?" é troca.
  const pagamento = achados.find((a) => a.id === "pagamento");
  if (pagamento && contem(ps, "como funciona") && achados.some((a) => a.id !== "pagamento" && a.id !== "elogio")) {
    pagamento.pontos -= 2;
    if (pagamento.pontos <= 0) achados.splice(achados.indexOf(pagamento), 1);
  }
  // Esperando há dias ou semanas: é o pedido.
  if (ESPERA_LONGA.test(texto)) {
    const p = achados.find((a) => a.id === "pedido");
    if (p) p.pontos += 2;
    else achados.push({ id: "pedido", pontos: 2 });
  }
  // Com o código do pedido na frase, prazo e entrega são do pedido, não de uma compra nova.
  const frete = achados.find((a) => a.id === "frete");
  if (frete && acharCodigo(texto)) {
    const p = achados.find((a) => a.id === "pedido");
    if (p) p.pontos += frete.pontos;
    else achados.push({ id: "pedido", pontos: frete.pontos });
    achados.splice(achados.indexOf(frete), 1);
  }
  // "Paguei no Pix e a página diz falta pagar": é o pedido. Cobrança errada continua sendo pagamento.
  if (pagamento && achados.includes(pagamento) && tem(texto, JA_PAGOU) && !tem(texto, PROBLEMA_PAGAMENTO)) {
    const p = achados.find((a) => a.id === "pedido");
    if (p) p.pontos += pagamento.pontos;
    else achados.push({ id: "pedido", pontos: pagamento.pontos });
    achados.splice(achados.indexOf(pagamento), 1);
  } else if (achados.length === 0 && tem(texto, JA_PAGOU)) {
    achados.push({ id: "pedido", pontos: 1 });
  }
  // CEP conta como frete; código de pedido sozinho ("SB-1001"), como pedido.
  if (acharCep(texto) && !acharCodigo(texto)) {
    const f = achados.find((a) => a.id === "frete");
    if (f) f.pontos += 2;
    else achados.push({ id: "frete", pontos: 2 });
  } else if (achados.length === 0 && acharCodigo(texto)) {
    achados.push({ id: "pedido", pontos: 1 });
  }
  return achados.sort((a, b) => b.pontos - a.pontos);
}

const tem = (texto: string, lista: string[]) => {
  const ps = lerPalavras(texto);
  return lista.some((g) => contem(ps, g));
};

/** "sim" / "não" curtos, para o "Isso resolveu?" e perguntas parecidas. */
function simOuNao(texto: string): "sim" | "nao" | null {
  const ps = lerPalavras(texto);
  if (ps.length === 0 || ps.length > 5) return null;
  if (NAO.some((g) => contem(ps, g))) return "nao";
  if (SIM.some((g) => contem(ps, g))) return "sim";
  return null;
}

/** Em poucas palavras, a pessoa não quer seguir com a pergunta ("não", "sei lá", "deixa"). */
const desiste = (texto: string) => lerPalavras(texto).length <= 3 && tem(texto, DESISTE);

export type Resultado = {
  respostas: Nova[];
  conversa: Conversa;
  /** Precisa dos livros e o acervo ainda não abriu: carregue o catálogo e chame de novo com `acervoTentado`. */
  semAcervo?: boolean;
  /** Pedido de aviso a gravar. A resposta depende de ele chegar à loja (acoes.ts). */
  avisar?: { livro: string; whatsapp: string };
};

/**
 * Responde à última mensagem da pessoa. Recebe a conversa já com a mensagem dela
 * e devolve as respostas do robô e a conversa atualizada (estado, contexto, contadores).
 * Se a conversa não está com o robô, não responde nada.
 * `acervoTentado`: o catálogo já foi carregado (ou tentou e falhou) para esta mensagem.
 */
export function responder(c0: Conversa, entrada: Entrada, acervoTentado = false): Resultado {
  let c: Conversa = { ...c0, robo: { ...c0.robo }, pedidos: [...c0.pedidos] };
  const respostas: Nova[] = [];
  const diz = (m: Nova) => respostas.push(m);
  const fim = (): Resultado => ({ respostas, conversa: c });
  const contexto = (ctx: Contexto) => (c.robo.contexto = ctx);
  const perguntarResolveu = (assunto: IntencaoId) => {
    diz({ autor: "robo", texto: R.resolveu, chips: CHIPS_RESOLVEU });
    contexto({ tipo: "resolveu", assunto });
  };

  /**
   * Com um pedido na conversa, a mensagem pronta cita o código e um resumo curto do que a pessoa já
   * escreveu, seja qual for o assunto ("vou no Reclame Aqui" depois de "cadê o SB-1001").
   */
  const comPedido = (pronta: string): string => {
    const codigo = c.pedidosCitados?.at(-1);
    if (!codigo) return pronta;
    const inicio = pronta.split("\n")[0];
    const abertura = inicio.includes(codigo)
      ? inicio
      : inicio.startsWith(PRONTA.oi.slice(0, -1)) // "Vim pelo chat do site", sem assunto próprio
        ? PRONTA.pedido(codigo)
        : `${inicio} É sobre o pedido ${codigo}.`;
    const falas: string[] = [];
    let tamanho = 0;
    for (const m of [...c.mensagens].reverse()) {
      if (m.autor !== "cliente" || lerPalavras(m.texto).length < 3) continue;
      const fala = `“${cortar(m.texto.trim(), 140)}”`;
      if (falas.includes(fala)) continue;
      if (tamanho + fala.length > 360) break;
      falas.unshift(fala);
      tamanho += fala.length;
    }
    return cortar([abertura, ...falas].join("\n"), 700);
  };

  /** Responde e mostra o botão para falar com a loja, com a mensagem `pronta` já escrita. */
  const comContato = (texto: string, prontaBase: string): Resultado => {
    const pronta = comPedido(prontaBase);
    diz({ autor: "robo", texto, contato: pronta });
    c.robo = { contexto: { tipo: "contato", pronta }, naoEntendeu: 0, naoResolveu: 0 };
    return fim();
  };

  /**
   * O que só gente resolve. Sem a equipe no chat: diz isso e mostra o botão do WhatsApp da loja.
   * Com a equipe (EQUIPE_NO_CHAT): a conversa vai para a fila.
   */
  const levar = (texto: string, pronta: string, motivo: string, alta = false): Resultado => {
    if (!EQUIPE_NO_CHAT) return comContato(texto, pronta);
    guardarDados(entrada.texto);
    passar(motivo, alta, alta);
    return fim();
  };

  /** Passa para a equipe (só com EQUIPE_NO_CHAT). `reclamacao`: uma mensagem só, com o pedido de desculpas. */
  const passar = (motivo: string, alta = false, reclamacao = false) => {
    const fora = !estaNoHorario();
    const agora = Date.now();
    c = {
      ...c,
      estado: "esperando",
      motivo,
      prioridade: alta ? "alta" : c.prioridade,
      esperandoDesde: agora,
      // A mensagem de passagem já vale como confirmação: a próxima só daqui a 3 minutos.
      confirmadoEm: agora,
      foraDoHorario: fora,
      robo: { contexto: { tipo: "nada" }, naoEntendeu: 0, naoResolveu: c.robo.naoResolveu },
    };
    if (fora) diz({ autor: "robo", texto: reclamacao ? `${R.reclamacaoFora} ${R.passouFora}` : R.passouFora, tipo: "recado" });
    else diz({ autor: "robo", texto: reclamacao ? R.reclamacaoDentro : R.passouDentro });
  };

  if (c.estado === "esperando" || c.estado === "atendendo") return fim();

  const texto = entrada.texto;
  const cmd = entrada.comando;
  const ctx = c.robo.contexto;
  // O código do pedido fica na conversa: as mensagens prontas seguintes também o levam.
  const codigoNaFala = acharCodigo(texto);
  if (codigoNaFala) c.pedidosCitados = [...new Set([...(c.pedidosCitados ?? []), codigoNaFala])];

  // Conversa encerrada pela equipe: a pessoa voltou a escrever, o robô reabre.
  // A prioridade e a nota ficam; se era reclamação, volta direto para a fila da equipe.
  if (c.estado === "encerrada") {
    const eraReclamacao = c.prioridade === "alta";
    c = {
      ...c,
      estado: "robo",
      atendente: undefined,
      motivo: undefined,
      foraDoHorario: undefined,
      robo: { contexto: { tipo: "nada" }, naoEntendeu: 0, naoResolveu: 0 },
    };
    if (eraReclamacao && EQUIPE_NO_CHAT) {
      guardarDados(texto);
      passar("Voltou a escrever depois de uma reclamação", true);
      return fim();
    }
  }

  // Só emoji: não é "não entendi". Bravo = reclamação leve; joinha vale como "sim".
  const emoji = cmd ? null : soEmoji(texto);
  if (emoji === "bravo") {
    c.assunto = "reclamacao";
    c.robo.naoEntendeu = 0;
    // Quem já contou o caso não precisa ouvir "me conta o que aconteceu?".
    const jaContou = c.mensagens.some((m) => m.autor === "cliente" && lerPalavras(m.texto).length >= 2);
    if (!EQUIPE_NO_CHAT) return comContato(jaContou ? R.reclamacao : R.emojiBravo, PRONTA.humano());
    contexto({ tipo: "nada" });
    diz({ autor: "robo", texto: R.emojiBravo, chips: [{ rotulo: "Falar com uma pessoa", valor: "assunto:humano" }] });
    return fim();
  }
  if (emoji && !(emoji === "positivo" && ["resolveu", "avisar-livro"].includes(ctx.tipo))) {
    diz({ autor: "robo", texto: R.emojiOutro });
    return fim();
  }

  // 1. Assunto escolhido num botão.
  if (cmd?.startsWith("assunto:")) {
    // Vindo da pergunta "pedido ou troca?": usa o texto original (código do pedido, CEP…).
    const original = ctx.tipo === "escolher" ? ctx.texto : undefined;
    return assunto(cmd.slice(8) as IntencaoId, original);
  }

  // 2. O WhatsApp para o aviso vale antes de tudo ("meu zap é 11 98765-4321").
  if (ctx.tipo === "avisar-livro" || ctx.tipo === "avisar-whatsapp") {
    const numero = validarWhatsapp(texto);
    if (numero.ok) {
      c.whatsapp = formatarWhatsapp(numero.digitos);
      c.robo.naoEntendeu = 0;
      contexto({ tipo: "nada" });
      return { respostas, conversa: c, avisar: { livro: ctx.busca, whatsapp: numero.digitos } };
    }
  }

  const achados = detectar(texto);
  const pontos = (id: IntencaoId) => achados.find((a) => a.id === id)?.pontos ?? 0;

  // 3. Um título que está no acervo vale mais que as palavras dele ("tem Até Mais, e Obrigado pelos Peixes?").
  const esperandoLivro = ctx.tipo === "livro" || ctx.tipo === "avisar-livro";
  const termos = termosDaBusca(nomeProcurado(texto)).length;
  if ((esperandoLivro && termos >= 1) || (pedeLivro(texto) && termos >= 2)) {
    const exato = buscarLivros(texto, false);
    if (exato && exato.livros.length > 0 && !exato.parecidos) return procurarLivro(texto);
  }

  // 4. "Isso é golpe?" é dúvida; "paguei, não chegou, é golpe" é reclamação.
  const duvida = pontos("confianca");
  const problema = tem(texto, PROBLEMA_PAGAMENTO) || naoRecebeu(texto);
  if (duvida > 0 && !problema && pontos("reclamacao") <= 1 && achados.every((a) => a.pontos <= duvida)) {
    return assunto("confianca");
  }
  // Reclamação e pedido de pessoa valem em qualquer ponto da conversa.
  if (pontos("reclamacao") > 0) return assunto("reclamacao", texto);
  if (pontos("humano") > 0) return assunto("humano", texto);
  // Livro que chegou com problema também vale em qualquer ponto.
  if (temDefeito(texto)) return assunto("troca", texto);

  // 5. O robô estava esperando uma resposta específica.
  // "sim"/"não" só valem se a mensagem não traz outro assunto ("quero trocar o pedido" não é um "sim").
  const semAssunto = achados.every((a) => a.id === "elogio");
  const sn = cmd === "sim" || cmd === "nao" ? cmd : emoji === "positivo" ? "sim" : semAssunto ? simOuNao(texto) : null;

  switch (ctx.tipo) {
    case "resolveu": {
      if (sn === "sim") {
        c.robo.naoEntendeu = 0;
        contexto({ tipo: "nada" });
        diz({ autor: "robo", texto: R.resolveuSim });
        return fim();
      }
      if (sn === "nao") {
        c.robo.naoResolveu += 1;
        if (c.robo.naoResolveu >= 2) {
          return levar(R.naoResolveu, PRONTA.humano(sobre(ctx.assunto)), "Respondeu “não” duas vezes ao “Isso resolveu?”");
        }
        contexto({ tipo: "nada" });
        diz({ autor: "robo", texto: R.resolveuNao });
        return fim();
      }
      break;
    }
    case "livro": {
      if (desiste(texto)) {
        contexto({ tipo: "nada" });
        diz({ autor: "robo", texto: R.avisarNao, link: { rotulo: "Ver o acervo completo", href: linkAcervo() } });
        return fim();
      }
      if (achados.length === 0 || achados[0].id === "livro") {
        if (temOQueBuscar(texto)) return procurarLivro(texto);
        diz({ autor: "robo", texto: R.livroPergunta });
        return fim();
      }
      break;
    }
    case "avisar-livro": {
      const aceita = sn === "sim" || (achados.length === 1 && achados[0].id === "livro" && !temOQueBuscar(texto));
      if (aceita) {
        contexto({ tipo: "avisar-whatsapp", busca: ctx.busca });
        diz({ autor: "robo", texto: R.avisarPergunta(ctx.busca) });
        return fim();
      }
      if (sn === "nao" || desiste(texto)) {
        contexto({ tipo: "livro" });
        diz({ autor: "robo", texto: R.avisarNao });
        return fim();
      }
      // Escreveu outro título: busca de novo.
      if ((achados.length === 0 || achados[0].id === "livro") && temOQueBuscar(texto)) return procurarLivro(texto);
      break;
    }
    case "avisar-whatsapp": {
      if (desiste(texto)) {
        contexto({ tipo: "livro" });
        diz({ autor: "robo", texto: R.avisarNao });
        return fim();
      }
      // Mandou um número, mas não é celular válido: explica o que conferir.
      const numero = validarWhatsapp(texto);
      if (!numero.ok && texto.replace(/\D/g, "").length >= 8) {
        diz({ autor: "robo", texto: numero.erro });
        return fim();
      }
      if (achados.length === 0) {
        diz({ autor: "robo", texto: R.avisarSemNumero });
        return fim();
      }
      break;
    }
    case "escolher": {
      const peloBotao = ctx.opcoes.find((o) => cmd === `assunto:${o}`);
      const peloTexto = ctx.opcoes.filter((o) => achados.some((a) => a.id === o));
      const escolhido = peloBotao ?? (peloTexto.length === 1 ? peloTexto[0] : undefined);
      if (escolhido) return assunto(escolhido, ctx.texto);
      break;
    }
    case "contato":
    case "nada":
      break;
  }

  // 6. Assunto novo, pela mensagem.
  const outros = achados.filter((a) => a.id !== "elogio" && a.id !== "outro");
  if (outros.length === 0) {
    if (achados.length === 0 && /^\s*$/.test(semSaudacao(texto)) && /\S/.test(texto)) {
      // Só um cumprimento: mostra os assuntos de novo, sem contar como "não entendi".
      contexto({ tipo: "nada" });
      diz({ autor: "robo", texto: R.cumprimento, chips: ATALHOS });
      return fim();
    }
    if (tem(texto, PEDE_CONTATO)) return assunto("humano", texto);
    if (pontos("outro") > 0) return assunto("outro", texto);
    if (pedeLivro(texto) && temOQueBuscar(nomeProcurado(texto))) return procurarLivro(texto);
    if (pontos("elogio") > 0) return assunto("elogio");
    // "ok", "valeu", "não, obrigado" depois de uma resposta: só fecha, sem "não entendi".
    if ((ctx.tipo === "nada" || ctx.tipo === "contato") && sn && lerPalavras(texto).length <= 3) {
      diz({ autor: "robo", texto: R.emojiOutro });
      return fim();
    }
    // Sem gatilho, mas parece um título, um autor ou um gênero do acervo: busca.
    if (temOQueBuscar(texto)) {
      const solta = buscarLivros(texto, false);
      // O acervo não abriu: depois de tentar de novo, diz isso em vez de "não entendi".
      if (!solta) return procurarLivro(texto);
      if (solta.livros.length > 0) return procurarLivro(texto);
    }
    // Continuou contando o caso depois do botão: entra na mensagem, em vez de "não entendi".
    if (ctx.tipo === "contato") return comContato(R.juntei, citar(ctx.pronta, texto));
    return naoEntendi();
  }

  // "Pedido" acompanha quase todo assunto ("frete do meu pedido"): num empate, vale o outro,
  // a não ser que a pessoa diga que não recebeu.
  const fortes = outros.filter((a) => a.pontos === outros[0].pontos);
  const esperaPedido = naoRecebeu(texto);
  const semPedido = esperaPedido && fortes.some((a) => a.id === "pedido") ? fortes.filter((a) => a.id === "pedido") : fortes.filter((a) => a.id !== "pedido");
  const candidatos = semPedido.length > 0 ? semPedido : fortes;
  if (candidatos.length > 1) {
    const [a, b] = candidatos;
    c.robo.naoEntendeu = 0;
    contexto({ tipo: "escolher", opcoes: [a.id, b.id], texto });
    diz({
      autor: "robo",
      texto: R.escolher(nomeDaIntencao(a.id).toLowerCase(), nomeDaIntencao(b.id).toLowerCase()),
      chips: [
        { rotulo: nomeDaIntencao(a.id), valor: `assunto:${a.id}` },
        { rotulo: nomeDaIntencao(b.id), valor: `assunto:${b.id}` },
      ],
    });
    return fim();
  }
  return assunto(candidatos[0].id, texto);

  /* ---------- Assuntos ---------- */

  function assunto(id: IntencaoId, base?: string): Resultado {
    // base: o texto em que procurar código do pedido, CEP, título… (vazio quando veio de um botão)
    // Ainda no mesmo assunto, com o botão na tela: o que a pessoa escreveu entra na mensagem.
    // "O livro é usado?" e "a capa é essa?" têm resposta própria, mesmo depois de outra pergunta de estado.
    const estadoComResposta = id === "estado" && !!base && (tem(base, PERGUNTA_USADO) || tem(base, PERGUNTA_FOTO));
    if (base && ctx.tipo === "contato" && id === c0.assunto && id !== "humano" && !estadoComResposta && !(id === "frete" && acharCep(base))) {
      return comContato(R.juntei, citar(ctx.pronta, base));
    }
    c.assunto = id;
    c.robo.naoEntendeu = 0;
    const codigo = (base ? acharCodigo(base) : null) ?? c.pedidosCitados?.at(-1) ?? null;
    switch (id) {
      case "pedido": {
        const esperando = !!base && naoRecebeu(base);
        return levar(
          R.pedido(codigo, esperando, !!base && tem(base, LINK_DO_PEDIDO)),
          citarSeContar(PRONTA.pedido(codigo), base),
          esperando ? "Diz que não recebeu o pedido" : "Pergunta sobre um pedido",
        );
      }
      case "frete": {
        const cep = base ? acharCep(base) : null;
        return comContato(cep ? R.freteCep(cep) : R.frete, PRONTA.frete(cep));
      }
      case "troca":
        if (base && temDefeito(base)) {
          return levar(R.defeito, citar(PRONTA.defeito(codigo), base), "Livro chegou com problema", true);
        }
        return levar(R.troca, citarSeContar(PRONTA.troca(codigo), base), "Troca ou devolução (sempre com a equipe)");
      case "estado":
        if (base && tem(base, PERGUNTA_USADO)) {
          diz({ autor: "robo", texto: R.usado });
          perguntarResolveu("estado");
          return fim();
        }
        if (base && tem(base, PERGUNTA_FOTO)) {
          diz({ autor: "robo", texto: R.fotos });
          perguntarResolveu("estado");
          return fim();
        }
        return comContato(R.estado, citarSeContar(PRONTA.estado, base));
      case "preco":
        return comContato(R.preco, citarSeContar(PRONTA.preco, base));
      case "livro": {
        // "procuro Dom Casmurro": já busca. "procuro um livro": pergunta qual.
        if (base && temOQueBuscar(nomeProcurado(base))) return procurarLivro(base);
        contexto({ tipo: "livro" });
        diz({ autor: "robo", texto: R.livroPergunta });
        return fim();
      }
      case "pagamento":
        if (base && tem(base, PROBLEMA_PAGAMENTO)) {
          return levar(R.problemaPagamento, citar(PRONTA.oi, base), "Problema de pagamento (sempre com a equipe)");
        }
        diz({ autor: "robo", texto: base && tem(base, ["boleto"]) ? `${R.semBoleto} ${R.pagamento}` : R.pagamento, link: { rotulo: "Ver o acervo", href: linkAcervo() } });
        perguntarResolveu("pagamento");
        return fim();
      case "vender":
        return levar(R.vender, citarSeContar(PRONTA.vender, base), "Quer vender ou doar livros (sempre com a equipe)");
      case "retirada":
        diz({ autor: "robo", texto: R.retirada });
        perguntarResolveu("retirada");
        return fim();
      case "reserva":
        diz({ autor: "robo", texto: R.reserva, link: { rotulo: "Ver o acervo", href: linkAcervo() } });
        perguntarResolveu("reserva");
        return fim();
      case "confianca":
        diz({ autor: "robo", texto: R.confianca });
        perguntarResolveu("confianca");
        return fim();
      case "elogio":
        contexto({ tipo: "nada" });
        diz({ autor: "robo", texto: R.elogio });
        return fim();
      case "reclamacao":
        return levar(R.reclamacao, citar(PRONTA.oi, base ?? ""), "Reclamação", true);
      case "humano": {
        // O assunto de antes vai na mensagem ("…falar com vocês sobre prazo e frete").
        const antes = c0.assunto && !["humano", "elogio", "outro", "reclamacao"].includes(c0.assunto) ? c0.assunto : undefined;
        c.assunto = "humano";
        return levar(R.humano, citarSeContar(PRONTA.humano(sobre(antes)), base), "Pediu para falar com uma pessoa");
      }
      case "outro":
        return levar(R.outro, citar(PRONTA.oi, base ?? ""), "Assunto que o robô não sabe responder");
    }
    return fim();
  }

  /** Nome do assunto para a mensagem ("prazo e frete"); "um livro" para a busca. */
  function sobre(id?: IntencaoId) {
    if (!id) return undefined;
    return id === "livro" ? "um livro" : nomeDaIntencao(id).toLowerCase();
  }

  /** Busca no acervo. `insistir`: a pessoa pediu um livro, então vale também o que é parecido. */
  function procurarLivro(busca: string, insistir = true): Resultado {
    c.assunto = "livro";
    c.robo.naoEntendeu = 0;
    const nome = rotuloProcurado(busca) || busca.trim();
    const achou = buscarLivros(busca, insistir);
    if (!achou) {
      if (!acervoTentado) return { respostas: [], conversa: c0, semAcervo: true };
      contexto({ tipo: "livro" });
      diz({ autor: "robo", texto: R.acervoFora, contato: PRONTA.livro(nome) });
      return fim();
    }
    const { livros, parecidos, link } = achou;
    if (livros.length === 0) {
      contexto({ tipo: "avisar-livro", busca: nome });
      diz({ autor: "robo", texto: R.livroNaoAchei(nome), chips: CHIPS_RESOLVEU });
      return fim();
    }
    if (parecidos) {
      diz({ autor: "robo", texto: R.livroParecidos(nome), livros, link });
      contexto({ tipo: "avisar-livro", busca: nome });
      diz({ autor: "robo", texto: R.avisarParecidos(nome), chips: CHIPS_RESOLVEU });
      return fim();
    }
    // Achou, mas tudo reservado: oferece o aviso para quando ficar disponível.
    if (livros.every((l) => l.reservado)) {
      diz({ autor: "robo", texto: R.livroReservado(livros.length), livros, link });
      contexto({ tipo: "avisar-livro", busca: livros.length === 1 ? livros[0].titulo : nome });
      diz({ autor: "robo", texto: R.avisarReservado, chips: CHIPS_RESOLVEU });
      return fim();
    }
    diz({ autor: "robo", texto: R.livroAchei(livros.length), livros, link });
    perguntarResolveu("livro");
    return fim();
  }

  /** Guarda na conversa os códigos de pedido e o e-mail citados (só com a equipe no chat). */
  function guardarDados(t: string) {
    const d = dadosDoTexto(t);
    if (d.citados.length) c.pedidosCitados = [...new Set([...(c.pedidosCitados ?? []), ...d.citados])];
    if (d.email) c.email = d.email;
  }

  function naoEntendi(): Resultado {
    c.robo.naoEntendeu += 1;
    if (c.robo.naoEntendeu >= 2) {
      return levar(R.naoEntendiDeNovo, citar(PRONTA.oi, texto), "O robô não entendeu duas vezes seguidas");
    }
    contexto({ tipo: "nada" });
    diz({ autor: "robo", texto: R.naoEntendi, chips: ATALHOS });
    return fim();
  }
}

/**
 * Fila de espera e atendimento humano (só com EQUIPE_NO_CHAT): o robô não responde como robô, mas
 * continua lendo. Reclamação sobe a prioridade e marca o assunto; códigos de pedido e e-mail entram nos
 * dados da conversa. Na fila (não durante o atendimento), devolve uma confirmação curta no máximo a
 * cada 3 minutos.
 */
export function lerNaFila(c0: Conversa, texto: string, agora = Date.now()): { conversa: Conversa; confirmacao?: Nova } {
  if (c0.estado !== "esperando" && c0.estado !== "atendendo") return { conversa: c0 };
  const c: Conversa = { ...c0, pedidos: [...c0.pedidos] };
  const achados = detectar(texto);
  const emoji = soEmoji(texto);
  if (achados.some((a) => a.id === "reclamacao")) {
    c.prioridade = "alta";
    c.assunto = "reclamacao";
    if (!c.motivo?.startsWith("Reclamação")) c.motivo = c.motivo ? `Reclamação · ${c.motivo}` : "Reclamação";
  } else if (emoji === "bravo" || temEmojiBravo(texto)) {
    // Reclamação leve: marca o assunto, sem subir a prioridade.
    if (c.assunto !== "reclamacao" && c.prioridade !== "alta") c.assunto = "reclamacao";
  }
  const d = dadosDoTexto(texto);
  if (d.citados.length) c.pedidosCitados = [...new Set([...(c.pedidosCitados ?? []), ...d.citados])];
  if (d.email) c.email = d.email;

  if (c.estado !== "esperando") return { conversa: c };
  if (c.confirmadoEm !== undefined && agora - c.confirmadoEm < CONFIRMAR_A_CADA_MS) return { conversa: c };
  c.confirmadoEm = agora;
  return { conversa: c, confirmacao: { autor: "robo", texto: R.naFila } };
}

/** A primeira mensagem do robô (7.2). */
export function boasVindas(): Mensagem {
  return mensagem({ autor: "robo", texto: R.boasVindas, chips: ATALHOS });
}
