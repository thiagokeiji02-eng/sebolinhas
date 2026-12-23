"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  Check,
  Circle,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  LibraryBig,
  Mail,
  MessageCircle,
  PackageCheck,
  Pencil,
  RefreshCw,
  TriangleAlert,
  Truck,
  X,
  type LucideIcon,
} from "lucide-react";
import { AUTOR_A_DEFINIR, autorConhecido } from "@/lib/autor";
import { mascaraCpf } from "@/lib/cpf";
import {
  acoesPedido,
  limparRastreio,
  pedidoAgora,
  useEmailsDoPedido,
  useLivrosDeOutro,
  type Desfazivel,
  type PedidoPainel,
  type ResultadoAcao,
} from "@/lib/pedidos/painel";
import { linkRastreio } from "@/lib/rastreio";
import { formatarWhatsapp } from "@/lib/whatsapp";
import { ChipSituacao } from "../Selos";
import { emReais } from "../formato";
import { fecharAvisos, medirAltura, mostrarAviso, recuperarFoco } from "./avisos";
import { chaveAnotacao, chaveRastreio, guardarRascunho, useRascunho } from "./rascunhos";
import { useSegundoToque } from "./segundoToque";
import {
  PROBLEMAS,
  canceladoHaPouco,
  diaHora,
  diaMes,
  diasDesde,
  explicarProblema,
  hora,
  linhasEndereco,
  mensagemWhatsapp,
  motivoCancelado,
  nomeDaSituacao,
  nomeDoEmail,
  quantosLivros,
  relativo,
  situacaoDoEmail,
} from "./textos";

/** Lista de atividades da conta: o Mercado Pago não garante um endereço por pagamento. */
const MERCADO_PAGO = "https://www.mercadopago.com.br/activities";

/** O que a barra de baixo está perguntando, além dos botões normais. */
type Pergunta = "enviar" | "rastreio" | "cancelar" | "entregar" | "resolver" | "vitrine";

const medirBarra = (el: HTMLElement | null) => medirAltura(el, "--pd-barra");

/** Mostra por que não deu certo. Um aviso por pedido: a próxima tentativa tira o anterior. */
const avisarErro = (codigo: string, r: Extract<ResultadoAcao, { ok: false }>) =>
  mostrarAviso({
    id: `erro-${codigo}`,
    tom: "erro",
    texto: r.erro,
    entrar: r.motivo === "sessao",
    duracao: r.motivo === "sessao" ? 20_000 : 8000,
  });

async function copiar(texto: string, oQue: string) {
  try {
    await navigator.clipboard.writeText(texto);
    mostrarAviso({ id: "copiar", tom: "sucesso", texto: `${oQue}. Agora é só colar.`, duracao: 3000 });
  } catch {
    mostrarAviso({ id: "copiar", tom: "erro", texto: "Não deu para copiar. Selecione o texto e copie." });
  }
}

/** A pergunta que ainda vale para o pedido como ele está agora. Outra pessoa pode ter mudado tudo. */
function perguntaValida(pedida: Pergunta | null, p: PedidoPainel, digitou: boolean): Pergunta | null {
  switch (pedida) {
    case "enviar":
      if (p.situacao === "Pago" && !p.problema) return "enviar";
      // Outra pessoa enviou antes: o código em digitação passa para a correção do rastreio.
      return p.situacao === "Enviado" && digitou ? "rastreio" : null;
    case "rastreio":
      return p.situacao === "Enviado" ? "rastreio" : null;
    case "cancelar":
      return p.situacao === "Aguardando pagamento" ? "cancelar" : null;
    case "entregar":
      return p.situacao === "Pago" && !p.problema ? "entregar" : null;
    case "resolver":
      return p.problema ? "resolver" : null;
    case "vitrine":
      return p.situacao === "Devolvido" && !p.livrosNaVitrineEm ? "vitrine" : null;
    default:
      return null;
  }
}

/**
 * Qual pergunta está aberta. Com o detalhe por cima da lista, a pergunta vira um passo do histórico:
 * o "voltar" do celular fecha só ela, e não o pedido inteiro.
 */
function usePergunta(noHistorico: boolean, fecharDetalhe: () => void) {
  const [pedida, setPedida] = useState<Pergunta | null>(null);
  const empurrou = useRef(false);
  const fecharDepois = useRef(false);

  useEffect(() => {
    const aoVoltar = () => {
      if (!empurrou.current) return;
      empurrou.current = false;
      setPedida(null);
      if (fecharDepois.current) {
        fecharDepois.current = false;
        fecharDetalhe();
      }
    };
    window.addEventListener("popstate", aoVoltar);
    return () => window.removeEventListener("popstate", aoVoltar);
  }, [fecharDetalhe]);

  const abrir = (qual: Pergunta) => {
    if (noHistorico && !empurrou.current) {
      empurrou.current = true;
      window.history.pushState(null, "", window.location.href);
    }
    setPedida(qual);
  };
  const fechar = useCallback(() => {
    setPedida(null);
    if (empurrou.current) window.history.back();
  }, []);
  /** Fecha o pedido: antes, desfaz o passo da pergunta no histórico. */
  const fecharTudo = () => {
    if (!empurrou.current) return fecharDetalhe();
    fecharDepois.current = true;
    window.history.back();
  };
  return { pedida, abrir, fechar, fecharTudo };
}

