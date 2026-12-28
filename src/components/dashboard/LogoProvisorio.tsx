// Logo e símbolo oficiais do Seboreando para o Dashboard (public/marca/).
// Menu aberto: seboreando-pequeno-fundo-claro.svg (largura < 160 px, traço reforçado).
// Menu recolhido / símbolo <= 64 px: favicon.svg.

export function SimboloProvisorio({ tamanho = 28 }: { tamanho?: number }) {
  const src = tamanho <= 64 ? "/marca/favicon.svg" : "/marca/simbolo-fundo-claro.svg";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={tamanho}
      height={tamanho}
      aria-hidden="true"
      className="block shrink-0"
    />
  );
}

export function LogoProvisorio({ recolhido = false }: { recolhido?: boolean }) {
  return (
    <span className="logo-provisorio" data-recolhido={recolhido || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/marca/favicon.svg"
        alt=""
        width={28}
        height={28}
        aria-hidden="true"
        className="logo-provisorio__icone"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/marca/seboreando-pequeno-fundo-claro.svg"
        alt=""
        aria-hidden="true"
        className="logo-provisorio__palavra"
      />
      <span className="sr-only">Seboreando, painel da loja</span>
    </span>
  );
}
