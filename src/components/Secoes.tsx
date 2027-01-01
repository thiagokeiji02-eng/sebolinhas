import Link from "next/link";
import { Logo, Simbolo } from "./Logo";
import { IconeInstagram, IconeSeta } from "./Icones";
import { Revelar, RevelarGrupo, RevelarItem } from "./Revelar";
import { SeletorCategorias, type ItemCartao } from "./categorias/SeletorCategorias";
import { linkAcervo, tipoDaLista, tipoDe } from "@/data/categorias";
import { sagasDisponiveis, slugSaga, type Livro } from "@/data/livros";
import { generosComLivro } from "@/lib/filtrosAcervo";
import { capaRecortada } from "@/lib/fotos";

/* Seções fixas da página inicial — visual oficial Seboreando (docs/marca-seboreando/previas/site.png). */

// Perfil antigo preservado até o novo @ ser definido pelo Thiago.
export const INSTAGRAM = "https://www.instagram.com/seboreando/";

const CONTEUDO = "mx-auto w-full max-w-[1200px] px-4 md:px-8 lg:px-12";

/** 2. Abertura em vinho-terra: título manuscrito em minúsculas, botão mostarda e mancha de xícara. */
export function Abertura() {
  return (
    <section
      id="inicio"
      aria-labelledby="titulo-abertura"
      className="fundo-escuro relative overflow-hidden bg-vinho text-papel"
    >
      {/* Mancha decorativa da xícara no canto inferior direito */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/marca/xicara-fundo-escuro.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -bottom-36 w-[220px] max-w-none select-none sm:-right-24 sm:-bottom-32 sm:w-[280px] md:-right-20 md:-bottom-36 md:w-[400px]"
      />
      <RevelarGrupo imediato className={`${CONTEUDO} relative py-14 md:py-20 lg:py-24`}>
        <RevelarItem imediato visivelInicial>
          <h1
            id="titulo-abertura"
            className="titulo origin-left -rotate-2 text-[clamp(56px,15vw,84px)] leading-[0.9] text-papel sm:text-[96px] md:text-[120px] lg:text-[138px] motion-reduce:rotate-0"
          >
            não leia no ônibus.
            <br />
            você vai passar
            <br className="hidden md:block" /> do ponto.
          </h1>
        </RevelarItem>
        <RevelarItem imediato className="mt-12 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-9 md:mt-16">
          <Link
            href="/acervo"
            className="pressionavel inline-flex h-12 shrink-0 items-center gap-2 rounded-pilula border-[1.5px] border-mostarda bg-transparent px-7 text-base font-medium text-mostarda hover:bg-mostarda hover:text-vinho md:h-[52px] md:text-lg"
          >
            Ver o acervo
            <IconeSeta />
          </Link>
          <p className="max-w-[23ch] text-base leading-6 text-papel/90 sm:max-w-[30ch] md:text-lg md:leading-7">
            Livros usados, com o aviso que a gente queria ter recebido.
          </p>
        </RevelarItem>
      </RevelarGrupo>
    </section>
  );
}

type TextosCartao = Pick<ItemCartao, "href" | "nome" | "texto">;

/** Os que têm foto de verdade vêm antes; no resto, a ordem da lista. */
const fotoPrimeiro = (itens: Livro[]) => [...itens].sort((a, b) => Number(b.capaReal) - Number(a.capaReal));
const capasDaPilha = (itens: Livro[]) => fotoPrimeiro(itens).slice(0, 3).map(capaRecortada);

/** Cartões de uma aba: a parte inteira primeiro e depois os grupos dela. Parte vazia não tem cartão nenhum. */
function montarCartoes(inteira: TextosCartao, itens: Livro[], grupos: (TextosCartao & { itens: Livro[] })[]): ItemCartao[] {
  if (itens.length === 0) return [];
  // A pilha da parte inteira mostra um de cada grupo, e não três edições da mesma série.
  const umDeCada = grupos.map((g) => fotoPrimeiro(g.itens)[0]);
  return [
    { ...inteira, total: itens.length, tipo: tipoDaLista(itens), capas: capasDaPilha([...new Set([...umDeCada, ...itens])]) },
    ...grupos.map(({ itens: doGrupo, ...g }) => ({
      ...g,
      total: doGrupo.length,
      tipo: tipoDaLista(doGrupo),
      capas: capasDaPilha(doGrupo),
    })),
  ];
}

/**
 * 4. Categorias: seletor [Todos | Livros | HQs] com cartões que levam ao acervo já
 * filtrado. Contagens e capas saem do acervo carregado do banco. Os livros se dividem por
 * gênero (só os que têm livro) e as HQs por série (2 edições ou mais); "Todos" junta os
 * dois. Sempre do que tem mais para o que tem menos.
 */
export function Categorias({ livros: acervo }: { livros: Livro[] }) {
  const livros = acervo.filter((l) => tipoDe(l) === "livros");
  const hqs = acervo.filter((l) => tipoDe(l) === "hq");

  // generosComLivro() vem na ordem de GENEROS, que o sort mantém nos empates.
  const generos = generosComLivro(livros)
    .map(({ slug, nome, texto }) => ({
      href: linkAcervo({ genero: slug }),
      nome,
      texto,
      itens: livros.filter((l) => l.genero === slug),
    }))
    .sort((a, b) => b.itens.length - a.itens.length);

  const series = sagasDisponiveis(hqs).map(({ slug, nome }) => ({
    href: `/acervo?saga=${slug}`,
    nome,
    itens: hqs.filter((l) => l.saga && slugSaga(l.saga) === slug),
  }));

  const cartoes = {
    todos: montarCartoes(
      { href: linkAcervo(), nome: "Todo o acervo", texto: "Livros e HQs, tudo junto." },
      acervo,
      [...generos, ...series].sort((a, b) => b.itens.length - a.itens.length),
    ),
    livros: montarCartoes(
      { href: linkAcervo({ tipo: "livros" }), nome: "Todos os livros", texto: "A estante inteira, sem as HQs." },
      livros,
      generos,
    ),
    hq: montarCartoes(
      { href: linkAcervo({ tipo: "hq" }), nome: "Todas as HQs", texto: "Revistas, minisséries e edições especiais." },
      hqs,
      series,
    ),
  };

  return (
    <section aria-labelledby="titulo-categorias" className={`${CONTEUDO} py-12 md:py-16`}>
      <Revelar>
        <p className="sobretitulo text-cobre-texto">Categorias</p>
        <h2 id="titulo-categorias" className="titulo mt-2 text-[44px] leading-[0.98] md:text-[58px]">
          escolha por onde começar.
        </h2>
      </Revelar>
      <SeletorCategorias cartoes={cartoes} />
    </section>
  );
}

/** 5. Quem está por trás: faixa em linho com o símbolo oficial. */
export function QuemEsta() {
  return (
    <section id="sobre" aria-labelledby="titulo-sobre" className="bg-linho text-vinho">
      <RevelarGrupo className={`${CONTEUDO} py-16 md:py-24`}>
        <RevelarItem>
          <Simbolo versao="cor" pequeno={false} className="h-20 w-auto" />
        </RevelarItem>
        <RevelarItem>
          <p className="sobretitulo mt-8 text-cobre-texto">Quem está por trás</p>
        </RevelarItem>
        <RevelarItem>
          <h2 id="titulo-sobre" className="titulo mt-2 max-w-[14ch] text-[52px] leading-[0.96] md:text-[68px]">
            uma leitora desde criança.
          </h2>
        </RevelarItem>
        <RevelarItem className="mt-6 max-w-[640px] space-y-4 text-lg leading-7 text-texto-2">
          <p>Sou literalmente apaixonada por livros.</p>
          <p>
            Meu grande sonho sempre foi passar a maior parte do meu tempo lendo e falando sobre eles. O Seboreando
            nasceu desse sonho: os livros daqui são do nosso acervo, guardados há mais de 15 anos e escolhidos um a um.
          </p>
        </RevelarItem>
        <RevelarItem>
          <blockquote className="citacao mt-8 max-w-[34ch] text-xl leading-7 text-vinho md:text-2xl md:leading-8">
            Fazer livro bom circular, de quem já leu para quem ainda vai ler.
          </blockquote>
        </RevelarItem>
      </RevelarGrupo>
    </section>
  );
}

const PASSOS = [
  {
    titulo: "Você escolhe pelo site",
    texto: "Cada exemplar é único, com o estado informado e preço justo.",
  },
  {
    titulo: "A gente confere o estado",
    texto: "Antes de enviar, olhamos o livro de novo e embalamos com cuidado.",
  },
  {
    titulo: "Você recebe em casa",
    texto: "O frete é calculado pelo seu CEP antes de você pagar.",
  },
];

/** 6. Como funciona: três passos. */
export function ComoFunciona() {
  return (
    <section aria-labelledby="titulo-como" className={`${CONTEUDO} py-16 md:py-24`}>
      <Revelar>
        <p className="sobretitulo text-cobre-texto">Como funciona</p>
        <h2 id="titulo-como" className="titulo mt-2 text-[44px] leading-[0.98] md:text-[58px]">
          do nosso acervo para a sua estante.
        </h2>
      </Revelar>
      <RevelarGrupo como="ol" className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
        {PASSOS.map((p, i) => (
          <RevelarItem como="li" key={p.titulo} className="flex gap-4 md:flex-col">
            {/* Número em Hanken Grotesk leve ocre (5,1:1 no papel): acento editorial. */}
            <span
              aria-hidden
              className="w-8 shrink-0 text-[34px] leading-10 font-light text-cobre-texto tabular-nums md:w-auto"
            >
              {i + 1}
            </span>
            <div>
              <h3 className="text-lg leading-[26px] font-medium">{p.titulo}</h3>
              <p className="mt-1 max-w-[34ch] text-texto-2">{p.texto}</p>
            </div>
          </RevelarItem>
        ))}
      </RevelarGrupo>
    </section>
  );
}

/** 7. Convite em mostarda: "procurando um livro? conta pra gente." (mesma função de hoje). */
export function Convite() {
  return (
    <section id="convite" aria-labelledby="titulo-convite" className="bg-mostarda text-vinho">
      <Revelar className={`${CONTEUDO} flex flex-col items-start gap-8 py-14 md:flex-row md:items-center md:justify-between md:py-20`}>
        <div>
          <h2 id="titulo-convite" className="titulo max-w-[12ch] text-[52px] leading-[0.94] md:text-[72px]">
            procurando um livro? conta pra gente.
          </h2>
        </div>
        <div className="max-w-[440px]">
          <p className="text-lg leading-7 text-vinho">
            Se não estiver na estante, conta para a gente. Procuramos no acervo e te avisamos quando ele aparecer.
          </p>
          <a
            href={INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className="pressionavel mt-6 inline-flex h-12 items-center gap-2 rounded-pilula bg-vinho px-6 font-medium text-papel hover:bg-verde-acao-hover"
          >
            <IconeInstagram />
            Chame a gente no Instagram
          </a>
        </div>
      </Revelar>
    </section>
  );
}

/**
 * 8. Rodapé em vinho-terra, com o fio mostarda de borda a borda no topo.
 */
export function Rodape() {
  return (
    <footer className="fundo-escuro mt-auto bg-vinho text-papel">
      <div aria-hidden className="h-1 bg-mostarda" />
      <div className={`${CONTEUDO} grid gap-10 py-12 md:grid-cols-[1fr_auto] md:items-end md:py-16`}>
        <div>
          <Logo versao="negativo" className="h-14 md:h-16" />
          <p className="mt-4 max-w-[34ch] text-base leading-6 text-papel/90">
            Livros usados, com o aviso que a gente queria ter recebido.
          </p>
        </div>
        <ul className="flex flex-col gap-1 md:items-end">
          <li>
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 font-medium text-papel underline-offset-4 hover:underline"
            >
              <IconeInstagram />
              @seboreando
            </a>
          </li>
          <li>
            <Link href="/acervo" className="inline-flex min-h-11 items-center text-papel underline-offset-4 hover:underline">
              Acervo
            </Link>
          </li>
          <li>
            <Link href="/#sobre" className="inline-flex min-h-11 items-center text-papel underline-offset-4 hover:underline">
              Sobre
            </Link>
          </li>
        </ul>
      </div>
      <div className="border-t border-papel/15">
        <p className={`${CONTEUDO} pt-5 pb-24 text-sm text-papel/85 md:pb-5`}>© 2026 Seboreando. Livros usados, escolhidos um a um.</p>
      </div>
    </footer>
  );
}