export function DetalhePedido({
  pedido: p,
  bancoAntigo,
  porCima,
  fechar: fecharDetalhe,
}: {
  pedido: PedidoPainel;
  bancoAntigo: boolean;
  /** O detalhe está por cima da lista (celular e tablet), e não ao lado. */
  porCima: boolean;
  fechar: () => void;
}) {
  const { pedida, abrir: perguntar, fechar: fecharPergunta, fecharTudo } = usePergunta(porCima, fecharDetalhe);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const agindo = useRef(false);
  const acoesRef = useRef<HTMLDivElement>(null);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const deOutro = useLivrosDeOutro(p);

  const chave = chaveRastreio(p.id);
  const rascunho = useRascunho(chave);
  const rastreioAtual = p.rastreio ?? "";
  const digitado = rascunho?.texto ?? rastreioAtual;
  const digitou = rascunho !== null && limparRastreio(rascunho.texto) !== "" && limparRastreio(digitado) !== rastreioAtual;
  // Outra pessoa mudou o rastreio enquanto esta escrevia.
  const conflito = digitou && rascunho.base !== rastreioAtual;

  // Durante uma ação a pergunta não troca: a resposta dela é que diz o que mostrar.
  const pergunta = ocupado ? pedida : perguntaValida(pedida, p, digitou);
  const toque = useSegundoToque(
    [pergunta, p.situacao, p.problema, p.saiuEntregaEm !== null, conflito && rastreioAtual].join("|"),
  );

  // A pergunta deixou de valer porque o pedido mudou: fecha, e não deixa o código digitado sumir calado.
  const perdida = pedida !== null && pergunta === null;
  const codigoPerdido = perdida && digitou && (pedida === "enviar" || pedida === "rastreio") ? digitado.trim() : null;
  useEffect(() => {
    if (!perdida) return;
    if (codigoPerdido) {
      mostrarAviso({
        id: `perdido-${p.codigo}`,
        tom: "atencao",
        texto: `${p.codigo} mudou enquanto você escrevia. O código que você digitou: ${codigoPerdido}`,
        duracao: 20_000,
        esperarAba: true,
      });
    }
    fecharPergunta();
  }, [perdida, codigoPerdido, p.codigo, fecharPergunta]);

  // Esc com uma pergunta aberta fecha só a pergunta (na captura, antes do Esc que fecha o detalhe).
  useEffect(() => {
    if (!pergunta) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      if (!agindo.current) fecharPergunta();
    };
    window.addEventListener("keydown", aoTeclar, true);
    return () => window.removeEventListener("keydown", aoTeclar, true);
  }, [pergunta, fecharPergunta]);

  /** Uma ação de cada vez: o segundo toque no mesmo botão não faz nada. */
  const fazer = async (nome: string, acao: () => Promise<ResultadoAcao>, deuCerto: () => void) => {
    if (agindo.current) return;
    agindo.current = true;
    const botaoTocado = document.activeElement as HTMLElement | null;
    setOcupado(nome);
    fecharAvisos((a) => a.id === `erro-${p.codigo}`);
    const r = await acao();
    agindo.current = false;
    setOcupado(null);
    if (r.ok) {
      if (pedida) fecharPergunta();
      deuCerto();
    } else {
      // Rastreio trocado por outra pessoa: o formulário já mostra os dois códigos.
      if (r.motivo !== "valor_mudou") avisarErro(p.codigo, r);
    }
    // Desligado durante a ação, o botão perdeu o foco: volta para ele ou, se ele saiu, para o título.
    requestAnimationFrame(() => {
      if (document.activeElement && document.activeElement !== document.body) return;
      if (botaoTocado?.isConnected && botaoTocado !== document.body) botaoTocado.focus({ preventScroll: true });
      recuperarFoco();
    });
  };

  const avisarComDesfazer = (texto: string, mudanca: Desfazivel) => {
    // Um aviso por mudança: o "Desfazer" do envio não some quando o pedido é marcado como entregue.
    const id = `desfazer-${p.codigo}-${mudanca.de}`;
    const desfazer = async () => {
      const r = await acoesPedido.desfazer(p.codigo, mudanca);
      if (r.ok) {
        // O código do envio desfeito fica pronto para a próxima vez.
        if (mudanca.de === "enviado" && mudanca.rastreio) {
          guardarRascunho(chave, { texto: mudanca.rastreio, base: "", deLado: true });
        }
        mostrarAviso({ id, tom: "sucesso", texto: `${p.codigo} voltou como estava.` });
      } else if (r.motivo === "conexao" || r.motivo === "sessao") {
        // Nada foi desfeito: o botão continua ali para tentar de novo.
        mostrarAviso({
          id,
          tom: "erro",
          texto: `Ainda não foi desfeito. ${r.erro}`,
          desfazer,
          entrar: r.motivo === "sessao",
          duracao: 15_000,
        });
      } else {
        mostrarAviso({ id, tom: "erro", texto: r.erro, duracao: 8000 });
      }
    };
    mostrarAviso({ id, tom: "sucesso", texto, duracao: 10_000, desfazer });
  };

  const avisarFeito = (texto: string) => mostrarAviso({ id: `feito-${p.codigo}`, tom: "sucesso", texto });

  const sobreEmail = p.email
    ? "O e-mail ao cliente sai em 10 segundos."
    : "Este pedido não tem e-mail: avise o cliente pelo WhatsApp.";

  const entregar = () =>
    fazer(
      "entregar",
      () => acoesPedido.entregar(p.codigo),
      () =>
        avisarComDesfazer(`${p.codigo} marcado como ${p.entrega === "retirada" ? "retirado" : "entregue"}.`, {
          de: "entregue",
        }),
    );

  const conferir = () =>
    fazer(
      "conferir",
      () => acoesPedido.conferir(p.codigo),
      () => {
        const agora = pedidoAgora(p.codigo);
        const igual = agora?.situacao === p.situacao && agora.problema === p.problema;
        avisarFeito(
          !igual
            ? `${p.codigo}: a situação mudou e já está atualizada.`
            : p.situacao === "Cancelado"
              ? `${p.codigo}: nenhum pagamento entrou. Ele continua cancelado.`
              : agora.emAnalise
                ? `${p.codigo}: o pagamento está em análise no Mercado Pago.`
                : `${p.codigo}: o pagamento ainda não foi confirmado.`,
        );
      },
    );

  const digitar = (texto: string) => guardarRascunho(chave, { texto, base: rascunho?.base ?? rastreioAtual });
  const largarForm = () => {
    if (rascunho) guardarRascunho(chave, digitou ? { ...rascunho, deLado: true } : null);
    fecharPergunta();
  };

  // Dá para enviar só uma parte depois de resolver: quem confirma precisa ler qual livro fica.
  const faltam = p.itens.filter((l) => deOutro?.includes(l.livroId));
  const naoVai =
    faltam.length === 0
      ? null
      : `Sem ${faltam.map((l) => `${l.livroId} ${l.titulo}`).join(", ")}, que ${faltam.length === 1 ? "tem" : "têm"} outro destino.`;

  let acoes: ReactNode = null;
  if (bancoAntigo) {
    acoes = null;
  } else if (pergunta === "enviar") {
    acoes = (
      <FormularioRastreio
        key="enviar"
        codigo={digitado}
        digitar={digitar}
        ocupado={ocupado !== null}
        voltar={largarForm}
        rotulo={(vazio) => (vazio ? "Enviar sem rastreio" : "Marcar como enviado")}
        dica="Sem o código, o cliente não terá como acompanhar. Dá para colocar depois."
        aviso={naoVai}
        gravar={(codigo) =>
          fazer(
            "enviar",
            () => acoesPedido.enviar(p.codigo, codigo),
            () => {
              guardarRascunho(chave, null);
              avisarComDesfazer(`${p.codigo} marcado como enviado. ${sobreEmail}`, { de: "enviado", rastreio: codigo });
            },
          )
        }
      />
    );
  } else if (pergunta === "rastreio") {
    acoes = (
      <FormularioRastreio
        key="rastreio"
        codigo={digitado}
        atual={rastreioAtual}
        digitar={digitar}
        ocupado={ocupado !== null}
        voltar={largarForm}
        rotulo={(vazio) => (vazio && rastreioAtual ? "Apagar rastreio" : conflito ? "Usar o meu" : "Salvar rastreio")}
        aviso={
          pedida === "enviar" || conflito ? (
            <>
              {pedida === "enviar"
                ? "Outra pessoa marcou este pedido como enviado enquanto você escrevia"
                : "Outra pessoa mudou o rastreio enquanto você escrevia"}
              {rastreioAtual ? (
                <>
                  . Agora está: <q>{rastreioAtual}</q>
                </>
              ) : (
                ", sem rastreio."
              )}{" "}
              O seu está no campo abaixo.
            </>
          ) : null
        }
        ficarComAtual={
          conflito
            ? () => {
                guardarRascunho(chave, null);
                fecharPergunta();
              }
            : undefined
        }
        reenviar={p.email ? "Mandar o e-mail de envio de novo, com este código" : undefined}
        gravar={(codigo, reenviar) =>
          fazer(
            "rastreio",
            // Com os dois códigos na tela, o que a pessoa viu é o de agora; senão, o de quando começou.
            () =>
              acoesPedido.corrigirRastreio(
                p.codigo,
                codigo,
                reenviar,
                conflito ? rastreioAtual : (rascunho?.base ?? rastreioAtual),
              ),
            () => {
              guardarRascunho(chave, null);
              avisarFeito(
                reenviar
                  ? "Rastreio salvo. O e-mail sai em instantes."
                  : codigo
                    ? "Rastreio salvo."
                    : "Rastreio apagado.",
              );
            },
          )
        }
      />
    );
  } else if (pergunta === "cancelar") {
    acoes = (
      <Confirmar
        key="cancelar"
        rotulo="Cancelar pedido"
        perigo
        ocupado={ocupado !== null}
        voltar={fecharPergunta}
        aoConfirmar={() =>
          fazer(
            "cancelar",
            () => acoesPedido.cancelar(p.codigo),
            () => avisarFeito(`${p.codigo} cancelado.`),
          )
        }
      >
        Cancelar o {p.codigo}? {p.itens.length === 1 ? "O livro volta" : `Os ${p.itens.length} livros voltam`} para a
        vitrine.
        {p.emAnalise && " Atenção: o pagamento está em análise e ainda pode ser aprovado depois do cancelamento."}
      </Confirmar>
    );
  } else if (pergunta === "resolver" && p.problema) {
    const problema = p.problema;
    acoes = (
      <Confirmar
        key="resolver"
        rotulo="Sim, está resolvido"
        ocupado={ocupado !== null}
        voltar={fecharPergunta}
        aoConfirmar={() =>
          fazer(
            "resolver",
            () => acoesPedido.resolver(p.codigo, problema),
            () => {
              const outro = pedidoAgora(p.codigo)?.problema;
              avisarFeito(
                outro
                  ? `${p.codigo}: resolvido, mas ainda há outro problema: ${PROBLEMAS[outro].toLocaleLowerCase("pt-BR")}.`
                  : `${p.codigo}: problema resolvido.`,
              );
            },
          )
        }
      >
        Já resolveu &quot;{PROBLEMAS[problema]}&quot;? O alerta sai do pedido
        {p.situacao === "Pago" &&
          faltam.length < p.itens.length &&
          ` e ele pode ser ${p.entrega === "retirada" ? "entregue" : "enviado"}`}
        . {p.situacao === "Pago" && naoVai} Não dá para desfazer.
      </Confirmar>
    );
  } else if (pergunta === "vitrine") {
    const voltam = p.itens.filter((l) => !faltam.includes(l));
    acoes = (
      <Confirmar
        key="vitrine"
        rotulo="Voltar para a vitrine"
        ocupado={ocupado !== null}
        voltar={fecharPergunta}
        aoConfirmar={() =>
          fazer(
            "vitrine",
            () => acoesPedido.devolverLivros(p.codigo),
            () =>
              avisarFeito(
                faltam.length > 0
                  ? `${voltam.length} de ${p.itens.length} livros ${voltam.length === 1 ? "voltou" : "voltaram"} para a vitrine.`
                  : p.itens.length === 1
                    ? "O livro voltou para a vitrine."
                    : "Os livros voltaram para a vitrine.",
              ),
          )
        }
      >
        {voltam.length === 1 ? `Voltar o ${voltam[0].livroId}` : `Voltar os ${voltam.length} livros`} para a vitrine?{" "}
        {voltam.length === 1 ? "Ele fica" : "Eles ficam"} à venda no site na hora. {naoVai} Não dá para desfazer.
      </Confirmar>
    );
  } else if (pergunta === "entregar") {
    acoes = (
      <Confirmar
        key="entregar"
        rotulo="Marcar como retirado"
        ocupado={ocupado !== null}
        voltar={fecharPergunta}
        aoConfirmar={entregar}
      >
        O cliente já retirou o pedido? {naoVai}
      </Confirmar>
    );
  } else if (p.problema) {
    acoes = <BotaoAcao ocupado={ocupado} key="resolver-botao" nome="resolver" rotulo="Marcar como resolvido" Icone={Check} aoClicar={() => perguntar("resolver")} />;
  } else if (p.situacao === "Aguardando pagamento") {
    acoes = (
      <>
        <BotaoAcao ocupado={ocupado} nome="conferir" rotulo="Conferir pagamento" Icone={RefreshCw} aoClicar={conferir} />
        <BotaoAcao ocupado={ocupado} nome="cancelar" rotulo="Cancelar pedido" Icone={X} tipo="discreto" aoClicar={() => perguntar("cancelar")} />
      </>
    );
  } else if (p.temCobranca && canceladoHaPouco(p)) {
    acoes = <BotaoAcao ocupado={ocupado} key="conferir" nome="conferir" rotulo="Conferir pagamento" Icone={RefreshCw} tipo="secundario" aoClicar={conferir} />;
  } else if (p.situacao === "Pago" && p.entrega === "retirada") {
    acoes = (
      <BotaoAcao
        ocupado={ocupado}
        key="retirar"
        nome="entregar"
        rotulo="Marcar como retirado"
        Icone={PackageCheck}
        aoClicar={deOutro?.length === 0 ? entregar : () => perguntar("entregar")}
      />
    );
  } else if (p.situacao === "Pago") {
    acoes = <BotaoAcao ocupado={ocupado} key="enviar" nome="enviar" rotulo="Marcar como enviado" Icone={Truck} aoClicar={() => perguntar("enviar")} />;
  } else if (p.situacao === "Enviado") {
    acoes = (
      <>
        {!p.saiuEntregaEm && (
          <BotaoAcao
            ocupado={ocupado}
            nome="saiu"
            rotulo="Saiu para entrega"
            Icone={Truck}
            aoClicar={() =>
              fazer(
                "saiu",
                () => acoesPedido.saiu(p.codigo),
                () => avisarComDesfazer(`${p.codigo} saiu para entrega. ${sobreEmail}`, { de: "saiu" }),
              )
            }
          />
        )}
        <BotaoAcao
          ocupado={ocupado}
          nome="entregar"
          rotulo="Marcar como entregue"
          Icone={PackageCheck}
          tipo={p.saiuEntregaEm ? "principal" : "secundario"}
          aoClicar={entregar}
        />
      </>
    );
  } else if (p.situacao === "Devolvido" && !p.livrosNaVitrineEm && deOutro && faltam.length < p.itens.length) {
    acoes = <BotaoAcao ocupado={ocupado} key="vitrine" nome="vitrine" rotulo="Voltar para a vitrine" Icone={LibraryBig} aoClicar={() => perguntar("vitrine")} />;
  }

  // Ao abrir ou fechar uma pergunta, o foco acompanha: o botão que a pessoa tocou deixou de existir.
  const perguntaAntes = useRef(pergunta);
  useEffect(() => {
    const antes = perguntaAntes.current;
    if (antes === pergunta) return;
    perguntaAntes.current = pergunta;
    const detalhe = tituloRef.current?.closest(".pd-detalhe");
    const alvo = pergunta
      ? acoesRef.current?.querySelector<HTMLElement>("input[type=text], button")
      : detalhe?.querySelector<HTMLElement>(`[data-pergunta="${antes}"]`);
    (alvo ?? tituloRef.current)?.focus({ preventScroll: true });
  }, [pergunta]);

  return (
    <>
      <header className="detalhe__cabeca pd-cabeca">
        <div>
          <h2 ref={tituloRef} tabIndex={-1} className="detalhe__titulo">Pedido {p.codigo}</h2>
          <p className="texto-2">
            {diaHora(p.criadoEm)} · {relativo(p.criadoEm)}
          </p>
        </div>
        <button type="button" className="botao-icone" onClick={fecharTudo} aria-label="Fechar detalhe do pedido">
          <X size={20} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </header>

      <div className="pd-corpo">
        <div className="detalhe__situacao pd-linha-situacao">
          <ChipSituacao situacao={p.situacao} rotulo={nomeDaSituacao(p)} />
          {p.forma && <span className="texto-2">{p.forma}</span>}
        </div>

        <Situacao pedido={p} deOutro={deOutro} />
        {p.problema && <Problema pedido={p} deOutro={deOutro} />}

        <section className="detalhe__bloco" aria-label="Livros">
          <h3 className="detalhe__subtitulo">{quantosLivros(p.itens.length)}</h3>
          <ul className="pd-livros">
            {p.itens.map((l) => (
              <li key={l.livroId}>
                <span className="pd-codigo">{l.livroId}</span>
                <span className="celula-dupla">
                  <span>{l.titulo}</span>
                  <span className="texto-2">{autorConhecido(l.autor) ?? AUTOR_A_DEFINIR}</span>
                  {faltam.includes(l) && (
                    <span className="pd-aviso-linha">
                      <TriangleAlert size={14} strokeWidth={1.75} aria-hidden="true" />
                      Com outro destino: não vai neste pedido
                    </span>
                  )}
                </span>
                <span className="num">{emReais(l.preco)}</span>
              </li>
            ))}
          </ul>
          <dl className="detalhe__contas">
            <div>
              <dt>Subtotal</dt>
              <dd>{emReais(p.subtotal)}</dd>
            </div>
            <div>
              <dt>{p.entrega === "retirada" ? "Retirada" : `Frete${p.freteServico ? ` (${p.freteServico})` : ""}`}</dt>
              <dd>{p.entrega === "retirada" ? "grátis" : emReais(p.frete)}</dd>
            </div>
            <div className="detalhe__total">
              <dt>Total</dt>
              <dd>{emReais(p.total)}</dd>
            </div>
            {p.valorPago !== null && p.valorPago !== p.total && (
              <div>
                <dt>Valor pago</dt>
                <dd>{emReais(p.valorPago)}</dd>
              </div>
            )}
            {p.valorDevolvido > 0 && (
              <div>
                <dt>Devolvido ao cliente</dt>
                <dd>{emReais(p.valorDevolvido)}</dd>
              </div>
            )}
          </dl>
        </section>

        <Cliente pedido={p} />

        <section className="detalhe__bloco" aria-label="Entrega">
          <h3 className="detalhe__subtitulo">{p.entrega === "retirada" ? "Retirada com a loja" : "Entrega"}</h3>
          {p.entrega === "retirada" ? (
            <p>O cliente vai buscar. Combine o dia pelo WhatsApp.</p>
          ) : (
            <>
              <address className="pd-endereco">
                {linhasEndereco(p.endereco ?? {}).map((l) => (
                  <span key={l}>{l}</span>
                ))}
              </address>
              {p.freteServico && (
                <p className="texto-2">
                  {p.freteServico}
                  {p.fretePrazo && `, ${p.fretePrazo}`}
                </p>
              )}
              <div className="pd-botoes">
                <button
                  type="button"
                  className="botao botao--secundario botao--p"
                  onClick={() => copiar([p.nome, ...linhasEndereco(p.endereco ?? {})].join("\n"), "Endereço copiado")}
                >
                  <Copy size={16} strokeWidth={1.75} aria-hidden="true" />
                  Copiar endereço
                </button>
              </div>
            </>
          )}
        </section>

        {(p.situacao === "Enviado" || p.rastreio) && (
          <section className="detalhe__bloco" aria-label="Rastreio">
            <h3 className="detalhe__subtitulo">Rastreio</h3>
            <Rastreio codigo={p.rastreio} />
            <div className="pd-botoes">
              {p.rastreio && (
                <button
                  type="button"
                  className="botao botao--secundario botao--p"
                  onClick={() => copiar(p.rastreio!, "Rastreio copiado")}
                >
                  <Copy size={16} strokeWidth={1.75} aria-hidden="true" />
                  Copiar rastreio
                </button>
              )}
              {p.situacao === "Enviado" && !bancoAntigo && (
                <button
                  type="button"
                  className="botao botao--discreto botao--p"
                  data-pergunta="rastreio"
                  onClick={() => perguntar("rastreio")}
                  disabled={ocupado !== null}
                >
                  <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
                  {p.rastreio ? "Corrigir rastreio" : "Colocar rastreio"}
                </button>
              )}
            </div>
          </section>
        )}

        <Andamento pedido={p} />
        {!bancoAntigo && <Emails pedido={p} />}
        <Anotacoes key={p.id} pedido={p} travado={bancoAntigo} />
      </div>

      {acoes && (
        <div ref={medirBarra} className="pd-barra">
          <div ref={acoesRef} className="pd-acoes" {...toque}>
            {acoes}
          </div>
        </div>
      )}
    </>
  );
}

