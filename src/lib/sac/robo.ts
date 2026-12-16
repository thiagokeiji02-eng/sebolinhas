// O robô do atendimento: lê a mensagem, decide o assunto e responde.
// Textos e gatilhos ficam em intencoes.ts; aqui só fica a lógica e as regras de passagem (7.4).

import { linkAcervo } from "@/data/categorias";
import { formatarWhatsapp, validarWhatsapp } from "@/lib/whatsapp";
import { CONFIRMAR_A_CADA_MS, estaNoHorario } from "./config";
import {
  acharCep,
  acharPedido,
  buscarLivros,
  dadosDoTexto,
  estimarFrete,
  pedidoAtrasado,
  situacaoAtrasada,
  situacaoDoPedido,
  temOQueBuscar,
} from "./consultas";
import {
  ATALHOS,
  EXCECAO_RESERVA,
  INTENCOES,
  LIVRO_RARO,
  NAO,
  NAO_RECEBI,
  PROBLEMA_PAGAMENTO,
  R,
  SIM,
  nomeDaIntencao,
} from "./intencoes";
import { bate, contem, idNovo, normalizar, palavras, soEmoji, temEmojiBravo } from "./texto";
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

/** Pontua cada assunto pelos gatilhos encontrados (expressões valem mais). */
export function detectar(textoOriginal: string): { id: IntencaoId; pontos: number }[] {
  // Trechos mascarados (cartão, CPF) não contam: "•••• 1111" não é número de pedido.
  const texto = textoOriginal.replace(/•[•\s.-]*\d{0,4}/g, " ");
  const ps = palavras(normalizar(texto));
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
  // Número solto de pedido ("1054", "#1054") conta como pedido; CEP conta como frete.
  if (acharCep(texto)) {
    const f = achados.find((a) => a.id === "frete");
    if (f) f.pontos += 2;
    else achados.push({ id: "frete", pontos: 2 });
  } else if (/(^|\s)#?\d{4}(\s|$|[.,!?])/.test(texto)) {
    const p = achados.find((a) => a.id === "pedido");
    if (p) p.pontos += 1;
    else achados.push({ id: "pedido", pontos: 1 });
  }
  return achados.sort((a, b) => b.pontos - a.pontos);
}

const tem = (texto: string, lista: string[]) => {
  const ps = palavras(normalizar(texto));
  return lista.some((g) => contem(ps, g));
};

/** "sim" / "não" curtos, para o "Isso resolveu?" e perguntas parecidas. */
function simOuNao(texto: string): "sim" | "nao" | null {
  const ps = palavras(normalizar(texto));
  if (ps.length === 0 || ps.length > 5) return null;
  if (NAO.some((g) => contem(ps, g))) return "nao";
  if (SIM.some((g) => contem(ps, g))) return "sim";
  return null;
}

type Resultado = { respostas: Nova[]; conversa: Conversa };

/**
 * Responde à última mensagem da pessoa. Recebe a conversa já com a mensagem dela
 * e devolve as respostas do robô e a conversa atualizada (estado, contexto, contadores).
 * Se a conversa não está com o robô, não responde nada.
 */
