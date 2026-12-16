import type { CSSProperties } from "react";
import { semana } from "@/data/dashboard";

export function CartaoSemana({ ordem = 0 }: { ordem?: number }) {
  const maior = Math.max(...semana.seisSemanas.map((s) => s.valor));
  const atual = semana.seisSemanas.at(-1)!;

  return (
    <section className="cartao semana entra" style={{ "--i": ordem } as CSSProperties} aria-labelledby="titulo-semana">
      <header className="cartao__cabeca">
        <div>
          <h2 id="titulo-semana" className="cartao__titulo">
            Últimos 7 dias
          </h2>
          <p className="cartao__sub">{semana.periodo}, comparado aos 7 dias antes</p>
        </div>
      </header>

      <dl className="semana__numeros">
        {semana.numeros.map((n) => (
          <div key={n.rotulo} className="semana__numero">
            <dt>{n.rotulo}</dt>
            <dd>
              <span className="semana__valor">{n.valor}</span>
              <span className="semana__antes">antes {n.anterior}</span>
            </dd>
          </div>
        ))}
      </dl>

      <figure className="mini-barras">
        <figcaption>Livros vendidos, 6 semanas</figcaption>
        <ol
          aria-label={`Livros vendidos por semana: ${semana.seisSemanas.map((s) => `${s.rotulo}, ${s.valor}`).join("; ")}`}
        >
          {semana.seisSemanas.map((s, j) => {
            const eAtual = s === atual;
            return (
              <li key={s.rotulo} title={`${s.rotulo}: ${s.valor} livros`} aria-hidden="true">
                {eAtual && <span className="mini-barras__valor">{s.valor}</span>}
                <span
                  className={`mini-barras__barra${eAtual ? " mini-barras__barra--atual" : ""}`}
                  style={{ "--escala": s.valor / maior, "--j": j } as CSSProperties}
                />
              </li>
            );
          })}
        </ol>
        <div className="mini-barras__eixo" aria-hidden="true">
          <span>{semana.seisSemanas[0].rotulo}</span>
          <span>esta semana</span>
        </div>
      </figure>
    </section>
  );
}