function BotaoAcao({
  nome,
  rotulo,
  Icone,
  tipo = "principal",
  ocupado,
  aoClicar,
}: {
  nome: string;
  rotulo: string;
  Icone: LucideIcon;
  tipo?: "principal" | "secundario" | "discreto";
  /** A ação que está rodando agora, se houver. */
  ocupado: string | null;
  aoClicar: () => void;
}) {
  return (
    <button
      type="button"
      className={`botao botao--${tipo}`}
      data-pergunta={nome}
      onClick={aoClicar}
      disabled={ocupado !== null}
      aria-busy={ocupado === nome || undefined}
    >
      <Icone size={20} strokeWidth={1.75} aria-hidden="true" />
      {ocupado === nome ? "Um instante..." : rotulo}
    </button>
  );
}

/** Pergunta de sim ou não, com o que acontece se a pessoa confirmar. */
function Confirmar({
  children,
  rotulo,
  perigo = false,
  ocupado,
  voltar,
  aoConfirmar,
}: {
  children: ReactNode;
  rotulo: string;
  perigo?: boolean;
  ocupado: boolean;
  voltar: () => void;
  aoConfirmar: () => void;
}) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="pd-confirmar">
      <p id={id} className="pd-pergunta">
        {children}
      </p>
      <div className="pd-dupla">
        <button type="button" className="botao botao--secundario" onClick={voltar} disabled={ocupado}>
          Voltar
        </button>
        <button
          type="button"
          className={`botao ${perigo ? "pd-botao-erro" : "botao--principal"}`}
          onClick={aoConfirmar}
          disabled={ocupado}
        >
          {ocupado ? "Um instante..." : rotulo}
        </button>
      </div>
    </div>
  );
}

