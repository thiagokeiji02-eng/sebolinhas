import type { CSSProperties, ReactNode } from "react";
import { SimboloProvisorio } from "./LogoProvisorio";

export function CabecalhoPagina({
  titulo,
  antes,
  descricao,
  acoes,
}: {
  titulo: string;
  antes?: string;
  descricao?: ReactNode;
  acoes?: ReactNode;
}) {
  return (
    <div className="cabecalho entra" style={{ "--i": 0 } as CSSProperties}>
      <div className="cabecalho__texto">
        {antes && <p className="cabecalho__antes">{antes}</p>}
        <h1 className="titulo-pagina">{titulo}</h1>
        {descricao && <p className="cabecalho__descricao">{descricao}</p>}
      </div>
      {acoes && <div className="cabecalho__acoes">{acoes}</div>}
    </div>
  );
}

export function EstadoVazio({
  frase,
  detalhe,
  acao,
}: {
  frase: string;
  detalhe?: string;
  acao?: ReactNode;
}) {
  return (
    <div className="cartao estado-vazio entra" style={{ "--i": 1 } as CSSProperties}>
      <SimboloProvisorio tamanho={64} />
      <p className="estado-vazio__frase">{frase}</p>
      {detalhe && <p className="estado-vazio__detalhe">{detalhe}</p>}
      {acao}
    </div>
  );
}
