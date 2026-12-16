import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { indicadores } from "@/data/dashboard";
import { CabecalhoPagina } from "@/components/dashboard/CabecalhoPagina";
import { CartaoSemana } from "@/components/dashboard/CartaoSemana";
import { FaixaAlertas } from "@/components/dashboard/FaixaAlertas";
import { GraficoCategorias } from "@/components/dashboard/GraficoCategorias";
import { GraficoVendasMes } from "@/components/dashboard/GraficoVendasMes";
import { Kpi } from "@/components/dashboard/Kpi";
import { ChegaramAoAcervo, ParadosHaMuito, PerguntasLeitores } from "@/components/dashboard/ListasAcervo";
import { PedidosAcao } from "@/components/dashboard/PedidosAcao";

export const metadata: Metadata = { title: "Visão geral" };

export default function VisaoGeral() {
  return (
    <>
      <CabecalhoPagina
        antes="Terça-feira, 15 de dezembro"
        titulo="Bom dia"
        descricao="Quatro pacotes para postar e três leitores esperando resposta."
        acoes={
          <>
            <p className="atualizado texto-3">
              Atualizado às <span className="tabular">08:40</span>
            </p>
            <button type="button" className="botao botao--principal">
              <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
              Cadastrar livro
            </button>
          </>
        }
      />

      <FaixaAlertas ordem={1} />

      <section className="kpis" aria-label="Indicadores do mês">
        {indicadores.map((k, i) => (
          <Kpi key={k.id} ordem={2 + i} {...k} />
        ))}
      </section>

      <div className="grade">
        <div className="grade__8">
          <GraficoVendasMes ordem={7} />
        </div>
        <div className="grade__4">
          <GraficoCategorias ordem={8} />
        </div>
        <div className="grade__8">
          <PedidosAcao ordem={9} />
        </div>
        <div className="grade__4">
          <CartaoSemana ordem={10} />
        </div>
        <div className="grade__4">
          <ChegaramAoAcervo ordem={11} />
        </div>
        <div className="grade__4">
          <ParadosHaMuito ordem={12} />
        </div>
        <div className="grade__4">
          <PerguntasLeitores ordem={13} />
        </div>
      </div>
    </>
  );
}
