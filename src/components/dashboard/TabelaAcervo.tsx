"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Pencil, Search } from "lucide-react";
import { livros as livrosExemplo, type Estado, type Livro } from "@/data/dashboard";
import { pedidoDoLivro } from "@/lib/acervo/adaptador";
import { Abas, idAba } from "./Abas";
import { CapaMini } from "./CapaMini";
import { ChipSituacao, SeloEstado } from "./Selos";
import { diaMes, diasAtras, emNumero, emReais } from "./formato";
import { linhaTabela } from "./movimento";
import { Roleta } from "./Numeros";
import { Periodo, dentroDoPeriodo, type PeriodoId } from "./Periodo";
import "./edicao.css";

type Aba = "todos" | "disponiveis" | "reservados" | "vendidos" | "semfoto";

const CATEGORIAS_BASE = ["Romance", "Clássicos brasileiros", "Infantil", "Juvenil", "Poesia", "Fantasia"];
const ESTADOS: Estado[] = ["Novo", "Ótimo", "Bom", "Regular"];
const POR_PAGINA = 10;

const filtrosAba: Record<Aba, (l: Livro) => boolean> = {
  todos: () => true,
  disponiveis: (l) => l.situacao === "Disponível",
  reservados: (l) => l.situacao === "Reservado",
  vendidos: (l) => l.situacao === "Vendido",
  semfoto: (l) => !l.foto,
};

const normalizar = (s: string) =>
  s
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

