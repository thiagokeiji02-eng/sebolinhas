"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Pencil, Search } from "lucide-react";
import { livros, type Categoria, type Estado } from "@/data/dashboard";
import { Abas } from "./Abas";
import { CapaMini } from "./CapaMini";
import { ChipSituacao, SeloEstado } from "./Selos";
import { diaMes, diasAtras, emNumero, emReais } from "./formato";
import { CURVA } from "./movimento";
import { Periodo, dentroDoPeriodo, type PeriodoId } from "./Periodo";

type Aba = "todos" | "disponiveis" | "reservados" | "vendidos" | "semfoto";

const CATEGORIAS: Categoria[] = ["Romance", "Clássicos brasileiros", "Infantil", "Juvenil", "Poesia", "Fantasia"];
const ESTADOS: Estado[] = ["Novo", "Ótimo", "Bom", "Regular"];
const TOTAL_ACERVO = 1236 + 214 + 3; // fictício: disponíveis + parados + reservados

const filtrosAba: Record<Aba, (l: (typeof livros)[number]) => boolean> = {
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

export function TabelaAcervo() {
  const [aba, setAba] = useState<Aba>("todos");
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [estado, setEstado] = useState("");
  const [periodo, setPeriodo] = useState<PeriodoId>("tudo");

  const ordenados = useMemo(() => [...livros].sort((a, b) => (a.entrada < b.entrada ? 1 : -1)), []);

  const base = ordenados.filter((l) => {
    const termo = normalizar(busca.trim());
    if (termo && !normalizar(`${l.titulo} ${l.autor}`).includes(termo)) return false;
    if (categoria && l.categoria !== categoria) return false;
    if (estado && l.estado !== estado) return false;
    return dentroDoPeriodo(l.entrada, periodo);
  });
  const lista = base.filter(filtrosAba[aba]);
  const conta = (a: Aba) => base.filter(filtrosAba[a]).length;
  const temFiltro = busca || categoria || estado || periodo !== "tudo" || aba !== "todos";

  const limpar = () => {
    setBusca("");
    setCategoria("");
    setEstado("");
    setPeriodo("tudo");
    setAba("todos");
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
              placeholder="Título, autor ou ISBN"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </span>
        </div>
        <div className="campo">
          <label htmlFor="filtro-categoria">Categoria</label>
          <select id="filtro-categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="">Todas</option>
            {CATEGORIAS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="filtro-estado">Estado</label>
          <select id="filtro-estado" value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Todos</option>
            {ESTADOS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <Periodo rotulo="Entrada" valor={periodo} aoTrocar={setPeriodo} />
      </div>

      <div className="tabela-topo">
        <Abas
          grupo="acervo"
          rotulo="Situação"
          controla="painel-acervo"
          ativa={aba}
          aoTrocar={setAba}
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

      <div id="painel-acervo" role="tabpanel" className="tabela-rolagem">
        {lista.length === 0 ? (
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
                {lista.map((l) => {
                  const dias = diasAtras(l.entrada);
                  return (
                    <motion.tr
                      key={l.id}
                      layout="position"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.12 } }}
                      transition={{ duration: 0.2, ease: CURVA }}
                    >
                      <td className="col-capa">
                        <CapaMini livro={l} />
                      </td>
                      <td>
                        <span className="celula-dupla">
                          <span className="celula-titulo">{l.titulo}</span>
                          <span className="texto-2 so-estreito">{l.autor}</span>
                        </span>
                      </td>
                      <td className="col-opcional texto-2">{l.autor}</td>
                      <td className="col-larga texto-2">{l.categoria}</td>
                      <td className="col-opcional">
                        <SeloEstado estado={l.estado} />
                      </td>
                      <td className="num">{emReais(l.preco)}</td>
                      <td>
                        <ChipSituacao situacao={l.situacao} />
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
                        >
                          <Pencil size={16} strokeWidth={1.75} />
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
          Mostrando {lista.length} de {emNumero(TOTAL_ACERVO)} exemplares
        </p>
        <div className="paginacao__botoes">
          <button type="button" className="botao botao--discreto botao--p" disabled>
            <ChevronLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            Anterior
          </button>
          <span className="paginacao__pagina" aria-current="page">
            1
          </span>
          <span className="texto-3">de 43</span>
          <button type="button" className="botao botao--discreto botao--p">
            Próxima
            <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </footer>
    </section>
  );
}
