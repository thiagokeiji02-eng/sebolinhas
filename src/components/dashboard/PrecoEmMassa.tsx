"use client";

import { useEffect, useEffectEvent, useId, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { pedidoDoLivro, type RegistroLivroBanco } from "@/lib/acervo/adaptador";
import { acoesAcervo } from "@/lib/acervo/loja";
import { emReais } from "./formato";

type Alcance = "avenda" | "semPreco" | "filtrados";

/**
 * Painel lateral para trocar o preço de vários livros de uma vez.
 * Livros vendidos ficam de fora sempre: o preço deles é o da venda. Os presos a um pedido do site também.
 */
export function PrecoEmMassa({
  aberto,
  registros,
  idsFiltrados,
  aoFechar,
  aoConcluir,
}: {
  aberto: boolean;
  registros: RegistroLivroBanco[];
  idsFiltrados: string[];
  aoFechar: () => void;
  aoConcluir: (mensagem: string) => void;
}) {
  if (!aberto) return null;
  return (
    <PrecoEmMassaConteudo
      registros={registros}
      idsFiltrados={idsFiltrados}
      aoFechar={aoFechar}
      aoConcluir={aoConcluir}
    />
  );
}

function PrecoEmMassaConteudo({
  registros,
  idsFiltrados,
  aoFechar,
  aoConcluir,
}: {
  registros: RegistroLivroBanco[];
  idsFiltrados: string[];
  aoFechar: () => void;
  aoConcluir: (mensagem: string) => void;
}) {
  const ids = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const precoRef = useRef<HTMLInputElement>(null);
  const voltarFocoRef = useRef<HTMLElement | null>(null);

  const [preco, setPreco] = useState("");
  const [alcance, setAlcance] = useState<Alcance>("avenda");
  const [confirmando, setConfirmando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const aVenda = registros.filter((r) => r.situacao !== "Vendido");
  const filtrados = new Set(idsFiltrados);
  const grupos: Record<Alcance, RegistroLivroBanco[]> = {
    avenda: aVenda,
    semPreco: aVenda.filter((r) => !(r.preco > 0)),
    filtrados: aVenda.filter((r) => filtrados.has(r.id)),
  };
  const livres = (id: Alcance) => grupos[id].filter((r) => !pedidoDoLivro(r.reservado_para));
  const alvo = livres(alcance);
  const presos = grupos[alcance].length - alvo.length;

  // Durante a troca, espera a resposta: fechar aqui esconderia uma falha.
  const tentarFechar = () => {
    if (!salvando) aoFechar();
  };
  const aoEsc = useEffectEvent(tentarFechar);

  useEffect(() => {
    voltarFocoRef.current = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => precoRef.current?.focus());
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        aoEsc();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focaveis = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focaveis.length === 0) return;
      const primeiro = focaveis[0];
      const ultimo = focaveis[focaveis.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
      }
    };
    window.addEventListener("keydown", aoTeclar);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", aoTeclar);
      const voltar = voltarFocoRef.current;
      if (voltar && document.contains(voltar)) voltar.focus({ preventScroll: true });
    };
  }, []);

  const lerPreco = () => {
    const texto = preco.replace(/\s|R\$/gi, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
    if (!/^\d+(\.\d{1,2})?$/.test(texto)) return null;
    const n = Number(texto);
    return Number.isFinite(n) && n >= 0 && n <= 100000 ? n : null;
  };

  const aoEnviar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    const valor = lerPreco();
    if (valor === null) {
      setErro("Informe um preço válido (ex.: 2,00 ou 29,90).");
      setConfirmando(false);
      precoRef.current?.focus();
      return;
    }
    if (alvo.length === 0) {
      setErro("Nenhum livro nesse grupo. Escolha outra opção.");
      setConfirmando(false);
      return;
    }
    if (!confirmando) {
      setConfirmando(true);
      return;
    }
    setSalvando(true);
    try {
      // Os presos vão junto só para a contagem: quem decide é a conferência feita na hora de gravar.
      const { alterados: n, presos: pulados } = await acoesAcervo.alterarPrecoEmMassa(
        grupos[alcance].map((r) => r.id),
        valor,
      );
      const troca = `Preço de ${n} ${n === 1 ? "livro" : "livros"} trocado para ${emReais(valor)}.`;
      const deFora =
        pulados === 0
          ? ""
          : pulados === 1
            ? " 1 livro preso a um pedido ficou de fora."
            : ` ${pulados} livros presos a pedidos ficaram de fora.`;
      aoConcluir(troca + deFora);
      aoFechar();
    } catch {
      setErro("Não consegui trocar os preços agora. Confira sua conexão e tente de novo.");
      setConfirmando(false);
    } finally {
      setSalvando(false);
    }
  };

  const valorLido = lerPreco();
  const opcoes: { id: Alcance; rotulo: string }[] = [
    { id: "avenda", rotulo: "Todos os livros à venda (disponíveis e reservados)" },
    { id: "semPreco", rotulo: "Só os livros sem preço" },
    { id: "filtrados", rotulo: "Só os livros filtrados na tabela agora" },
  ];

  return (
    <div className="ac-editor-camada" role="presentation">
      <div className="ac-editor-veu" onClick={tentarFechar} aria-hidden="true" />
      <div ref={dialogRef} className="ac-editor" role="dialog" aria-modal="true" aria-labelledby={`${ids}-titulo`}>
        <div className="ac-editor__topo">
          <h2 id={`${ids}-titulo`} className="ac-editor__titulo">
            Alterar preços em massa
          </h2>
          <button type="button" className="botao-icone" onClick={tentarFechar} disabled={salvando} aria-label="Fechar">
            <X size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <form className="ac-editor__form" onSubmit={aoEnviar} noValidate>
          <div className="ac-editor__corpo">
            {erro && (
              <p className="ac-editor__erro" role="alert">
                {erro}
              </p>
            )}

            <div className="campo">
              <label htmlFor={`${ids}-preco`}>Novo preço (R$)</label>
              <input
                ref={precoRef}
                id={`${ids}-preco`}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={preco}
                onChange={(e) => {
                  setPreco(e.target.value);
                  setConfirmando(false);
                }}
                placeholder="Ex.: 29,90"
              />
            </div>

            <fieldset className="ac-massa__grupo">
              <legend>Quais livros</legend>
              {opcoes.map((o) => (
                <label key={o.id} className="ac-editor__check">
                  <input
                    type="radio"
                    name={`${ids}-alcance`}
                    value={o.id}
                    checked={alcance === o.id}
                    onChange={() => {
                      setAlcance(o.id);
                      setConfirmando(false);
                    }}
                  />
                  <span>
                    {o.rotulo} <span className="texto-3 tabular">({livres(o.id).length})</span>
                  </span>
                </label>
              ))}
            </fieldset>

            <p className="texto-2 ac-massa__nota">
              Livros vendidos nunca mudam de preço. Pedidos já feitos guardam o preço da hora da compra.
              {presos === 1 && " 1 livro preso a um pedido do site fica de fora."}
              {presos > 1 && ` ${presos} livros presos a pedidos do site ficam de fora.`}
            </p>

            {confirmando && valorLido !== null && (
              <p className="ac-massa__confirma" role="status">
                Vou trocar o preço de <strong>{alvo.length}</strong> {alvo.length === 1 ? "livro" : "livros"} para{" "}
                <strong>{emReais(valorLido)}</strong>. Clique em confirmar para continuar.
              </p>
            )}
          </div>

          <div className="ac-editor__rodape">
            <div className="ac-editor__acoes">
              <button type="button" className="botao botao--discreto" onClick={aoFechar} disabled={salvando}>
                Cancelar
              </button>
              <button type="submit" className="botao botao--principal" disabled={salvando} aria-busy={salvando}>
                {salvando ? "Trocando..." : confirmando ? `Confirmar (${alvo.length})` : "Trocar preços"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
