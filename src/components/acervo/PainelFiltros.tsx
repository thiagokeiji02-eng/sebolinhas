"use client";

import { useId, useMemo, type ReactNode } from "react";
import { GENEROS, IDADES, TIPOS } from "@/data/categorias";
import { CONSERVACOES, type InfoSaga, type Livro } from "@/data/livros";
import {
  alternar,
  FAIXAS_PRECO,
  generosComLivro,
  trocarTipo,
  type Contagens,
  type Filtros,
} from "@/lib/filtrosAcervo";

type Props = {
  /** O acervo inteiro: gênero sem nenhum livro nem aparece. */
  livros: Livro[];
  filtros: Filtros;
  contagens: Contagens;
  /** Sagas e coleções com 2+ volumes disponíveis no acervo. */
  sagas?: InfoSaga[];
  /**
   * Recebe uma função (filtros atuais → novos), não um objeto pronto: assim cliques
   * rápidos em sequência partem sempre do estado mais novo, nunca de um render velho.
   */
  onMudar: (mudar: (filtros: Filtros) => Filtros) => void;
};

/**
 * Os grupos de filtro do acervo, iguais na coluna do computador e na folha do celular.
 * Caixas e botões de opção nativos (teclado e leitor de tela de graça), na cor da marca,
 * com a linha inteira clicável (44 px) e a contagem de livros de cada opção.
 */
export function PainelFiltros({ livros, filtros, contagens, sagas = [], onMudar }: Props) {
  // Nomes únicos: a coluna e a folha podem estar no documento ao mesmo tempo.
  const uid = useId();
  const comLivro = useMemo(() => new Set(generosComLivro(livros).map((g) => g.slug)), [livros]);
  // O gênero que veio marcado num link antigo continua à vista, para dar para desmarcar.
  const generos = GENEROS.filter((g) => comLivro.has(g.slug) || filtros.genero.includes(g.slug));
  const temHq = livros.some((l) => l.genero === "hq");
  const sagasDoTipo = filtros.tipo ? sagas.filter((s) => s.tipo === filtros.tipo) : sagas;
  // Só HQs na lista, mesmo sem escolher "HQs" (saga ou busca): gênero de livro não teria o que mostrar.
  const soHqs =
    filtros.tipo === "hq" ||
    (filtros.genero.length === 0 && (contagens.tipo.get("livros") ?? 0) === 0 && (contagens.tipo.get("hq") ?? 0) > 0);
  const totalDosTipos = TIPOS.reduce((soma, t) => soma + (contagens.tipo.get(t.slug) ?? 0), 0);
  return (
    <div className="flex flex-col gap-7">
      {temHq && comLivro.size > 0 && (
        <Grupo titulo="Livros ou HQs">
          <Opcao
            tipo="radio"
            nome={`${uid}-tipo`}
            rotulo="Todos"
            quantidade={totalDosTipos}
            marcado={filtros.tipo === null}
            onMudar={() => onMudar((f) => trocarTipo(f, null, sagas))}
          />
          {TIPOS.map((t) => (
            <Opcao
              key={t.slug}
              tipo="radio"
              nome={`${uid}-tipo`}
              rotulo={t.nome}
              quantidade={contagens.tipo.get(t.slug) ?? 0}
              marcado={filtros.tipo === t.slug}
              onMudar={() => onMudar((f) => trocarTipo(f, t.slug, sagas))}
            />
          ))}
        </Grupo>
      )}

      {!soHqs && generos.length > 0 && (
        <Grupo titulo="Gênero dos livros">
          {generos.map((g) => (
            <Opcao
              key={g.slug}
              tipo="checkbox"
              rotulo={g.nome}
              quantidade={contagens.genero.get(g.slug) ?? 0}
              marcado={filtros.genero.includes(g.slug)}
              onMudar={() => onMudar((f) => ({ ...f, genero: alternar(f.genero, g.slug) }))}
            />
          ))}
        </Grupo>
      )}

      {sagasDoTipo.length > 0 && (
        <Grupo titulo="Sagas e coleções">
          <Opcao
            tipo="radio"
            nome={`${uid}-saga`}
            rotulo={filtros.tipo === "hq" ? "Qualquer HQ" : "Qualquer livro"}
            marcado={filtros.saga === null}
            onMudar={() => onMudar((f) => ({ ...f, saga: null }))}
          />
          <Opcao
            tipo="radio"
            nome={`${uid}-saga`}
            rotulo="Só sagas e coleções"
            quantidade={contagens.saga.get("todas") ?? 0}
            marcado={filtros.saga === "todas"}
            onMudar={() => onMudar((f) => ({ ...f, saga: "todas" }))}
          />
          {sagasDoTipo.map((s) => (
            <Opcao
              key={s.slug}
              tipo="radio"
              nome={`${uid}-saga`}
              rotulo={s.nome}
              quantidade={contagens.saga.get(s.slug) ?? 0}
              marcado={filtros.saga === s.slug}
              onMudar={() => onMudar((f) => ({ ...f, saga: s.slug }))}
            />
          ))}
        </Grupo>
      )}

      <Grupo titulo="Idade do leitor">
        {IDADES.map((i) => (
          <Opcao
            key={i.slug}
            tipo="checkbox"
            rotulo={i.nome}
            detalhe={i.slug === "adulto" ? undefined : i.faixa}
            quantidade={contagens.idade.get(i.slug) ?? 0}
            marcado={filtros.idade.includes(i.slug)}
            onMudar={() => onMudar((f) => ({ ...f, idade: alternar(f.idade, i.slug) }))}
          />
        ))}
      </Grupo>

      <Grupo titulo="Estado">
        {CONSERVACOES.map((c) => (
          <Opcao
            key={c.slug}
            tipo="checkbox"
            rotulo={c.nome}
            quantidade={contagens.estado.get(c.slug) ?? 0}
            marcado={filtros.estado.includes(c.slug)}
            onMudar={() => onMudar((f) => ({ ...f, estado: alternar(f.estado, c.slug) }))}
          />
        ))}
      </Grupo>

      <Grupo titulo="Preço">
        <Opcao
          tipo="radio"
          nome={`${uid}-preco`}
          rotulo="Qualquer preço"
          marcado={filtros.preco === null}
          onMudar={() => onMudar((f) => ({ ...f, preco: null }))}
        />
        {FAIXAS_PRECO.map((f) => (
          <Opcao
            key={f.slug}
            tipo="radio"
            nome={`${uid}-preco`}
            rotulo={f.nome}
            quantidade={contagens.preco.get(f.slug) ?? 0}
            marcado={filtros.preco === f.slug}
            onMudar={() => onMudar((x) => ({ ...x, preco: f.slug }))}
          />
        ))}
      </Grupo>
    </div>
  );
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-1 text-[15px] font-semibold text-texto">{titulo}</legend>
      <div className="flex flex-col">{children}</div>
    </fieldset>
  );
}