export function responder(c0: Conversa, entrada: Entrada): Resultado {
  let c: Conversa = { ...c0, robo: { ...c0.robo }, pedidos: [...c0.pedidos] };
  const respostas: Nova[] = [];
  const diz = (m: Nova) => respostas.push(m);
  const contexto = (ctx: Contexto) => (c.robo.contexto = ctx);
  const perguntarResolveu = (assunto: IntencaoId) => {
    diz({ autor: "robo", texto: R.resolveu, chips: CHIPS_RESOLVEU });
    contexto({ tipo: "resolveu", assunto });
  };

  /** Passa para a equipe. `reclamacao`: uma mensagem só, com o pedido de desculpas. */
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

  if (c.estado === "esperando" || c.estado === "atendendo") return { respostas, conversa: c };

  const texto = entrada.texto;
  const cmd = entrada.comando;

  // Conversa encerrada: a pessoa voltou a escrever, o robô reabre.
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
    if (eraReclamacao) {
      guardarDados(texto);
      passar("Voltou a escrever depois de uma reclamação", true);
      return { respostas, conversa: c };
    }
  }

  // Só emoji: não é "não entendi". Bravo = reclamação leve; joinha vale como "sim".
  const emoji = cmd ? null : soEmoji(texto);
  if (emoji === "bravo") {
    c.assunto = "reclamacao";
    c.robo.naoEntendeu = 0;
    contexto({ tipo: "nada" });
    diz({ autor: "robo", texto: R.emojiBravo, chips: [{ rotulo: "Falar com uma pessoa", valor: "assunto:humano" }] });
    return { respostas, conversa: c };
  }
  if (emoji && !(emoji === "positivo" && ["resolveu", "estado", "reserva", "avisar-livro"].includes(c.robo.contexto.tipo))) {
    diz({ autor: "robo", texto: R.emojiOutro });
    return { respostas, conversa: c };
  }

  // 1. Assunto escolhido num botão.
  if (cmd?.startsWith("assunto:")) {
    // Vindo da pergunta "pedido ou troca?": usa o texto original (número do pedido, CEP…).
    const original = c.robo.contexto.tipo === "escolher" ? c.robo.contexto.texto : undefined;
    return assunto(cmd.slice(8) as IntencaoId, original);
  }

  // 2. Reclamação e pedido de pessoa valem em qualquer ponto da conversa.
  const achados = detectar(texto);
  if (achados.some((a) => a.id === "reclamacao")) return assunto("reclamacao", texto);
  if (achados.some((a) => a.id === "humano")) return assunto("humano");

  // 3. O robô estava esperando uma resposta específica.
  const ctx = c.robo.contexto;
  // "sim"/"não" só valem se a mensagem não traz outro assunto ("quero trocar o pedido" não é um "sim").
  const semAssunto = achados.every((a) => a.id === "elogio");
  const sn = cmd === "sim" || cmd === "nao" ? cmd : emoji === "positivo" ? "sim" : semAssunto ? simOuNao(texto) : null;

  switch (ctx.tipo) {
    case "resolveu": {
      if (sn === "sim") {
        c.robo.naoEntendeu = 0;
        contexto({ tipo: "nada" });
        diz({ autor: "robo", texto: R.resolveuSim });
        return { respostas, conversa: c };
      }
      if (sn === "nao") {
        c.robo.naoResolveu += 1;
        if (c.robo.naoResolveu >= 2) {
          passar("Respondeu “não” duas vezes ao “Isso resolveu?”");
        } else {
          contexto({ tipo: "nada" });
          diz({ autor: "robo", texto: R.resolveuNao });
        }
        return { respostas, conversa: c };
      }
      break;
    }
    case "pedido": {
      if (tem(texto, NAO_RECEBI)) {
        const achou = acharPedido(texto);
        if (achou?.pedido && !c.pedidos.includes(achou.pedido.numero)) c.pedidos.push(achou.pedido.numero);
        passar("Diz que não recebeu o pedido");
        return { respostas, conversa: c };
      }
      const achou = acharPedido(texto);
      if (achou) return consultarPedido(achou);
      if (achados.length === 0 || achados[0].id === "pedido") {
        if (ctx.tentativas >= 1) {
          passar("Não conseguiu informar o pedido");
        } else {
          contexto({ tipo: "pedido", tentativas: ctx.tentativas + 1 });
          diz({ autor: "robo", texto: R.pedidoDeNovo });
        }
        return { respostas, conversa: c };
      }
      break;
    }
    case "cep": {
      const cep = acharCep(texto);
      if (cep) return calcularFrete(cep);
      if (achados.length === 0 || achados[0].id === "frete") {
        diz({ autor: "robo", texto: R.freteDeNovo });
        return { respostas, conversa: c };
      }
      break;
    }
    case "troca": {
      // Só passa para a equipe com o número do pedido ou uma descrição do problema.
      const achou = acharPedido(texto);
      const outro = achados.find((a) => !["troca", "estado", "pedido", "elogio"].includes(a.id));
      const falaDeTroca = achados.some((a) => a.id === "troca" || a.id === "estado");
      if (achou) {
        guardarDados(texto);
        passar(achou.pedido ? `Troca ou devolução do pedido #${achou.pedido.numero}` : `Troca ou devolução (pedido ${achou.ref} não encontrado)`);
        return { respostas, conversa: c };
      }
      // Outro assunto ("qual o prazo do frete?"): desvia para ele.
      if (outro && !falaDeTroca) break;
      const descreveu = palavras(normalizar(texto)).filter((p) => p.length >= 3).length >= 4 || falaDeTroca;
      if (descreveu && sn === null) {
        passar("Troca ou devolução (sempre com a equipe)");
        return { respostas, conversa: c };
      }
      const tentativas = ctx.tentativas ?? 0;
      if (tentativas >= 1) {
        passar("Troca ou devolução (não informou o pedido)");
      } else {
        contexto({ tipo: "troca", tentativas: tentativas + 1 });
        diz({ autor: "robo", texto: R.trocaDeNovo });
      }
      return { respostas, conversa: c };
    }
    case "vender": {
      passar("Quer vender ou doar livros (sempre com a equipe)");
      return { respostas, conversa: c };
    }
    case "estado": {
      if (sn === "sim" || tem(texto, ["foto*", "mostrar", "ver o livro", "imagem"])) {
        passar("Pediu uma foto extra de um livro");
        return { respostas, conversa: c };
      }
      if (sn === "nao") {
        contexto({ tipo: "nada" });
        diz({ autor: "robo", texto: R.resolveuSim });
        return { respostas, conversa: c };
      }
      break;
    }
    case "reserva": {
      if (tem(texto, EXCECAO_RESERVA) && sn !== "sim") {
        passar("Pediu uma exceção na reserva");
        return { respostas, conversa: c };
      }
      if (sn === "sim") {
        contexto({ tipo: "nada" });
        diz({ autor: "robo", texto: R.resolveuSim });
        return { respostas, conversa: c };
      }
      break;
    }
    case "livro": {
      if ((achados.length === 0 || achados[0].id === "livro") && temOQueBuscar(texto)) {
        return procurarLivro(texto, ctx.semAchar);
      }
      if (achados.length === 0) {
        diz({ autor: "robo", texto: R.livroPergunta });
        return { respostas, conversa: c };
      }
      break;
    }
    case "avisar-livro": {
      if (sn === "sim") {
        contexto({ tipo: "avisar-whatsapp", busca: ctx.busca });
        diz({ autor: "robo", texto: R.avisarPergunta });
        return { respostas, conversa: c };
      }
      if (sn === "nao") {
        contexto({ tipo: "livro", semAchar: 1 });
        diz({ autor: "robo", texto: R.avisarNao });
        return { respostas, conversa: c };
      }
      // Escreveu outro título: busca de novo (insistência conta).
      if ((achados.length === 0 || achados[0].id === "livro") && temOQueBuscar(texto)) {
        return procurarLivro(texto, 1);
      }
      break;
    }
    case "avisar-whatsapp": {
      const digitos = texto.replace(/\D/g, "");
      const valido = validarWhatsapp(texto);
      if (valido.ok) {
        c.whatsapp = formatarWhatsapp(valido.digitos);
        contexto({ tipo: "nada" });
        diz({ autor: "robo", texto: R.avisarCombinado });
        return { respostas, conversa: c };
      }
      // Mandou um número, mas não é celular válido: explica o que conferir.
      if (digitos.length >= 8) {
        diz({ autor: "robo", texto: `${valido.erro}` });
        return { respostas, conversa: c };
      }
      if (achados.length === 0) {
        diz({ autor: "robo", texto: R.avisarSemNumero });
        return { respostas, conversa: c };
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
    case "nada":
      break;
  }

  // 4. Assunto novo, pela mensagem.
  if (achados.length === 0 && /^(oi+|ola|opa|eai|e ai|bom dia|boa tarde|boa noite|tudo bem)\b/.test(normalizar(texto))) {
    // Só um cumprimento: mostra os assuntos de novo, sem contar como "não entendi".
    contexto({ tipo: "nada" });
    diz({ autor: "robo", texto: R.cumprimento, chips: ATALHOS });
    return { respostas, conversa: c };
  }
  if (achados.length === 0) {
    // Sem gatilho, mas parece um título ou um gênero do acervo: busca.
    const busca = buscarLivros(texto);
    if (busca.livros.length > 0 || busca.categoria) return procurarLivro(texto, 0);
    return naoEntendi();
  }

  // Elogio junto com outro assunto: o outro assunto vem primeiro.
  const relevantes = achados.length > 1 ? achados.filter((a) => a.id !== "elogio") : achados;
  if (relevantes.length > 1 && relevantes[0].pontos === relevantes[1].pontos) {
    const [a, b] = relevantes;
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
    return { respostas, conversa: c };
  }
  return assunto(relevantes[0].id, texto);

  /* ---------- Assuntos ---------- */

  function assunto(id: IntencaoId, base?: string): Resultado {
    // base: o texto em que procurar número de pedido, CEP, título… (vazio quando veio de um botão)
    c.assunto = id;
    c.robo.naoEntendeu = 0;
    switch (id) {
      case "pedido": {
        if (base && tem(base, NAO_RECEBI)) {
          const achou = acharPedido(base);
          if (achou?.pedido && !c.pedidos.includes(achou.pedido.numero)) c.pedidos.push(achou.pedido.numero);
          passar("Diz que não recebeu o pedido");
          break;
        }
        const achou = base ? acharPedido(base) : null;
        if (achou) return consultarPedido(achou);
        contexto({ tipo: "pedido", tentativas: 0 });
        diz({ autor: "robo", texto: R.pedidoPergunta });
        break;
      }
      case "frete": {
        const cep = base ? acharCep(base) : null;
        if (cep) return calcularFrete(cep);
        contexto({ tipo: "cep" });
        diz({ autor: "robo", texto: R.fretePergunta });
        break;
      }
      case "troca": {
        const achou = base ? acharPedido(base) : null;
        if (achou?.pedido && !c.pedidos.includes(achou.pedido.numero)) c.pedidos.push(achou.pedido.numero);
        contexto({ tipo: "troca" });
        diz({ autor: "robo", texto: achou?.pedido ? R.trocaComPedido(achou.pedido.numero) : R.troca });
        break;
      }
      case "estado":
        contexto({ tipo: "estado" });
        diz({
          autor: "robo",
          texto: R.estado,
          chips: [
            { rotulo: "Quero uma foto a mais", valor: "sim" },
            { rotulo: "Não, obrigado", valor: "nao" },
          ],
        });
        break;
      case "livro": {
        // "procuro Dom Casmurro": já busca. "procuro um livro": pergunta qual.
        if (base && temOQueBuscar(base)) return procurarLivro(base, 0);
        contexto({ tipo: "livro", semAchar: 0 });
        diz({ autor: "robo", texto: R.livroPergunta });
        break;
      }
      case "pagamento":
        if (base && tem(base, PROBLEMA_PAGAMENTO)) {
          const achou = acharPedido(base);
          if (achou?.pedido && !c.pedidos.includes(achou.pedido.numero)) c.pedidos.push(achou.pedido.numero);
          passar("Problema de pagamento (sempre com a equipe)");
          break;
        }
        diz({ autor: "robo", texto: R.pagamento });
        perguntarResolveu("pagamento");
        break;
      case "vender":
        contexto({ tipo: "vender" });
        diz({ autor: "robo", texto: R.vender });
        break;
      case "retirada":
        diz({ autor: "robo", texto: R.retirada });
        perguntarResolveu("retirada");
        break;
      case "reserva":
        contexto({ tipo: "reserva" });
        diz({ autor: "robo", texto: R.reserva, link: { rotulo: "Ver o acervo", href: linkAcervo() } });
        diz({ autor: "robo", texto: R.resolveu, chips: CHIPS_RESOLVEU });
        break;
      case "elogio":
        contexto({ tipo: "nada" });
        diz({ autor: "robo", texto: R.elogio });
        break;
      case "reclamacao":
        if (base) guardarDados(base);
        passar("Reclamação", true, true);
        break;
      case "humano":
        passar("Pediu para falar com uma pessoa");
        break;
    }
    return { respostas, conversa: c };
  }

  function consultarPedido(achou: NonNullable<ReturnType<typeof acharPedido>>): Resultado {
    c.assunto = "pedido";
    if (!achou.pedido) {
      diz({ autor: "robo", texto: R.pedidoNaoAchei(achou.ref) });
      passar(`Pedido ${achou.ref} não encontrado`);
      return { respostas, conversa: c };
    }
    const p = achou.pedido;
    if (!c.pedidos.includes(p.numero)) c.pedidos.push(p.numero);
    if (achou.ref.includes("@")) c.email = achou.ref;
    if (pedidoAtrasado(p)) {
      diz({ autor: "robo", texto: situacaoAtrasada(p) });
      passar(`Pedido #${p.numero} atrasado`);
      return { respostas, conversa: c };
    }
    diz({ autor: "robo", texto: situacaoDoPedido(p) });
    perguntarResolveu("pedido");
    return { respostas, conversa: c };
  }

  function calcularFrete(cep: string): Resultado {
    c.assunto = "frete";
    const est = estimarFrete(cep);
    if (est.semEntrega) {
      diz({ autor: "robo", texto: R.freteSemEntrega(cep) });
      passar(`CEP ${cep} sem entrega`);
      return { respostas, conversa: c };
    }
    diz({ autor: "robo", texto: est.texto });
    perguntarResolveu("frete");
    return { respostas, conversa: c };
  }

  function procurarLivro(busca: string, semAchar: number): Resultado {
    c.assunto = "livro";
    c.robo.naoEntendeu = 0;
    if (tem(busca, LIVRO_RARO)) {
      passar("Procura um livro raro ou uma encomenda");
      return { respostas, conversa: c };
    }
    const achou = buscarLivros(busca);
    if (achou.livros.length > 0) {
      diz({ autor: "robo", texto: R.livroAchei, livros: achou.livros, link: achou.categoria ?? { rotulo: "Ver o acervo completo", href: linkAcervo() } });
      perguntarResolveu("livro");
      return { respostas, conversa: c };
    }
    if (achou.categoria) {
      diz({ autor: "robo", texto: R.livroCategoria, link: achou.categoria });
      perguntarResolveu("livro");
      return { respostas, conversa: c };
    }
    // Não achou de novo: a pessoa está insistindo num livro que não temos.
    if (semAchar >= 1) {
      passar("Insiste num livro que não está no acervo");
      return { respostas, conversa: c };
    }
    contexto({ tipo: "avisar-livro", busca });
    diz({ autor: "robo", texto: R.livroNaoAchei, chips: CHIPS_RESOLVEU });
    return { respostas, conversa: c };
  }

  /** Guarda na conversa os pedidos e o e-mail citados (sem responder nada). */
  function guardarDados(t: string) {
    const d = dadosDoTexto(t);
    d.existentes.forEach((n) => c.pedidos.includes(n) || c.pedidos.push(n));
    if (d.citados.length) c.pedidosCitados = [...new Set([...(c.pedidosCitados ?? []), ...d.citados])];
    if (d.email) c.email = d.email;
  }

  function naoEntendi(): Resultado {
    c.robo.naoEntendeu += 1;
    if (c.robo.naoEntendeu >= 2) {
      passar("O robô não entendeu duas vezes seguidas");
      return { respostas, conversa: c };
    }
    contexto({ tipo: "nada" });
    diz({ autor: "robo", texto: R.naoEntendi, chips: ATALHOS });
    return { respostas, conversa: c };
  }
}

/**
 * Fila de espera e atendimento humano: o robô não responde como robô, mas continua lendo.
 * Reclamação sobe a prioridade e marca o assunto; pedidos e e-mail entram nos dados da conversa.
 * Na fila (não durante o atendimento), devolve uma confirmação curta no máximo a cada 3 minutos.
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
  d.existentes.forEach((n) => c.pedidos.includes(n) || c.pedidos.push(n));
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
