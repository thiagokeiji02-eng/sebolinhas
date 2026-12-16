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
  // Revelação de texto: cada palavra do título sobe de dentro de uma máscara, em cascata curta;
  // a linha de cima, a descrição e as ações seguem no mesmo fôlego (tudo em menos de 450 ms).
  const palavras = titulo.split(" ");
  const passo = (p: number) => ({ "--p": Math.min(p, 5) }) as CSSProperties;
  const depois = palavras.length + 1;
  return (
    <div className="cabecalho">
      <div className="cabecalho__texto">
        {antes && (
          <p className="cabecalho__antes revela" style={passo(0)}>
            {antes}
          </p>
        )}
        <h1 className="titulo-pagina">
          {palavras.map((palavra, i) => (
            <span key={i}>
              {i > 0 && " "}
              <span className="revela revela--palavra" style={passo(i + 1)}>
                {palavra}
              </span>
            </span>
          ))}
        </h1>
        {descricao && (
          <p className="cabecalho__descricao revela" style={passo(depois)}>
            {descricao}
          </p>
        )}
      </div>
      {acoes && (
        <div className="cabecalho__acoes revela revela--fade" style={passo(depois)}>
          {acoes}
        </div>
      )}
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