function Opcao({
  tipo,
  nome,
  rotulo,
  detalhe,
  quantidade,
  marcado,
  onMudar,
}: {
  tipo: "checkbox" | "radio";
  nome?: string;
  rotulo: string;
  detalhe?: string;
  quantidade?: number;
  marcado: boolean;
  onMudar: () => void;
}) {
  const id = useId();
  // Sem livros com esta opção (e ela não está marcada): fica visível, mas desabilitada.
  const vazio = quantidade === 0 && !marcado;
  return (
    <label
      htmlFor={id}
      className={`-mx-2 flex min-h-11 items-center gap-3 rounded-p px-2 transition-colors duration-150 ease-marca ${
        vazio ? "cursor-not-allowed" : "cursor-pointer hover:bg-superficie-2"
      }`}
    >
      <input
        id={id}
        type={tipo}
        name={nome}
        checked={marcado}
        aria-disabled={vazio || undefined}
        onChange={() => {
          // Controlado pelo React: sem chamar onMudar, a marcação volta sozinha.
          if (!vazio) onMudar();
        }}
        className={`size-[18px] shrink-0 accent-verde-acao ${vazio ? "cursor-not-allowed opacity-40" : "cursor-pointer"}`}
      />
      <span className={`min-w-0 flex-1 leading-5 ${vazio ? "text-texto-3" : "text-texto"}`}>
        {rotulo}
        {detalhe && <span className="text-texto-3"> · {detalhe}</span>}
      </span>
      {quantidade !== undefined && (
        <span className="shrink-0 text-sm text-texto-3 tabular-nums">
          <span aria-hidden>({quantidade})</span>
          <span className="sr-only">{quantidade === 0 ? "nenhum" : quantidade === 1 ? "1 item" : `${quantidade} itens`}</span>
        </span>
      )}
    </label>
  );
}
