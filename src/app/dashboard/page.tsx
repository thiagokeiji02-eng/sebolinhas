import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { indicadores } from "@/data/dashboard";
import { CabecalhoPagina } from "@/components/dashboard/CabecalhoPagina";
import { CartaoSemana } from "@/components/dashboard/CartaoSemana";
import { FaixaAlertas } from "@/components/dashboard/FaixaAlertas";
import { FaixaExemplo } from "@/components/dashboard/FaixaExemplo";
import { GraficoCategorias } from "@/components/dashboard/GraficoCategorias";
import { GraficoVendasMes } from "@/components/dashboard/GraficoVendasMes";
import { Kpi } from "@/components/dashboard/Kpi";
import { ChegaramAoAcervo, ParadosHaMuito, PerguntasLeitores } from "@/components/dashboard/ListasAcervo";
import { PedidosAcao } from "@/components/dashboard/PedidosAcao";

export const metadata: Metadata = { title: "Visão geral" };

export default function VisaoGeral() {
  return (
    <>
      {/* A faixa vem antes do cabeçalho: no celular, os botões dele ficariam acima do aviso. */}
      <FaixaExemplo>
        Só a lista &quot;Pedidos para resolver&quot; é de verdade. Os outros números, alertas e listas desta tela são
        inventados, para mostrar como ela vai ficar. Os dados de verdade estão em{" "}
        <span className="faixa-exemplo__links">
          <Link href="/dashboard/pedidos">Pedidos</Link>, <Link href="/dashboard/acervo">Acervo</Link>,{" "}
          <Link href="/dashboard/conteudo">Conteúdo</Link> e{" "}
          <Link href="/dashboard/procuram-se">Procuram-se</Link>.
        </span>
      </FaixaExemplo>

      <CabecalhoPagina
        titulo="Visão geral"
        acoes={
          <button type="button" className="botao botao--principal">
            <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
            Cadastrar livro
          </button>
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