function Situacao({ pedido: p, deOutro }: { pedido: PedidoPainel; deOutro: string[] | null }) {
  const um = p.itens.length === 1;
  let texto = "";
  if (p.situacao === "Aguardando pagamento" && p.reservaAte) {
    const dia = diasDesde(p.reservaAte) === 0 ? "" : `${diaMes(p.reservaAte)}, `;
    texto = `${um ? "O livro está guardado" : "Os livros estão guardados"} até ${dia}${hora(p.reservaAte)}.`;
  } else if (p.situacao === "Cancelado") {
    texto = motivoCancelado(p);
  } else if (p.situacao === "Devolvido" && p.livrosNaVitrineEm) {
    texto = um
      ? "O dinheiro foi devolvido e o livro já voltou para a vitrine."
      : "O dinheiro foi devolvido. Os livros que ainda eram deste pedido já voltaram para a vitrine.";
  } else if (p.situacao === "Devolvido" && deOutro?.length === p.itens.length) {
    texto = `O dinheiro foi devolvido. ${um ? "O livro tem" : "Os livros têm"} outro destino, então não há o que voltar para a vitrine.`;
  } else if (p.situacao === "Devolvido") {
    texto = `O dinheiro foi devolvido. ${um ? "O livro não volta sozinho" : "Os livros não voltam sozinhos"} para a vitrine.`;
  }
  return texto ? <p className="texto-2 pd-explica">{texto}</p> : null;
}

