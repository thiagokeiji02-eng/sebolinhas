"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, Reorder, motion, useDragControls } from "motion/react";
import {
  GripVertical,
  Heading1,
  Heading2,
  Image as IconeImagem,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Plus,
  Quote,
  SquareCheck,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import type { Bloco, TipoBloco } from "@/data/conteudo";
import { CURVA, MOLA_RAPIDA } from "../movimento";
import { Caixa } from "./Caixa";
import { novoId } from "./loja";

// Editor de blocos estilo Notion: "/" abre o menu de blocos, atalhos de markdown,
// arrastar pela alça (ou Alt+Shift+↑/↓), Enter divide, Backspace junta.

type ItemMenu = { tipo: TipoBloco; nome: string; dica: string; icone: LucideIcon; chaves: string };
const ITENS: ItemMenu[] = [
  { tipo: "texto", nome: "Texto", dica: "Parágrafo simples", icone: Pilcrow, chaves: "texto paragrafo p" },
  { tipo: "titulo", nome: "Título", dica: "Atalho: # e espaço", icone: Heading1, chaves: "titulo h1 cabecalho" },
  { tipo: "subtitulo", nome: "Subtítulo", dica: "Atalho: ## e espaço", icone: Heading2, chaves: "subtitulo h2" },
  { tipo: "lista", nome: "Lista", dica: "Atalho: - e espaço", icone: List, chaves: "lista marcadores bullet" },
  { tipo: "numerada", nome: "Lista numerada", dica: "Atalho: 1. e espaço", icone: ListOrdered, chaves: "numerada numeros 1" },
  { tipo: "tarefa", nome: "Checklist", dica: "Atalho: [] e espaço", icone: SquareCheck, chaves: "checklist tarefa todo caixa" },
  { tipo: "citacao", nome: "Citação", dica: "Atalho: > e espaço", icone: Quote, chaves: "citacao quote fala" },
  { tipo: "divisor", nome: "Divisor", dica: "Atalho: ---", icone: Minus, chaves: "divisor linha separador hr" },
  { tipo: "imagem", nome: "Imagem por link", dica: "Cole o endereço da imagem", icone: IconeImagem, chaves: "imagem foto url link" },
];

const ATALHOS: [RegExp, TipoBloco][] = [
  [/^#\s$/, "titulo"],
  [/^##\s$/, "subtitulo"],
  [/^[-*]\s$/, "lista"],
  [/^1[.)]\s$/, "numerada"],
  [/^\[\s?\]\s$/, "tarefa"],
  [/^>\s$/, "citacao"],
];

const COM_TEXTO = (t: TipoBloco) => t !== "divisor" && t !== "imagem";
const CONTINUA = (t: TipoBloco) => t === "lista" || t === "numerada" || t === "tarefa";

const normalizar = (s: string) =>
  s
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

const PLACEHOLDER: Partial<Record<TipoBloco, string>> = {
  titulo: "Título",
  subtitulo: "Subtítulo",
  lista: "Item da lista",
  numerada: "Item",
  tarefa: "Tarefa",
  citacao: "Citação",
};

const CRESCE_SOZINHO = typeof CSS !== "undefined" && CSS.supports?.("field-sizing", "content");

/** Altura do textarea acompanha o texto (navegadores sem `field-sizing: content`). */
export function ajustarAltura(el: HTMLTextAreaElement | null) {
  if (!el || CRESCE_SOZINHO) return;
  el.style.height = "0px";
  el.style.height = `${el.scrollHeight}px`;
}

export function EditorBlocos({
  blocos,
  aoMudar,
  rotulo,
}: {
  blocos: Bloco[];
  aoMudar: (b: Bloco[]) => void;
  rotulo: string;
}) {
  const campos = useRef(new Map<string, HTMLTextAreaElement | HTMLElement>());
  const pedidoFoco = useRef<{ id: string; pos: number | "fim" } | null>(null);
  const [menu, setMenu] = useState<{ id: string; inicio: number; busca: string; indice: number } | null>(null);
  const idMenu = useId();

  // Aplica o foco pedido depois que a lista nova foi desenhada.
  useLayoutEffect(() => {
    const p = pedidoFoco.current;
    if (!p) return;
    const el = campos.current.get(p.id);
    if (!el) return;
    pedidoFoco.current = null;
    el.focus();
    if (el instanceof HTMLTextAreaElement) {
      const pos = p.pos === "fim" ? el.value.length : p.pos;
      el.setSelectionRange(pos, pos);
    }
  });

  const focar = (id: string, pos: number | "fim" = 0) => {
    pedidoFoco.current = { id, pos };
  };

  const trocar = (id: string, patch: Partial<Bloco>) => aoMudar(blocos.map((b) => (b.id === id ? { ...b, ...patch } : b)));

  const inserirDepois = (id: string, novo: Bloco, base = blocos) => {
    const i = base.findIndex((b) => b.id === id);
    const lista = [...base];
    lista.splice(i + 1, 0, novo);
    return lista;
  };

  const mover = (id: string, delta: number) => {
    const i = blocos.findIndex((b) => b.id === id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= blocos.length) return;
    const lista = [...blocos];
    const [b] = lista.splice(i, 1);
    lista.splice(j, 0, b);
    focar(id, "fim");
    aoMudar(lista);
  };

  const remover = (id: string) => {
    const i = blocos.findIndex((b) => b.id === id);
    const resto = blocos.filter((b) => b.id !== id);
    const alvo = resto[Math.max(0, i - 1)];
    if (alvo) focar(alvo.id, "fim");
    aoMudar(resto.length ? resto : [{ id: novoId("b"), tipo: "texto", texto: "" }]);
  };

  const filtrados = menu
    ? ITENS.filter((it) => {
        const q = normalizar(menu.busca);
        return !q || normalizar(it.nome).includes(q) || it.chaves.includes(q);
      })
    : [];

  const escolher = (item: ItemMenu, bloco: Bloco, el: HTMLTextAreaElement | null) => {
    if (!menu) return;
    const fimBusca = menu.inicio + 1 + menu.busca.length;
    const texto = bloco.texto.slice(0, menu.inicio) + bloco.texto.slice(fimBusca);
    setMenu(null);
    const vazio = texto.trim() === "";
    let lista = blocos;
    if (item.tipo === "divisor") {
      const depois: Bloco = { id: novoId("b"), tipo: "texto", texto: "" };
      if (vazio) {
        lista = inserirDepois(bloco.id, depois, blocos.map((b) => (b.id === bloco.id ? { ...b, tipo: "divisor", texto: "" } : b)));
      } else {
        const div: Bloco = { id: novoId("b"), tipo: "divisor", texto: "" };
        lista = inserirDepois(div.id, depois, inserirDepois(bloco.id, div, blocos.map((b) => (b.id === bloco.id ? { ...b, texto } : b))));
      }
      focar(depois.id);
    } else if (vazio) {
      lista = blocos.map((b) => (b.id === bloco.id ? { ...b, tipo: item.tipo, texto: "", feito: false, url: item.tipo === "imagem" ? "" : undefined } : b));
      focar(bloco.id);
    } else {
      const novo: Bloco = { id: novoId("b"), tipo: item.tipo, texto: "", ...(item.tipo === "imagem" ? { url: "" } : {}) };
      lista = inserirDepois(bloco.id, novo, blocos.map((b) => (b.id === bloco.id ? { ...b, texto } : b)));
      focar(novo.id);
    }
    aoMudar(lista);
    el?.blur();
  };

  const aoDigitar = (bloco: Bloco, e: ChangeEvent<HTMLTextAreaElement>) => {
    const v = e.target.value;
    const cursor = e.target.selectionStart ?? v.length;
    ajustarAltura(e.target);

    // Atalhos de markdown no começo do bloco.
    if (cursor <= 4) {
      const inicio = v.slice(0, cursor);
      for (const [re, tipo] of ATALHOS) {
        if (re.test(inicio) && bloco.tipo !== tipo) {
          setMenu(null);
          focar(bloco.id, 0);
          trocar(bloco.id, { tipo, texto: v.slice(cursor), feito: false });
          return;
        }
      }
      if (v === "---") {
        const depois: Bloco = { id: novoId("b"), tipo: "texto", texto: "" };
        focar(depois.id);
        aoMudar(inserirDepois(bloco.id, depois, blocos.map((b) => (b.id === bloco.id ? { ...b, tipo: "divisor", texto: "" } : b))));
        return;
      }
    }

    // Menu "/".
    if (menu && menu.id === bloco.id) {
      const busca = v.slice(menu.inicio + 1, cursor);
      if (cursor <= menu.inicio || v[menu.inicio] !== "/" || /\s/.test(busca) || busca.length > 20) setMenu(null);
      else setMenu({ ...menu, busca, indice: 0 });
    } else if (v[cursor - 1] === "/" && (cursor === 1 || /\s/.test(v[cursor - 2])) && v.length > bloco.texto.length) {
      setMenu({ id: bloco.id, inicio: cursor - 1, busca: "", indice: 0 });
    }
    trocar(bloco.id, { texto: v });
  };

  const aoTeclar = (bloco: Bloco, i: number, e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    const { selectionStart: ini, selectionEnd: fim, value } = el;

    if (menu && menu.id === bloco.id) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const n = filtrados.length || 1;
        setMenu({ ...menu, indice: (menu.indice + (e.key === "ArrowDown" ? 1 : -1) + n) % n });
        return;
      }
      if ((e.key === "Enter" || e.key === "Tab") && filtrados.length) {
        e.preventDefault();
        escolher(filtrados[menu.indice] ?? filtrados[0], bloco, null);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setMenu(null);
        return;
      }
    }

    if (e.altKey && e.shiftKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      e.preventDefault();
      mover(bloco.id, e.key === "ArrowUp" ? -1 : 1);
      return;
    }

    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (CONTINUA(bloco.tipo) && value === "") {
        trocar(bloco.id, { tipo: "texto" });
        return;
      }
      const antes = value.slice(0, ini);
      const depois = value.slice(fim);
      const novo: Bloco = {
        id: novoId("b"),
        tipo: CONTINUA(bloco.tipo) ? bloco.tipo : "texto",
        texto: depois,
        ...(bloco.tipo === "tarefa" ? { feito: false } : {}),
      };
      focar(novo.id, 0);
      aoMudar(inserirDepois(bloco.id, novo, blocos.map((b) => (b.id === bloco.id ? { ...b, texto: antes } : b))));
      return;
    }

    if (e.key === "Backspace" && ini === 0 && fim === 0) {
      if (bloco.tipo !== "texto") {
        e.preventDefault();
        trocar(bloco.id, { tipo: "texto" });
        return;
      }
      const anterior = blocos[i - 1];
      if (!anterior) return;
      e.preventDefault();
      if (!COM_TEXTO(anterior.tipo)) {
        // Apaga o divisor/imagem que está logo acima.
        focar(bloco.id, 0);
        aoMudar(blocos.filter((b) => b.id !== anterior.id));
        return;
      }
      focar(anterior.id, anterior.texto.length);
      aoMudar(blocos.filter((b) => b.id !== bloco.id).map((b) => (b.id === anterior.id ? { ...b, texto: b.texto + value } : b)));
      return;
    }

    if (e.key === "ArrowUp" && ini === 0 && fim === 0 && i > 0) {
      const alvo = [...blocos.slice(0, i)].reverse().find((b) => COM_TEXTO(b.tipo) || b.tipo === "imagem");
      if (alvo) {
        e.preventDefault();
        campos.current.get(alvo.id)?.focus();
      }
    }
    if (e.key === "ArrowDown" && ini === value.length && i < blocos.length - 1) {
      const alvo = blocos.slice(i + 1).find((b) => COM_TEXTO(b.tipo));
      if (alvo) {
        e.preventDefault();
        focar(alvo.id, 0);
        const el2 = campos.current.get(alvo.id);
        el2?.focus();
        if (el2 instanceof HTMLTextAreaElement) el2.setSelectionRange(0, 0);
        pedidoFoco.current = null;
      }
    }
  };

  const numeros: number[] = [];
  blocos.forEach((b, i) => numeros.push(b.tipo === "numerada" ? (i > 0 ? numeros[i - 1] : 0) + 1 : 0));
  return (
    <div className="ct-editor" aria-label={rotulo} role="group">
      <Reorder.Group axis="y" values={blocos} onReorder={aoMudar} as="div" className="ct-editor__blocos">
        <AnimatePresence initial={false}>
          {blocos.map((bloco, i) => {
            const numero = numeros[i];
            return (
              <ItemBloco
                key={bloco.id}
                bloco={bloco}
                numero={numero}
                registrar={(el) => {
                  if (el) campos.current.set(bloco.id, el);
                  else campos.current.delete(bloco.id);
                }}
                aoDigitar={(e) => aoDigitar(bloco, e)}
                aoTeclar={(e) => aoTeclar(bloco, i, e)}
                aoMudar={(patch) => trocar(bloco.id, patch)}
                aoMover={(d) => mover(bloco.id, d)}
                aoRemover={() => remover(bloco.id)}
                aoAdicionar={() => {
                  const novo: Bloco = { id: novoId("b"), tipo: "texto", texto: "" };
                  focar(novo.id);
                  aoMudar(inserirDepois(bloco.id, novo));
                }}
                aoSair={() => setMenu((m) => (m?.id === bloco.id ? null : m))}
                menu={
                  menu?.id === bloco.id ? (
                    <MenuBarra
                      id={idMenu}
                      itens={filtrados}
                      indice={menu.indice}
                      aoEscolher={(it) => escolher(it, bloco, null)}
                      aoApontar={(indice) => setMenu({ ...menu, indice })}
                    />
                  ) : null
                }
                menuAberto={menu?.id === bloco.id}
                idMenu={idMenu}
                indiceAtivo={menu?.id === bloco.id ? menu.indice : -1}
              />
            );
          })}
        </AnimatePresence>
      </Reorder.Group>
      <button
        type="button"
        className="ct-editor__fim"
        onClick={() => {
          const ultimo = blocos[blocos.length - 1];
          if (ultimo && ultimo.tipo === "texto" && ultimo.texto === "") {
            campos.current.get(ultimo.id)?.focus();
            return;
          }
          const novo: Bloco = { id: novoId("b"), tipo: "texto", texto: "" };
          focar(novo.id);
          aoMudar([...blocos, novo]);
        }}
      >
        <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
        Adicionar bloco
      </button>
    </div>
  );
}

