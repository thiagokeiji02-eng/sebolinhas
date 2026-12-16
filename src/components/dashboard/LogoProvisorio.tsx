// PROVISÓRIO: os arquivos oficiais da logo (pasta sebolinhas-logo) ainda não estão no projeto.
// Quando chegarem, troque este arquivo pelos SVGs oficiais:
//   menu aberto   -> svg/sebolinhas-horizontal-cor.svg (28 px de altura)
//   menu recolhido -> svg/sebolinhas-simbolo-cor.svg (28 px)
// O guia proíbe digitar o nome na fonte; aqui é só um marcador de lugar.

export function SimboloProvisorio({ tamanho = 28 }: { tamanho?: number }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
    >
      {/* três folhas de cebolinha, traço constante e pontas redondas */}
      <g fill="none" stroke="#3D8B37" strokeWidth="2.2" strokeLinecap="round">
        <path d="M16 22.5V4.5" />
        <path d="M15.4 22.5C14.6 17.6 12.4 14 8.6 11.6" />
        <path d="M16.6 22.5C17.4 18 19.6 14.8 23.4 13" />
      </g>
      {/* livro aberto, peça sólida com um leve V na lombada */}
      <path
        d="M3 22.2C8 20.6 12.4 21 16 23.6C19.6 21 24 20.6 29 22.2V27.4C24 25.8 19.6 26.2 16 28.8C12.4 26.2 8 25.8 3 27.4Z"
        fill="#1C2B22"
      />
    </svg>
  );
}

export function LogoProvisorio({ recolhido = false }: { recolhido?: boolean }) {
  return (
    <span className="logo-provisorio" data-recolhido={recolhido || undefined}>
      <SimboloProvisorio />
      <span className="logo-provisorio__nome" aria-hidden="true">
        sebolinhas
      </span>
      <span className="sr-only">sebolinhas, painel da loja</span>
    </span>
  );
}