function Problema({ pedido: p, deOutro }: { pedido: PedidoPainel; deOutro: string[] | null }) {
  const { houve, fazer } = explicarProblema(p);
  const titulos = p.itens.filter((i) => deOutro?.includes(i.livroId)).map((i) => `${i.livroId} ${i.titulo}`);

  return (
    <section className="pd-problema" aria-label="Precisa de atenção">
      <p className="pd-problema__titulo">
        <TriangleAlert size={18} strokeWidth={1.75} aria-hidden="true" />
        {PROBLEMAS[p.problema!]}
      </p>
      <p>{houve}</p>
      {titulos.length > 0 && <p>Com outro destino: {titulos.join("; ")}.</p>}
      <p>{fazer}</p>
      <div className="pd-botoes">
        <a className="botao botao--secundario botao--p" href={MERCADO_PAGO} target="_blank" rel="noopener noreferrer">
          <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
          Abrir o Mercado Pago
        </a>
        {p.pagamentoId && (
          <button
            type="button"
            className="botao botao--discreto botao--p"
            onClick={() => copiar(p.pagamentoId!, "Número do pagamento copiado")}
          >
            <Copy size={16} strokeWidth={1.75} aria-hidden="true" />
            Copiar nº do pagamento
          </button>
        )}
      </div>
    </section>
  );
}