function ItemBloco({
  bloco,
  numero,
  registrar,
  aoDigitar,
  aoTeclar,
  aoMudar,
  aoMover,
  aoRemover,
  aoAdicionar,
  aoSair,
  menu,
  menuAberto,
  idMenu,
  indiceAtivo,
}: {
  bloco: Bloco;
  numero: number;
  registrar: (el: HTMLTextAreaElement | HTMLElement | null) => void;
  aoDigitar: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  aoTeclar: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  aoMudar: (patch: Partial<Bloco>) => void;
  aoMover: (delta: number) => void;
  aoRemover: () => void;
  aoAdicionar: () => void;
  aoSair: () => void;
  menu: ReactNode;
  menuAberto: boolean;
  idMenu: string;
  indiceAtivo: number;
}) {
  const controles = useDragControls();
  const [arrastando, setArrastando] = useState(false);
  const texto = useRef<HTMLTextAreaElement | null>(null);

  useLayoutEffect(() => {
    ajustarAltura(texto.current);
  }, [bloco.texto, bloco.tipo]);

  const iniciarArraste = (e: ReactPointerEvent) => {
    e.preventDefault();
    controles.start(e);
  };

  const campoTexto = COM_TEXTO(bloco.tipo) || bloco.tipo === "imagem";

  return (
    <Reorder.Item
      value={bloco}
      as="div"
      dragListener={false}
      dragControls={controles}
      className="ct-bloco"
      data-tipo={bloco.tipo}
      data-arrastando={arrastando || undefined}
      data-feito={bloco.feito || undefined}
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.22, ease: CURVA } }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      transition={MOLA_RAPIDA}
      whileDrag={{ scale: 1.01 }}
      onDragStart={() => setArrastando(true)}
      onDragEnd={() => setArrastando(false)}
    >
      <div className="ct-bloco__alcas">
        <button type="button" className="ct-bloco__alca" aria-label="Adicionar bloco abaixo" title="Adicionar bloco abaixo" onClick={aoAdicionar}>
          <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="ct-bloco__alca ct-bloco__alca--arrastar"
          aria-label="Arrastar bloco. Use as setas para cima e para baixo para mover; Delete para excluir."
          title="Arrastar para mover"
          onPointerDown={iniciarArraste}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              aoMover(e.key === "ArrowUp" ? -1 : 1);
            } else if (e.key === "Delete" || e.key === "Backspace") {
              e.preventDefault();
              aoRemover();
            }
          }}
        >
          <GripVertical size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      <div className="ct-bloco__corpo">
        {bloco.tipo === "lista" && <span className="ct-bloco__marcador" aria-hidden="true" />}
        {bloco.tipo === "numerada" && (
          <span className="ct-bloco__numero tabular" aria-hidden="true">
            {numero}.
          </span>
        )}
        {bloco.tipo === "tarefa" && (
          <Caixa marcada={!!bloco.feito} aoMudar={(v) => aoMudar({ feito: v })} rotulo={bloco.texto || "Tarefa"} />
        )}

        {bloco.tipo === "divisor" && (
          <div
            ref={registrar}
            className="ct-bloco__divisor"
            role="separator"
            tabIndex={0}
            aria-label="Divisor. Delete para excluir."
            onKeyDown={(e) => {
              if (e.key === "Delete" || e.key === "Backspace") {
                e.preventDefault();
                aoRemover();
              }
            }}
          />
        )}

        {bloco.tipo === "imagem" && <BlocoImagem bloco={bloco} aoMudar={aoMudar} aoRemover={aoRemover} registrar={registrar} />}

        {campoTexto && bloco.tipo !== "imagem" && (
          <textarea
            ref={(el) => {
              texto.current = el;
              registrar(el);
              ajustarAltura(el);
            }}
            rows={1}
            className="ct-bloco__texto"
            value={bloco.texto}
            placeholder={PLACEHOLDER[bloco.tipo] ?? "Escreva, ou digite / para escolher um bloco"}
            aria-label={ITENS.find((i) => i.tipo === bloco.tipo)?.nome ?? "Texto"}
            aria-autocomplete="list"
            aria-controls={menuAberto ? idMenu : undefined}
            aria-activedescendant={menuAberto && indiceAtivo >= 0 ? `${idMenu}-${indiceAtivo}` : undefined}
            onChange={aoDigitar}
            onKeyDown={aoTeclar}
            onBlur={() => setTimeout(aoSair, 120)}
          />
        )}
      </div>

      <AnimatePresence>{menu}</AnimatePresence>
    </Reorder.Item>
  );
}

