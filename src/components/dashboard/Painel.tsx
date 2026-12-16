"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { LayoutGroup, MotionConfig, motion } from "motion/react";
import {
  Bell,
  CalendarDays,
  ChartColumn,
  ExternalLink,
  LayoutDashboard,
  LibraryBig,
  Menu,
  MessagesSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { LogoProvisorio } from "./LogoProvisorio";
import { ContadorAtendimento } from "./atendimento/ContadorAtendimento";
import { MOLA, sessao } from "./movimento";
import { pedidos, perguntas } from "@/data/dashboard";

const paraEnviar = pedidos.filter((p) => p.situacao === "Pago").length;

const itens = [
  { href: "/dashboard", rotulo: "Visão geral", Icone: LayoutDashboard },
  { href: "/dashboard/acervo", rotulo: "Acervo", Icone: LibraryBig },
  { href: "/dashboard/pedidos", rotulo: "Pedidos", Icone: ShoppingBag, contador: paraEnviar },
  { href: "/dashboard/atendimento", rotulo: "Atendimento", Icone: MessagesSquare },
  { href: "/dashboard/conteudo", rotulo: "Conteúdo", Icone: CalendarDays },
  { href: "/dashboard/clientes", rotulo: "Clientes", Icone: Users },
  { href: "/dashboard/relatorios", rotulo: "Relatórios", Icone: ChartColumn },
  { href: "/dashboard/configuracoes", rotulo: "Configurações", Icone: Settings },
] as const;

type Menu = "auto" | "aberto" | "recolhido";

export function Painel({ children }: { children: ReactNode }) {
  const caminho = usePathname();
  const [menu, setMenu] = useState<Menu>("auto");
  const [gaveta, setGaveta] = useState(false);
  const [entrada, setEntrada] = useState(true);
  // Para onde o menu mandou: enquanto a tela nova não chega, a atual sai (120 ms).
  const [destino, setDestino] = useState<string | null>(null);
  const [caminhoVisto, setCaminhoVisto] = useState(caminho);
  if (caminhoVisto !== caminho) {
    // Chegou (ou voltou pelo navegador): a tela nova assume no mesmo render, sem piscar.
    setCaminhoVisto(caminho);
    setDestino(null);
  }
  const saindo = destino !== null && destino !== caminho;

  const irPara = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    setGaveta(false);
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (href !== caminho) setDestino(href);
  };

  // A cascata de entrada (CSS) só vale para a primeira carga da sessão.
  useEffect(() => {
    const t = window.setTimeout(() => {
      sessao.entrou = true;
      setEntrada(false);
    }, 1600);
    return () => window.clearTimeout(t);
  }, []);

  // "/" leva para a busca geral, como nos sites de busca.
  useEffect(() => {
    const atalho = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      if (e.key !== "/" || alvo.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      document.getElementById("busca-geral")?.focus();
    };
    window.addEventListener("keydown", atalho);
    return () => window.removeEventListener("keydown", atalho);
  }, []);

  // Fecha a gaveta do celular com Esc.
  useEffect(() => {
    if (!gaveta) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && setGaveta(false);
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [gaveta]);

  const alternarMenu = () => {
    // No celular o botão abre a gaveta; no tablet e no desktop recolhe ou abre o menu.
    if (window.matchMedia("(max-width: 767px)").matches) {
      setGaveta((g) => !g);
      return;
    }
    const recolhidoAgora =
      menu === "recolhido" ||
      (menu === "auto" && window.matchMedia("(max-width: 1023px)").matches);
    setMenu(recolhidoAgora ? "aberto" : "recolhido");
  };

  const ativo = (href: string) =>
    href === "/dashboard" ? caminho === href : caminho.startsWith(href);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="painel"
        data-menu={menu}
        data-gaveta={gaveta ? "aberta" : "fechada"}
        data-entrada={entrada ? "sim" : "nao"}
      >
        <a className="pular" href="#conteudo">
          Pular para o conteúdo
        </a>

        <aside className="menu" aria-label="Menu do painel">
          <div className="menu__topo">
            <Link href="/dashboard" className="menu__logo" onClick={(e) => irPara(e, "/dashboard")}>
              <LogoProvisorio />
            </Link>
            <button
              type="button"
              className="botao-icone menu__fechar"
              onClick={() => setGaveta(false)}
              aria-label="Fechar menu"
            >
              <X size={20} strokeWidth={1.75} />
            </button>
          </div>

          <nav className="menu__nav">
            <LayoutGroup id="menu">
              <ul>
                {itens.map(({ href, rotulo, Icone, ...resto }) => {
                  const eAtivo = ativo(href);
                  const contador = "contador" in resto ? resto.contador : undefined;
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        className="menu__item"
                        aria-current={eAtivo ? "page" : undefined}
                        title={rotulo}
                        onClick={(e) => irPara(e, href)}
                      >
                        {eAtivo && (
                          <motion.span
                            layoutId="menu-ativo"
                            className="menu__ativo"
                            transition={MOLA}
                            aria-hidden="true"
                          />
                        )}
                        <Icone size={20} strokeWidth={1.75} aria-hidden="true" />
                        <span className="menu__rotulo">{rotulo}</span>
                        {contador ? (
                          <span className="menu__contador" aria-label={`${contador} para enviar`}>
                            {contador}
                          </span>
                        ) : null}
                        {href === "/dashboard/atendimento" && <ContadorAtendimento />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </LayoutGroup>
          </nav>

          <div className="menu__rodape">
            <Link href="/" className="menu__item menu__item--discreto" title="Ver a loja">
              <ExternalLink size={20} strokeWidth={1.75} aria-hidden="true" />
              <span className="menu__rotulo">Ver a loja</span>
            </Link>
          </div>
        </aside>

        <div className="veu" aria-hidden="true" onClick={() => setGaveta(false)} />

        <motion.div className="coluna" layout="position" transition={MOLA}>
          <header className="barra">
            <button
              type="button"
              className="botao-icone"
              onClick={alternarMenu}
              aria-label="Abrir ou recolher o menu"
              title="Abrir ou recolher o menu"
            >
              <span className="so-celular">
                <Menu size={20} strokeWidth={1.75} />
              </span>
              <span className="so-tablet-desktop icone-recolher">
                <PanelLeftClose size={20} strokeWidth={1.75} />
              </span>
              <span className="so-tablet-desktop icone-abrir">
                <PanelLeftOpen size={20} strokeWidth={1.75} />
              </span>
            </button>

            <form className="barra__busca" role="search" onSubmit={(e) => e.preventDefault()}>
              <label htmlFor="busca-geral" className="sr-only">
                Buscar no painel
              </label>
              <Search size={18} strokeWidth={1.75} aria-hidden="true" />
              <input
                id="busca-geral"
                type="search"
                placeholder="Buscar livro, pedido ou cliente"
                autoComplete="off"
              />
              <kbd aria-hidden="true">/</kbd>
            </form>

            <div className="barra__acoes">
              <button
                type="button"
                className="botao-icone barra__sino"
                aria-label={`Notificações: ${perguntas.length + paraEnviar} novas`}
                title="Notificações"
              >
                <Bell size={20} strokeWidth={1.75} />
                <span className="barra__ponto" aria-hidden="true">
                  {perguntas.length + paraEnviar}
                </span>
              </button>
              <button type="button" className="barra__conta" title="Sua conta">
                <span className="barra__avatar" aria-hidden="true">
                  S
                </span>
                <span className="barra__conta-texto">
                  <span>Loja sebolinhas</span>
                  <span>Conta da dona</span>
                </span>
              </button>
            </div>
          </header>

          <main id="conteudo" className="conteudo" data-saindo={saindo ? "sim" : undefined}>
            {children}
          </main>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