function Cliente({ pedido: p }: { pedido: PedidoPainel }) {
  const [mostrarCpf, setMostrarCpf] = useState(false);
  const cpf = p.cpf ? mascaraCpf(p.cpf) : null;

  return (
    <section className="detalhe__bloco" aria-label="Cliente">
      <h3 className="detalhe__subtitulo">Cliente</h3>
      <p>{p.nome}</p>
      <p className="texto-2 tabular">{formatarWhatsapp(p.whatsapp)}</p>
      <p className="texto-2 pd-quebra">{p.email ?? "Sem e-mail"}</p>
      {cpf && (
        <div className="pd-cpf">
          <span className="tabular">
            CPF {mostrarCpf ? cpf : `•••.•••.•${cpf.slice(9, 12)}••`}
          </span>
          <button
            type="button"
            className="botao botao--discreto botao--p"
            aria-pressed={mostrarCpf}
            aria-label={mostrarCpf ? "Esconder CPF" : "Mostrar CPF"}
            onClick={() => setMostrarCpf((m) => !m)}
          >
            {mostrarCpf ? (
              <EyeOff size={16} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Eye size={16} strokeWidth={1.75} aria-hidden="true" />
            )}
            {mostrarCpf ? "Esconder" : "Mostrar"}
          </button>
          <button
            type="button"
            className="botao botao--discreto botao--p"
            aria-label="Copiar CPF"
            onClick={() => copiar(p.cpf!, "CPF copiado")}
          >
            <Copy size={16} strokeWidth={1.75} aria-hidden="true" />
            Copiar
          </button>
        </div>
      )}
      <div className="pd-botoes">
        <a
          className="botao botao--secundario botao--p"
          href={`https://wa.me/55${p.whatsapp}?text=${encodeURIComponent(mensagemWhatsapp(p, window.location.origin))}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle size={16} strokeWidth={1.75} aria-hidden="true" />
          Falar com o cliente
        </a>
      </div>
    </section>
  );
}

function Rastreio({ codigo }: { codigo: string | null }) {
  if (!codigo) return <p className="texto-2">Sem código. O cliente ainda não tem como acompanhar.</p>;
  const link = linkRastreio(codigo);
  if (!link) return <p className="tabular pd-quebra">{codigo}</p>;
  return (
    <p>
      <a className="pd-link tabular pd-quebra" href={link} target="_blank" rel="noopener noreferrer">
        {codigo}
        <ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" />
        <span className="sr-only">(acompanhar em outra aba)</span>
      </a>
    </p>
  );
}

function Andamento({ pedido: p }: { pedido: PedidoPainel }) {
  const retirada = p.entrega === "retirada";
  const fim =
    p.situacao === "Cancelado"
      ? { rotulo: "Cancelado", data: p.canceladoEm }
      : p.situacao === "Devolvido"
        ? { rotulo: "Dinheiro devolvido", data: p.devolvidoEm }
        : null;
  const etapas = [
    { rotulo: "Pedido feito", data: p.criadoEm },
    { rotulo: "Pagamento confirmado", data: p.pagoEm },
    ...(retirada ? [] : [{ rotulo: "Enviado", data: p.enviadoEm }]),
    // Etapa opcional: só aparece se a equipe marcou.
    ...(p.saiuEntregaEm ? [{ rotulo: "Saiu para entrega", data: p.saiuEntregaEm }] : []),
    { rotulo: retirada ? "Retirado" : "Entregue", data: p.entregueEm },
  ];
  // Encerrado: só o que aconteceu, sem etapas "pendentes" que não virão.
  const lista = fim ? [...etapas.filter((e) => e.data), fim] : etapas;

  return (
    <section className="detalhe__bloco" aria-label="Andamento">
      <h3 className="detalhe__subtitulo">Andamento</h3>
      <ol className="andamento">
        {lista.map((e) => (
          <li key={e.rotulo} className={e.data ? "andamento__feito" : undefined}>
            <span className="andamento__marca" aria-hidden="true">
              {e.data ? <Check size={12} strokeWidth={2.5} /> : <Circle size={8} strokeWidth={2} />}
            </span>
            <span>{e.rotulo}</span>
            <span className="texto-3 tabular">{e.data ? diaHora(e.data) : "pendente"}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Emails({ pedido: p }: { pedido: PedidoPainel }) {
  const emails = useEmailsDoPedido(p.id);
  const [enviando, setEnviando] = useState<string | null>(null);
  if (!emails || emails.length === 0) return null;

  const tentar = async (id: string) => {
    if (enviando) return;
    setEnviando(id);
    const r = await acoesPedido.reenviarEmail(p.codigo, id);
    setEnviando(null);
    fecharAvisos((a) => a.id === `erro-${p.codigo}`);
    if (r.ok) mostrarAviso({ id: "email", tom: "sucesso", texto: "E-mail enviado." });
    else avisarErro(p.codigo, r);
    recuperarFoco();
  };

  return (
    <section className="detalhe__bloco" aria-label="E-mails">
      <h3 className="detalhe__subtitulo">E-mails</h3>
      <ul className="pd-emails">
        {emails.map((a) => (
          <li key={a.id}>
            <Mail size={16} strokeWidth={1.75} aria-hidden="true" />
            <span className="celula-dupla">
              <span>
                {nomeDoEmail(a)} <span className="texto-3">· {a.destinatario === "cliente" ? "cliente" : "equipe"}</span>
              </span>
              <span className={a.situacao === "falhou" ? "pd-falhou" : "texto-2"}>{situacaoDoEmail(a)}</span>
            </span>
            {a.situacao === "falhou" && (
              <button
                type="button"
                className="botao botao--secundario botao--p"
                onClick={() => tentar(a.id)}
                disabled={enviando !== null}
              >
                {enviando === a.id ? "Enviando..." : "Tentar de novo"}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

const LIMITE_ANOTACAO = 1000;
/** Conta como o banco: um emoji é um caractere só. */
const tamanho = (texto: string) => [...texto.trim()].length;

function Anotacoes({ pedido: p, travado }: { pedido: PedidoPainel; travado: boolean }) {
  const id = useId();
  const chave = chaveAnotacao(p.id);
  const rascunho = useRascunho(chave);
  const [salvando, setSalvando] = useState(false);
  const secaoRef = useRef<HTMLElement>(null);
  const texto = rascunho?.texto ?? p.observacoes;
  const mudou = rascunho !== null && rascunho.texto.trim() !== p.observacoes.trim();
  // Outra pessoa salvou enquanto esta escrevia.
  const conflito = mudou && rascunho.base !== p.observacoes;
  const usados = tamanho(texto);
  const passou = usados - LIMITE_ANOTACAO;
  const toque = useSegundoToque(`${mudou}|${conflito && p.observacoes}`);

  /** Os botões somem depois de usados: o foco fica nesta parte do pedido. */
  const manterFoco = () =>
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) secaoRef.current?.focus({ preventScroll: true });
    });

  const salvar = async () => {
    if (!rascunho || salvando || passou > 0) return;
    setSalvando(true);
    // Com as duas versões na tela, o que a pessoa viu é a de agora; senão, a de quando começou.
    const r = await acoesPedido.anotar(p.codigo, rascunho.texto, conflito ? p.observacoes : rascunho.base);
    setSalvando(false);
    if (r.ok) {
      guardarRascunho(chave, null);
      fecharAvisos((a) => a.id === `erro-${p.codigo}`);
      mostrarAviso({ id: "anotar", tom: "sucesso", texto: "Anotação salva.", duracao: 3000 });
    } else if (r.motivo !== "valor_mudou") {
      avisarErro(p.codigo, r);
    }
    manterFoco();
  };

  return (
    <section ref={secaoRef} tabIndex={-1} className="detalhe__bloco" aria-label="Anotações da equipe">
      <label htmlFor={id} className="detalhe__subtitulo">
        Anotações da equipe
      </label>
      <textarea
        id={id}
        className="pd-anotacoes"
        rows={3}
        placeholder="Só vocês veem"
        value={texto}
        disabled={travado}
        readOnly={salvando}
        aria-invalid={passou > 0 || undefined}
        aria-describedby={`${id}-limite`}
        onChange={(e) => guardarRascunho(chave, { texto: e.target.value, base: rascunho?.base ?? p.observacoes })}
      />
      <p id={`${id}-limite`} className={`pd-limite ${passou > 0 ? "pd-falhou" : "texto-2"}`}>
        {passou > 0
          ? `${passou === 1 ? "Passou 1 letra" : `Passaram ${passou} letras`} do limite de 1.000. Encurte para salvar.`
          : `${usados.toLocaleString("pt-BR")} de 1.000`}
      </p>
      {/* Sempre na página, para o leitor de tela anunciar quando a mudança da outra pessoa chegar. */}
      <div role="status">
        {conflito && (
          <p className="pd-conflito">
            Outra pessoa mudou esta anotação enquanto você escrevia. Agora está:{" "}
            <q>{p.observacoes || "(vazia)"}</q> A sua está no campo acima.
          </p>
        )}
      </div>
      {mudou && (
        <div className="pd-botoes" {...toque}>
          <button
            type="button"
            className="botao botao--secundario botao--p"
            onClick={salvar}
            disabled={salvando || passou > 0}
          >
            {salvando ? "Salvando..." : conflito ? "Usar a minha" : "Salvar anotação"}
          </button>
          <button
            type="button"
            className="botao botao--discreto botao--p"
            onClick={() => {
              guardarRascunho(chave, null);
              manterFoco();
            }}
            disabled={salvando}
          >
            {conflito ? "Ficar com a atual" : "Descartar"}
          </button>
        </div>
      )}
    </section>
  );
}

const LIMITE_RASTREIO = 60;

function FormularioRastreio({
  codigo,
  atual = "",
  digitar,
  rotulo,
  dica,
  aviso,
  ficarComAtual,
  reenviar: textoReenviar,
  ocupado,
  gravar,
  voltar,
}: {
  /** O que está no campo. Fica guardado fora daqui para não se perder. */
  codigo: string;
  /** O código salvo no pedido. */
  atual?: string;
  digitar: (codigo: string) => void;
  rotulo: (vazio: boolean) => string;
  dica?: string;
  /** O que a pessoa precisa ler antes: um livro que não vai, ou o que outra pessoa mudou. */
  aviso?: ReactNode;
  ficarComAtual?: () => void;
  reenviar?: string;
  ocupado: boolean;
  gravar: (codigo: string, reenviar: boolean) => void;
  voltar: () => void;
}) {
  const id = useId();
  const [marcou, setMarcou] = useState<boolean | null>(null);
  const limpo = limparRastreio(codigo);
  const vazio = limpo === "";
  const comprido = [...limpo].length > LIMITE_RASTREIO;
  // O e-mail de novo já vem marcado quando o cliente ainda não tinha código nenhum.
  const reenviar = Boolean(textoReenviar) && !vazio && (marcou ?? atual === "");

  return (
    <form
      className="pd-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!comprido) gravar(limpo, reenviar);
      }}
    >
      <div role="status">{aviso && <p className="pd-conflito">{aviso}</p>}</div>
      <label htmlFor={id}>Código de rastreio</label>
      <input
        id={id}
        type="text"
        value={codigo}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        placeholder="Ex.: AA123456785BR"
        readOnly={ocupado}
        aria-invalid={comprido || undefined}
        aria-describedby={comprido || (dica && vazio) ? `${id}-dica` : undefined}
        onChange={(e) => digitar(e.target.value)}
      />
      {comprido ? (
        <p id={`${id}-dica`} className="pd-falhou">
          O código passou de {LIMITE_RASTREIO} letras. Confira se foi copiado certo.
        </p>
      ) : (
        dica &&
        vazio && (
          <p id={`${id}-dica`} className="texto-2">
            {dica}
          </p>
        )
      )}
      {textoReenviar && !vazio && (
        <label className="pd-marcar">
          <input type="checkbox" checked={reenviar} onChange={(e) => setMarcou(e.target.checked)} />
          {textoReenviar}
        </label>
      )}
      <div className="pd-dupla">
        <button type="button" className="botao botao--secundario" onClick={ficarComAtual ?? voltar} disabled={ocupado}>
          {ficarComAtual ? "Ficar com o atual" : "Voltar"}
        </button>
        <button
          type="submit"
          className="botao botao--principal"
          disabled={ocupado || comprido || (!dica && limpo === atual && !reenviar)}
        >
          {ocupado ? "Um instante..." : rotulo(vazio)}
        </button>
      </div>
    </form>
  );
}