function BlocoImagem({
  bloco,
  aoMudar,
  aoRemover,
  registrar,
}: {
  bloco: Bloco;
  aoMudar: (patch: Partial<Bloco>) => void;
  aoRemover: () => void;
  registrar: (el: HTMLElement | null) => void;
}) {
  const [rascunho, setRascunho] = useState("");
  const [erro, setErro] = useState(false);
  const idCampo = useId();

  if (!bloco.url) {
    const confirmar = () => {
      const url = rascunho.trim();
      if (!/^https?:\/\//i.test(url)) {
        setErro(true);
        return;
      }
      setErro(false);
      aoMudar({ url });
    };
    return (
      <div className="ct-imagem-vazia">
        <label htmlFor={idCampo}>Link da imagem</label>
        <div className="ct-imagem-vazia__linha">
          <input
            id={idCampo}
            ref={registrar}
            type="url"
            className="ct-entrada"
            placeholder="https://…/foto.jpg"
            value={rascunho}
            aria-invalid={erro || undefined}
            aria-describedby={erro ? `${idCampo}-erro` : undefined}
            onChange={(e) => setRascunho(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                confirmar();
              }
            }}
          />
          <button type="button" className="botao botao--secundario botao--p" onClick={confirmar}>
            Inserir
          </button>
          <button type="button" className="botao-icone botao-icone--p" aria-label="Remover bloco de imagem" onClick={aoRemover}>
            <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
        {erro && (
          <p id={`${idCampo}-erro`} className="ct-erro">
            Use um link que comece com https://
          </p>
        )}
      </div>
    );
  }

  return (
    <figure className="ct-imagem">
      {/* Imagem externa colada pela equipe: next/image exigiria liberar cada domínio. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={bloco.url} alt={bloco.texto || "Imagem de referência"} loading="lazy" />
      <figcaption>
        <input
          ref={registrar}
          className="ct-imagem__legenda"
          value={bloco.texto}
          placeholder="Legenda (também vira o texto alternativo)"
          aria-label="Legenda da imagem"
          onChange={(e) => aoMudar({ texto: e.target.value })}
        />
        <button type="button" className="botao-icone botao-icone--p" aria-label="Remover imagem" onClick={aoRemover}>
          <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </figcaption>
    </figure>
  );
}

function MenuBarra({
  id,
  itens,
  indice,
  aoEscolher,
  aoApontar,
}: {
  id: string;
  itens: ItemMenu[];
  indice: number;
  aoEscolher: (it: ItemMenu) => void;
  aoApontar: (i: number) => void;
}) {
  return (
    <motion.div
      key="menu-barra"
      className="ct-barra-menu"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1, transition: { duration: 0.18, ease: CURVA } }}
      exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.1 } }}
      style={{ transformOrigin: "left top" }}
    >
      <p className="ct-barra-menu__titulo">Blocos</p>
      {itens.length === 0 ? (
        <p className="ct-barra-menu__vazio">Nenhum bloco com esse nome.</p>
      ) : (
        <ul id={id} role="listbox" aria-label="Tipos de bloco">
          {itens.map((it, i) => {
            const Icone = it.icone;
            return (
              <li
                key={it.tipo}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === indice}
                className="ct-barra-menu__item"
                onPointerDown={(e) => e.preventDefault()}
                onPointerEnter={() => aoApontar(i)}
                onClick={() => aoEscolher(it)}
              >
                <span className="ct-barra-menu__icone" aria-hidden="true">
                  <Icone size={18} strokeWidth={1.75} />
                </span>
                <span>
                  <span className="ct-barra-menu__nome">{it.nome}</span>
                  <span className="ct-barra-menu__dica">{it.dica}</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </motion.div>
  );
}
