import { Logo, Simbolo } from "./Logo";
import { IconeInstagram, IconeSeta } from "./Icones";
import { Revelar, RevelarGrupo, RevelarItem } from "./Revelar";

/* Seções fixas da página inicial, na ordem do guia de marca (página 12). */

export const INSTAGRAM = "https://www.instagram.com/sebolinhas_/";

const CONTEUDO = "mx-auto w-full max-w-[1200px] px-4 md:px-8 lg:px-12";

/** 2. Abertura: "Prazer, sebolinhas", o slogan e o botão para o acervo. */
export function Abertura() {
  return (
    <section id="inicio" aria-labelledby="titulo-abertura" className={`${CONTEUDO} py-16 text-center md:py-24`}>
      <RevelarGrupo className="flex flex-col items-center">
        <RevelarItem>
          <p className="sobretitulo text-verde-acao">Sebo online</p>
        </RevelarItem>
        <RevelarItem>
          <h1 id="titulo-abertura" className="mt-6 flex flex-col items-center">
            <span className="titulo text-[40px] leading-[46px] text-texto-2 md:text-[56px] md:leading-[62px]">
              Prazer,
            </span>
            <Logo className="mt-3 text-[64px] sm:text-[88px] md:mt-4 md:text-[120px]" />
          </h1>
        </RevelarItem>
        <RevelarItem>
          <p className="citacao mt-6 max-w-[22ch] text-[22px] leading-[30px] text-texto-2 md:text-[28px] md:leading-9">
            onde a realidade e a imaginação se encontram
          </p>
        </RevelarItem>
        <RevelarItem>
          <a
            href="#acervo"
            className="pressionavel mt-10 inline-flex h-12 items-center gap-2 rounded-m bg-verde-acao px-5 font-semibold text-superficie hover:bg-verde-acao-hover"
          >
            Ver o acervo
            <IconeSeta />
          </a>
        </RevelarItem>
      </RevelarGrupo>
    </section>
  );
}

const GENEROS = [
  { nome: "Romance", texto: "Histórias para atravessar a madrugada." },
  { nome: "Poesia", texto: "Para ler devagar, um poema por vez." },
  { nome: "Clássicos", texto: "Os que todo mundo cita e vale ler de verdade." },
  { nome: "Não ficção", texto: "Biografias, ensaios e livros que explicam o mundo." },
];

const IDADES = [
  { nome: "Primeiros livros", texto: "De 0 a 6 anos, para ler junto." },
  { nome: "Infantil", texto: "De 7 a 11 anos, os primeiros sozinhos." },
  { nome: "Juvenil", texto: "A partir de 12 anos." },
  { nome: "Adulto", texto: "Para quem já é de casa." },
];

/** 4. Categorias: entradas por gênero e por faixa etária. */
export function Categorias() {
  return (
    <section aria-labelledby="titulo-categorias" className={`${CONTEUDO} py-12 md:py-16`}>
      <Revelar>
        <p className="sobretitulo text-verde-acao">Categorias</p>
        <h2 id="titulo-categorias" className="titulo mt-3 text-[26px] leading-[34px] md:text-[32px] md:leading-10">
          Escolha por onde começar.
        </h2>
      </Revelar>
      <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-6">
        <GrupoCategorias titulo="Por gênero" itens={GENEROS} />
        <GrupoCategorias titulo="Por idade" itens={IDADES} />
      </div>
    </section>
  );
}

function GrupoCategorias({ titulo, itens }: { titulo: string; itens: { nome: string; texto: string }[] }) {
  return (
    <div>
      <h3 className="text-lg leading-[26px] font-semibold">{titulo}</h3>
      <RevelarGrupo como="ul" className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {itens.map((c) => (
          <RevelarItem como="li" key={c.nome}>
            {/* Protótipo: ainda não há páginas de categoria, então o link leva à estante. */}
            <a
              href="#acervo"
              className="elevavel flex h-full flex-col rounded-g border border-borda bg-superficie p-5"
            >
              <span className="titulo text-xl leading-7">{c.nome}</span>
              <span className="mt-1 text-sm text-texto-2">{c.texto}</span>
            </a>
          </RevelarItem>
        ))}
      </RevelarGrupo>
    </div>
  );
}