export function TabelaAcervo({
  livros = livrosExemplo,
  aoEditar,
  carregando = false,
  aoMudarFiltrados,
}: {
  livros?: Livro[];
  aoEditar?: (id: string) => void;
  carregando?: boolean;
  /** Recebe os códigos dos livros que passam nos filtros e na aba atuais. */
  aoMudarFiltrados?: (ids: string[]) => void;
}) {
  const [aba, setAba] = useState<Aba>("todos");
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [estado, setEstado] = useState("");
  const [periodo, setPeriodo] = useState<PeriodoId>("tudo");
  const [pagina, setPagina] = useState(1);

  const categorias = useMemo(
    () => Array.from(new Set([...CATEGORIAS_BASE, ...livros.map((l) => l.categoria).filter(Boolean)])),
    [livros],
  );

  const ordenados = useMemo(
    () =>
      [...livros].sort((a, b) => {
        if (a.entrada !== b.entrada) return a.entrada < b.entrada ? 1 : -1;
        return a.id.localeCompare(b.id, "pt-BR");
      }),
    [livros],
  );

  const base = ordenados.filter((l) => {
    const termo = normalizar(busca.trim());
    if (termo && !normalizar(`${l.id} ${l.titulo} ${l.autor} ${l.editora}`).includes(termo)) return false;
    if (categoria && l.categoria !== categoria) return false;
    if (estado && l.estado !== estado) return false;
    return dentroDoPeriodo(l.entrada, periodo);
  });
  const lista = base.filter(filtrosAba[aba]);
  const chaveFiltrados = lista.map((l) => l.id).join("|");
  useEffect(() => {
    aoMudarFiltrados?.(chaveFiltrados ? chaveFiltrados.split("|") : []);
  }, [chaveFiltrados, aoMudarFiltrados]);
  const totalPaginas = Math.max(1, Math.ceil(lista.length / POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const visiveis = lista.slice((paginaAtual - 1) * POR_PAGINA, paginaAtual * POR_PAGINA);
  const conta = (a: Aba) => base.filter(filtrosAba[a]).length;
  const temFiltro = busca || categoria || estado || periodo !== "tudo" || aba !== "todos";

  const limpar = () => {
    setBusca("");
    setCategoria("");
    setEstado("");
    setPeriodo("tudo");
    setAba("todos");
    setPagina(1);
  };

  return (
    <section className="cartao cartao--tabela entra" style={{ "--i": 1 } as CSSProperties} aria-label="Livros do acervo">
      <div className="filtros">
        <div className="campo campo--busca">
          <label htmlFor="busca-acervo">Buscar</label>
          <span className="campo__caixa">
            <Search size={18} strokeWidth={1.75} aria-hidden="true" />
            <input
              id="busca-acervo"
              type="search"
              placeholder="Código (L001), título, autor ou editora"
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value);
                setPagina(1);
              }}
            />
          </span>
        </div>
        <div className="campo">
          <label htmlFor="filtro-categoria">Categoria</label>
          <select
            id="filtro-categoria"
            value={categoria}
            onChange={(e) => {
              setCategoria(e.target.value);
              setPagina(1);
            }}
          >
            <option value="">Todas</option>
            {categorias.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="filtro-estado">Estado</label>
          <select
            id="filtro-estado"
            value={estado}
            onChange={(e) => {
              setEstado(e.target.value);
              setPagina(1);
            }}
          >
            <option value="">Todos</option>
            {ESTADOS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <Periodo
          rotulo="Entrada"
          valor={periodo}
          aoTrocar={(p) => {
            setPeriodo(p);
            setPagina(1);
          }}
        />
      </div>

      <div className="tabela-topo">
        <Abas
          grupo="acervo"
          idBase="aba-acervo"
          rotulo="Situação"
          controla="painel-acervo"
          ativa={aba}
          aoTrocar={(nova) => {
            setAba(nova);
            setPagina(1);
          }}
          abas={[
            { id: "todos", rotulo: "Todos", contador: conta("todos") },
            { id: "disponiveis", rotulo: "Disponíveis", contador: conta("disponiveis") },
            { id: "reservados", rotulo: "Reservados", contador: conta("reservados") },
            { id: "vendidos", rotulo: "Vendidos", contador: conta("vendidos") },
            { id: "semfoto", rotulo: "Sem foto", contador: conta("semfoto") },
          ]}
        />
        {temFiltro && (
          <button type="button" className="botao botao--discreto botao--p" onClick={limpar}>
            Limpar filtros
          </button>
        )}
      </div>

      <div id="painel-acervo" role="tabpanel" aria-labelledby={idAba("aba-acervo", aba)} className="tabela-rolagem">
        {carregando && livros.length === 0 ? (
          <div className="vazio-curto">Carregando exemplares do acervo…</div>
        ) : lista.length === 0 ? (
          <div className="vazio-curto vazio-curto--coluna">
            <p>Não encontrei esse título no acervo.</p>
            <button type="button" className="botao botao--secundario botao--p" onClick={limpar}>
              Limpar filtros
            </button>
          </div>
        ) : (
          <table className="tabela tabela--capas">
            <caption className="sr-only">Livros do acervo, do mais recente para o mais antigo</caption>
            <thead>
              <tr>
                <th scope="col" className="col-capa">
                  <span className="sr-only">Capa</span>
                </th>
                <th scope="col">Título</th>
                <th scope="col" className="col-opcional">
                  Autor
                </th>
                <th scope="col" className="col-larga">
                  Categoria
                </th>
                <th scope="col" className="col-opcional">
                  Estado
                </th>
                <th scope="col" className="num">
                  Preço
                </th>
                <th scope="col">Situação</th>
                <th scope="col" className="col-opcional num">
                  Entrada
                </th>
                <th scope="col" className="acoes">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {visiveis.map((l, i) => {
                  const dias = diasAtras(l.entrada);
                  const pedido = pedidoDoLivro(l.reservadoPara);
                  return (
                    <motion.tr
                      key={l.id}
                      {...linhaTabela(i)}
                    >
                      <td className="col-capa">
                        <CapaMini livro={l} />
                      </td>
                      <td>
                        <span className="celula-dupla">
                          <span className="celula-titulo">
                            <span className="texto-3 tabular">{l.id}</span> · {l.titulo}
                          </span>
                          <span className="texto-2 so-estreito">{l.autor}</span>
                        </span>
                      </td>
                      <td className="col-opcional texto-2">{l.autor}</td>
                      <td className="col-larga texto-2">{l.categoria}</td>
                      <td className="col-opcional">
                        <SeloEstado estado={l.estado} />
                      </td>
                      <td className="num">
                        {l.preco > 0 ? emReais(l.preco) : <span className="texto-3">A combinar</span>}
                      </td>
                      <td>
                        <ChipSituacao situacao={l.situacao} />
                        {pedido && (
                          <Link
                            href={`/dashboard/pedidos?pedido=${pedido}`}
                            className="ev-link ev-link--tabela"
                            title={`${l.situacao} pelo pedido ${pedido}`}
                          >
                            <span className="sr-only">Abrir o pedido </span>
                            {pedido}
                          </Link>
                        )}
                      </td>
                      <td className="col-opcional num">
                        <span className="celula-dupla celula-dupla--dir">
                          <span>{diaMes(l.entrada)}</span>
                          {dias > 90 && l.situacao === "Disponível" ? (
                            <span className="texto-aviso">{dias} dias parado</span>
                          ) : null}
                        </span>
                      </td>
                      <td className="acoes">
                        <button
                          type="button"
                          className="botao-icone botao-icone--p"
                          aria-label={`Editar ${l.titulo}`}
                          title="Editar"
                          onClick={() => aoEditar?.(l.id)}
                        >
                          <Pencil size={16} strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        )}
      </div>

      <footer className="paginacao">
        <p className="texto-2">
          Mostrando <Roleta valor={visiveis.length} /> de {emNumero(lista.length)} exemplares
        </p>
        <nav className="paginacao__botoes" aria-label="Paginação">
          <button
            type="button"
            className="botao botao--discreto botao--p"
            disabled={paginaAtual <= 1}
            onClick={() => setPagina((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            Anterior
          </button>
          <span className="paginacao__pagina tabular" aria-current="page">
            {paginaAtual}
          </span>
          <span className="texto-3 sem-quebra tabular">de {totalPaginas}</span>
          <button
            type="button"
            className="botao botao--discreto botao--p"
            disabled={paginaAtual >= totalPaginas}
            onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))}
          >
            Próxima
            <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </nav>
      </footer>
    </section>
  );
}
