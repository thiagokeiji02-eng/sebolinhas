"use client";

import { useEffect, useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { adicionarProcuraSe, reenviarProcuramSePendentes } from "@/lib/procuramSe";
import { formatarWhatsapp, linkWhatsappLoja, validarWhatsapp } from "@/lib/whatsapp";
import { IconeCheck } from "../Icones";
import { EASE_MARCA } from "../movimento";
import { INSTAGRAM } from "../Secoes";

type Props = {
  /** Texto buscado, para já vir no campo do livro. */
  sugestao: string;
  /** Filtros aplicados na hora (vão junto no pedido, para o dashboard). */
  filtros: string;
  onCancelar?: () => void;
};

/**
 * "Não achou? A gente procura para você": nome do livro + WhatsApp.
 * O pedido vai para a tabela "procuram_se" do Supabase (lib/procuramSe), que o dashboard lê.
 */
export function PecaProcura({ sugestao, filtros, onCancelar }: Props) {
  const id = useId();
  const [livro, setLivro] = useState(sugestao);
  const [whatsapp, setWhatsapp] = useState("");
  // `geral` termina em "ou": o link para falar com a loja completa a frase.
  const [erros, setErros] = useState<{ livro?: string; whatsapp?: string; geral?: string }>({});
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  // Pedidos que ficaram no navegador numa visita sem rede sobem agora.
  useEffect(() => {
    void reenviarProcuramSePendentes();
  }, []);

  const enviar = async () => {
    if (enviando) return;
    const novos: typeof erros = {};
    if (livro.trim().length < 2) novos.livro = "Escreva o nome do livro (e o autor, se souber).";
    const zap = validarWhatsapp(whatsapp);
    if (!zap.ok) novos.whatsapp = zap.erro;
    setErros(novos);
    if (novos.livro) {
      document.getElementById(`${id}-livro`)?.focus();
      return;
    }
    if (novos.whatsapp) {
      document.getElementById(`${id}-whatsapp`)?.focus();
      return;
    }
    setEnviando(true);
    const resultado = await adicionarProcuraSe({ livro, whatsapp, filtros });
    setEnviando(false);
    if (resultado === "limite") {
      setErros({
        geral: "Já recebemos muitos pedidos em pouco tempo. Se você já pediu, pode deixar que estamos procurando; senão, tente de novo mais tarde ou",
      });
      return;
    }
    if (resultado === "erro") {
      setErros({ geral: "Não conseguimos guardar o pedido agora. Tente de novo ou" });
      return;
    }
    setEnviado(true);
  };

  const whatsappLoja = linkWhatsappLoja(`Oi, Seboreando! Estou procurando um livro: ${livro.trim()}`);

  return (
    <div className="rounded-g border border-borda bg-superficie p-5 text-left shadow-1 md:p-6">
      <AnimatePresence mode="wait" initial={false}>
        {enviado ? (
          <motion.div
            key="pronto"
            role="status"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: EASE_MARCA }}
            className="flex gap-3"
          >
            <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-pilula bg-verde-suave text-verde-acao">
              <IconeCheck />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[20px] leading-7 font-medium">Pedido anotado!</p>
              <p className="mt-1 text-texto-2 [overflow-wrap:anywhere]">
                Vamos procurar <strong className="font-semibold text-texto">{livro.trim()}</strong>. Assim que ele chegar,
                chamamos você no WhatsApp <span className="tabular-nums">{formatarWhatsapp(whatsapp)}</span>.
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="formulario"
            noValidate
            exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_MARCA } }}
            onSubmit={(e) => {
              e.preventDefault();
              void enviar();
            }}
          >
            <p className="titulo text-[36px] leading-[0.98] md:text-[44px]">procurando um livro? conta pra gente.</p>
            <p className="mt-1 text-texto-2">
              Deixe o nome do livro e seu WhatsApp. Quando ele chegar, a gente te avisa. Sem compromisso de compra.
            </p>

            <div className="mt-5 grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <div>
                <label htmlFor={`${id}-livro`} className="block font-medium">
                  Qual livro?
                </label>
                <input
                  id={`${id}-livro`}
                  value={livro}
                  maxLength={160}
                  onChange={(e) => setLivro(e.target.value)}
                  aria-invalid={Boolean(erros.livro)}
                  aria-describedby={erros.livro ? `${id}-erro-livro` : undefined}
                  placeholder="Ex.: Quincas Borba, Machado de Assis"
                  className="mt-1.5 h-12 w-full rounded-m border border-borda-campo bg-superficie px-4 text-texto transition-[border-color] duration-150 ease-marca placeholder:text-texto-3 hover:border-texto-2 aria-[invalid=true]:border-erro"
                />
                {erros.livro && (
                  <p id={`${id}-erro-livro`} className="mt-1.5 text-sm text-erro">
                    {erros.livro}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor={`${id}-whatsapp`} className="block font-medium">
                  Seu WhatsApp
                </label>
                <input
                  id={`${id}-whatsapp`}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(formatarWhatsapp(e.target.value))}
                  aria-invalid={Boolean(erros.whatsapp)}
                  aria-describedby={erros.whatsapp ? `${id}-erro-whatsapp` : undefined}
                  placeholder="(11) 98765-4321"
                  className="mt-1.5 h-12 w-full rounded-m border border-borda-campo bg-superficie px-4 text-texto tabular-nums transition-[border-color] duration-150 ease-marca placeholder:text-texto-3 hover:border-texto-2 aria-[invalid=true]:border-erro"
                />
                {erros.whatsapp && (
                  <p id={`${id}-erro-whatsapp`} className="mt-1.5 text-sm text-erro">
                    {erros.whatsapp}
                  </p>
                )}
              </div>
            </div>

            {erros.geral && (
              <p role="alert" className="mt-3 text-sm text-erro">
                {erros.geral}{" "}
                <a
                  href={whatsappLoja ?? INSTAGRAM}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                >
                  {whatsappLoja ? "fale com a gente pelo WhatsApp" : "fale com a gente pelo Instagram"}
                </a>
                .
              </p>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="submit"
                aria-disabled={enviando}
                className="pressionavel inline-flex h-12 items-center rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover aria-disabled:opacity-70"
              >
                {enviando ? "Anotando..." : "Me avise quando chegar"}
              </button>
              {onCancelar && (
                <button
                  type="button"
                  onClick={onCancelar}
                  className="pressionavel inline-flex h-12 items-center rounded-m px-4 font-medium text-texto hover:bg-superficie-2"
                >
                  Agora não
                </button>
              )}
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