/** 5. Quem está por trás: faixa verde com o símbolo. */
export function QuemEsta() {
  return (
    <section id="sobre" aria-labelledby="titulo-sobre" className="fundo-verde bg-verde-acao text-superficie">
      <RevelarGrupo className={`${CONTEUDO} py-16 md:py-24`}>
        <RevelarItem>
          <Simbolo versao="branco" className="h-16 w-auto" />
        </RevelarItem>
        <RevelarItem>
          <p className="sobretitulo mt-8 text-verde-suave">Quem está por trás</p>
        </RevelarItem>
        <RevelarItem>
          <h2 id="titulo-sobre" className="titulo mt-3 max-w-[16ch] text-[32px] leading-10 md:text-[44px] md:leading-[52px]">
            Uma leitora desde criança.
          </h2>
        </RevelarItem>
        <RevelarItem className="mt-6 max-w-[640px] space-y-4 text-lg leading-7">
          <p>Sou literalmente apaixonada por livros.</p>
          <p>
            Meu grande sonho sempre foi passar a maior parte do meu tempo lendo e falando sobre eles. O sebolinhas
            nasceu desse sonho: os livros daqui são do meu acervo, guardados há mais de 15 anos e escolhidos um a um.
          </p>
        </RevelarItem>
        <RevelarItem>
          <blockquote className="citacao mt-8 max-w-[30ch] text-[22px] leading-[30px] md:text-2xl md:leading-8">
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
    texto: "Cada exemplar tem foto de verdade, o estado descrito e preço justo.",
  },
  {
    titulo: "Eu confiro o estado",
    texto: "Antes de enviar, olho o livro de novo e embalo com cuidado.",
  },
  {
    titulo: "Você recebe em casa",
    texto: "O frete é calculado pelo CEP antes de fechar a sacola.",
  },
];

/** 6. Como funciona: três passos. */
export function ComoFunciona() {
  return (
    <section aria-labelledby="titulo-como" className={`${CONTEUDO} py-16 md:py-24`}>
      <Revelar>
        <p className="sobretitulo text-verde-acao">Como funciona</p>
        <h2 id="titulo-como" className="titulo mt-3 text-[26px] leading-[34px] md:text-[32px] md:leading-10">
          Do meu acervo para a sua estante.
        </h2>
      </Revelar>
      <RevelarGrupo como="ol" className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
        {PASSOS.map((p, i) => (
          <RevelarItem como="li" key={p.titulo} className="flex gap-4 md:flex-col">
            {/* Número em Fraunces itálico cobre-texto (5,6:1 no gelo): acento editorial. */}
            <span
              aria-hidden
              className="citacao w-8 shrink-0 text-[36px] leading-10 text-cobre-texto tabular-nums md:w-auto"
            >
              {i + 1}
            </span>
            <div>
              <h3 className="text-lg leading-[26px] font-semibold">{p.titulo}</h3>
              <p className="mt-1 max-w-[34ch] text-texto-2">{p.texto}</p>
            </div>
          </RevelarItem>
        ))}
      </RevelarGrupo>
    </section>
  );
}

/** 7. Convite: "Qual livro você está procurando?" */
export function Convite() {
  return (
    <section id="convite" aria-labelledby="titulo-convite" className={`${CONTEUDO} pb-16 md:pb-24`}>
      <Revelar className="rounded-g border border-borda bg-superficie px-6 py-12 text-center md:py-16">
        <h2 id="titulo-convite" className="titulo mx-auto max-w-[18ch] text-[26px] leading-[34px] md:text-[32px] md:leading-10">
          Qual livro você está procurando?
        </h2>
        <p className="mx-auto mt-3 max-w-[48ch] text-texto-2">
          Se não estiver na estante, me conta. Eu procuro no acervo e te aviso.
        </p>
        <a
          href={INSTAGRAM}
          target="_blank"
          rel="noopener noreferrer"
          className="pressionavel mt-8 inline-flex h-12 items-center gap-2 rounded-m border-[1.5px] border-verde-acao bg-superficie px-5 font-semibold text-verde-acao hover:bg-verde-suave"
        >
          <IconeInstagram />
          Me chama no Instagram
        </a>
      </Revelar>
    </section>
  );
}

/**
 * 8. Rodapé em negativo sobre a tinta, com o fio broto de borda a borda no topo.
 * O trecho final do fio é cobre: dois segmentos chapados, sem gradiente.
 */
export function Rodape() {
  return (
    <footer className="fundo-escuro mt-auto bg-tinta text-gelo">
      <div aria-hidden className="flex h-1">
        <div className="flex-1 bg-broto" />
        <div className="w-16 bg-cobre md:w-24" />
      </div>
      <div className={`${CONTEUDO} grid gap-10 py-12 md:grid-cols-[1fr_auto] md:items-end md:py-16`}>
        <div>
          <Logo versao="negativo" className="text-[32px]" />
          <p className="citacao mt-4 text-xl leading-7">onde a realidade e a imaginação se encontram</p>
        </div>
        <ul className="flex flex-col gap-1 md:items-end">
          <li>
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 font-medium text-gelo underline-offset-4 hover:underline"
            >
              <IconeInstagram />
              @sebolinhas_
            </a>
          </li>
          <li>
            <a href="#acervo" className="inline-flex min-h-11 items-center text-gelo underline-offset-4 hover:underline">
              Acervo
            </a>
          </li>
          <li>
            <a href="#sobre" className="inline-flex min-h-11 items-center text-gelo underline-offset-4 hover:underline">
              Sobre
            </a>
          </li>
        </ul>
      </div>
      <div className="border-t border-texto-2">
        <p className={`${CONTEUDO} py-5 text-sm text-gelo/80`}>© 2026 sebolinhas. Livros usados, escolhidos um a um.</p>
      </div>
    </footer>
  );
}
