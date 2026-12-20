"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { LayoutGroup, MotionConfig, motion } from "motion/react";
import {
  Bell,
  BookSearch,
  CalendarDays,
  ChartColumn,
  ExternalLink,
  LayoutDashboard,
  LibraryBig,
  LogOut,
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
import { ContadorProcuramSe } from "./procuram-se/ContadorProcuramSe";
import { MOLA, sessao } from "./movimento";
import { pedidos, perguntas } from "@/data/dashboard";
import { obterClienteNavegador } from "@/lib/supabase/cliente";

const paraEnviar = pedidos.filter((p) => p.situacao === "Pago").length;

const itens = [
  { href: "/dashboard", rotulo: "Visão geral", Icone: LayoutDashboard },
  { href: "/dashboard/acervo", rotulo: "Acervo", Icone: LibraryBig },
  { href: "/dashboard/procuram-se", rotulo: "Procuram-se", Icone: BookSearch },
  { href: "/dashboard/pedidos", rotulo: "Pedidos", Icone: ShoppingBag, contador: paraEnviar },
  { href: "/dashboard/atendimento", rotulo: "Atendimento", Icone: MessagesSquare },
  { href: "/dashboard/conteudo", rotulo: "Conteúdo", Icone: CalendarDays },
  { href: "/dashboard/clientes", rotulo: "Clientes", Icone: Users },
  { href: "/dashboard/relatorios", rotulo: "Relatórios", Icone: ChartColumn },
  { href: "/dashboard/configuracoes", rotulo: "Configurações", Icone: Settings },
] as const;

type Menu = "auto" | "aberto" | "recolhido";

type ContaPainel = {
  nome: string;
  detalhe: string;
  inicial: string;
};

const CONTA_PADRAO: ContaPainel = {
  nome: "Loja sebolinhas",
  detalhe: "Equipe do acervo",
  inicial: "S",
};

export function Painel({ children }: { children: ReactNode }) {
  const caminho = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState<Menu>("auto");
  const [gaveta, setGaveta] = useState(false);
  const [ehCelular, setEhCelular] = useState(false);
  const [entrada, setEntrada] = useState(true);
  const [conta, setConta] = useState<ContaPainel>(CONTA_PADRAO);
  const [menuContaAberto, setMenuContaAberto] = useState(false);
  const [saindoConta, setSaindoConta] = useState(false);
  const menuRef = useRef<HTMLElement>(null);
  const colunaRef = useRef<HTMLDivElement>(null);
  const botaoMenuRef = useRef<HTMLButtonElement>(null);
  const fecharMenuRef = useRef<HTMLButtonElement>(null);
  const contaCaixaRef = useRef<HTMLDivElement>(null);
  const botaoContaRef = useRef<HTMLButtonElement>(null);
  const idMenuConta = useId();

  // Para onde o menu mandou: enquanto a tela nova não chega, a atual sai (120 ms).
  const caminhoInicial = useRef(caminho);
  const [destino, setDestino] = useState<string | null>(null);
  const [caminhoVisto, setCaminhoVisto] = useState(caminho);
  if (caminhoVisto !== caminho) {
    // Chegou (ou voltou pelo navegador): a tela nova assume no mesmo render, sem piscar.
    setCaminhoVisto(caminho);
    setDestino(null);
    if (entrada) setEntrada(false);
  }
  const saindo = destino !== null && destino !== caminho;

  useEffect(() => {
    if (caminho !== caminhoInicial.current) {
      sessao.entrou = true;
    }
  }, [caminho]);

  const fecharGaveta = (restaurarFoco = false) => {
    setGaveta(false);
    if (restaurarFoco) {
      requestAnimationFrame(() => botaoMenuRef.current?.focus());
    }
  };

  const irPara = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    setGaveta(false);
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (href !== caminho) setDestino(href);
  };

  // O primeiro carregamento tem um pouco mais de fôlego; depois de 1,6 s ou na próxima rota segue a entrada padrão.
  useEffect(() => {
    const t = window.setTimeout(() => {
      sessao.entrou = true;
      setEntrada(false);
    }, 1600);
    return () => window.clearTimeout(t);
  }, []);

  // Fecha a gaveta do celular automaticamente ao redimensionar cruzando 768 px.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const aoMudar = () => {
      setEhCelular(!mq.matches);
      if (mq.matches) setGaveta(false);
    };
    aoMudar();
    mq.addEventListener("change", aoMudar);
    return () => mq.removeEventListener("change", aoMudar);
  }, []);

  // Carrega usuário autenticado e perfil real sem bloquear o layout estático (cacheComponents).
  useEffect(() => {
    const supabase = obterClienteNavegador();
    if (!supabase) return;
    let ativo = true;

    const carregarConta = async () => {
      const { data: userData } = await supabase.auth.getUser();
      const user = userData?.user;
      if (!ativo || !user) {
        if (ativo) setConta(CONTA_PADRAO);
        return;
      }

      const { data: perfil } = await supabase
        .from("perfis")
        .select("nome, email")
        .eq("id", user.id)
        .maybeSingle();

      if (!ativo) return;
      const email = perfil?.email || user.email || "";
      const nomeBruto =
        perfil?.nome ||
        (typeof user.user_metadata?.nome === "string" ? user.user_metadata.nome : "") ||
        email.split("@")[0] ||
        "Equipe";
      const nome = nomeBruto.trim() || "Equipe";
      setConta({
        nome,
        detalhe: email || "Equipe do acervo",
        inicial: nome.charAt(0).toLocaleUpperCase("pt-BR") || "S",
      });
    };

    carregarConta();
    const { data: assinatura } = supabase.auth.onAuthStateChange((evento: string) => {
      if (evento === "SIGNED_OUT") {
        setConta(CONTA_PADRAO);
      } else {
        carregarConta();
      }
    });

    return () => {
      ativo = false;
      assinatura.subscription.unsubscribe();
    };
  }, []);

  // Fecha o menu da conta ao clicar fora ou apertar Esc.
  useEffect(() => {
    if (!menuContaAberto) return;

    const aoClicarFora = (e: globalThis.MouseEvent) => {
      if (!contaCaixaRef.current?.contains(e.target as Node)) {
        setMenuContaAberto(false);
      }
    };
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuContaAberto(false);
        requestAnimationFrame(() => botaoContaRef.current?.focus());
      }
    };

    window.addEventListener("mousedown", aoClicarFora);
    window.addEventListener("keydown", aoTeclar);
    return () => {
      window.removeEventListener("mousedown", aoClicarFora);
      window.removeEventListener("keydown", aoTeclar);
    };
  }, [menuContaAberto]);

  const sairDaConta = async () => {
    const supabase = obterClienteNavegador();
    setSaindoConta(true);
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
    } finally {
      setMenuContaAberto(false);
      setSaindoConta(false);
      router.replace("/entrar");
      router.refresh();
    }
  };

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

  // Gaveta do celular: isola o fundo (inert), move e prende o foco, e fecha com Esc.
  useEffect(() => {
    const coluna = colunaRef.current;
    if (coluna) coluna.inert = gaveta;
    if (!gaveta) return;

    const frame = requestAnimationFrame(() => {
      fecharMenuRef.current?.focus();
    });

    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        fecharGaveta(true);
        return;
      }
      if (e.key !== "Tab" || !menuRef.current) return;
      const focaveis = Array.from(
        menuRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])',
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
      if (coluna) coluna.inert = false;
      window.removeEventListener("keydown", aoTeclar);
    };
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
        <a className="pular" href="#conteudo" inert={gaveta || undefined}>
          Pular para o conteúdo
        </a>

        <aside
          ref={menuRef}
          className="menu"
          aria-label="Menu do painel"
          role={ehCelular && gaveta ? "dialog" : undefined}
          aria-modal={ehCelular && gaveta ? true : undefined}
          inert={ehCelular && !gaveta ? true : undefined}
        >
          <div className="menu__topo">
            <Link href="/dashboard" className="menu__logo" onClick={(e) => irPara(e, "/dashboard")}>
              <LogoProvisorio />
            </Link>
            <button
              ref={fecharMenuRef}
              type="button"
              className="botao-icone menu__fechar"
              onClick={() => fecharGaveta(true)}
              aria-label="Fechar menu"
            >
              <X size={20} strokeWidth={1.75} aria-hidden="true" />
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
                        {href === "/dashboard/procuram-se" && <ContadorProcuramSe />}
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

        <div className="veu" aria-hidden="true" onClick={() => fecharGaveta(true)} />

        <div ref={colunaRef} className="coluna">
          <header className="barra">
            <button
              ref={botaoMenuRef}
              type="button"
              className="botao-icone"
              onClick={alternarMenu}
              aria-expanded={gaveta}
              aria-label="Abrir ou recolher o menu"
              title="Abrir ou recolher o menu"
            >
              <span className="so-celular">
                <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="so-tablet-desktop icone-recolher">
                <PanelLeftClose size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="so-tablet-desktop icone-abrir">
                <PanelLeftOpen size={20} strokeWidth={1.75} aria-hidden="true" />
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
                placeholder="Buscar livro ou pedido"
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
                <Bell size={20} strokeWidth={1.75} aria-hidden="true" />
                <span className="barra__ponto" aria-hidden="true">
                  {perguntas.length + paraEnviar}
                </span>
              </button>
              <div ref={contaCaixaRef} className="barra__conta-caixa">
                <button
                  ref={botaoContaRef}
                  type="button"
                  className="barra__conta"
                  title="Sua conta"
                  aria-haspopup="menu"
                  aria-expanded={menuContaAberto}
                  aria-controls={menuContaAberto ? idMenuConta : undefined}
                  onClick={() => setMenuContaAberto((v) => !v)}
                >
                  <span className="barra__avatar" aria-hidden="true">
                    {conta.inicial}
                  </span>
                  <span className="barra__conta-texto">
                    <span>{conta.nome}</span>
                    <span>{conta.detalhe}</span>
                  </span>
                </button>

                {menuContaAberto && (
                  <div id={idMenuConta} role="menu" aria-label="Menu da conta" className="barra__menu-conta">
                    <div className="barra__menu-resumo">
                      <strong>{conta.nome}</strong>
                      <span>{conta.detalhe}</span>
                    </div>
                    <a
                      href="/"
                      target="_blank"
                      rel="noopener noreferrer"
                      role="menuitem"
                      className="barra__menu-item"
                      onClick={() => setMenuContaAberto(false)}
                    >
                      <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
                      Ver a loja
                    </a>
                    <button
                      type="button"
                      role="menuitem"
                      className="barra__menu-item barra__menu-item--sair"
                      onClick={sairDaConta}
                      disabled={saindoConta}
                    >
                      <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
                      {saindoConta ? "Saindo..." : "Sair"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          <main id="conteudo" className="conteudo" data-saindo={saindo ? "sim" : undefined}>
            {children}
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
