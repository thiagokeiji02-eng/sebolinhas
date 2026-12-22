import Link from "next/link";
import type { CSSProperties } from "react";
import { CameraOff, Clock3, Hourglass, MessageCircleQuestionMark, Truck, type LucideIcon } from "lucide-react";
import { livros, pedidos, perguntas } from "@/data/dashboard";
import { diaMes, diasAtras, relativo } from "./formato";

type Alerta = {
  tom: "aviso" | "info" | "erro";
  Icone: LucideIcon;
  numero: number;
  titulo: string;
  detalhe: string;
  href: string;
};

function montarAlertas(): Alerta[] {
  const pagos = pedidos.filter((p) => p.situacao === "Pago");
  const maisAntigo = pagos.reduce((a, p) => ((p.pagoEm ?? "") < (a.pagoEm ?? "") ? p : a), pagos[0]);
  const reservasHoje = livros.filter((l) => l.situacao === "Reservado" && l.reservaAte && diasAtras(l.reservaAte) === 0);
  const aguardando = pedidos.filter((p) => p.situacao === "Aguardando pagamento");
  const atrasado = aguardando.reduce((a, p) => (p.data < a.data ? p : a), aguardando[0]);
  const semFoto = livros.filter((l) => !l.foto && l.situacao !== "Vendido");

  return [
    {
      tom: "aviso",
      Icone: Truck,
      numero: pagos.length,
      titulo: "pedidos para enviar",
      detalhe: `O mais antigo foi pago em ${diaMes(maisAntigo.pagoEm!)}, ${relativo(maisAntigo.pagoEm!)}`,
      href: "/dashboard/pedidos",
    },
    {
      tom: "aviso",
      Icone: Clock3,
      numero: reservasHoje.length,
      titulo: "reservas vencem hoje",
      detalhe: reservasHoje.map((l) => l.titulo).join(" · "),
      href: "/dashboard/acervo",
    },
    {
      tom: "aviso",
      Icone: Hourglass,
      numero: aguardando.length,
      titulo: "esperando o Pix",
      detalhe: `O pedido #${atrasado.numero} espera há ${diasAtras(atrasado.data)} dias; a reserva vence hoje`,
      href: "/dashboard/pedidos",
    },
    {
      tom: "info",
      Icone: CameraOff,
      numero: semFoto.length,
      titulo: "livros sem foto",
      detalhe: "Aparecem na loja com uma capa provisória",
      href: "/dashboard/acervo",
    },
    {
      tom: "info",
      Icone: MessageCircleQuestionMark,
      numero: perguntas.length,
      titulo: "perguntas novas",
      detalhe: "A mais antiga chegou ontem",
      href: "#perguntas",
    },
  ];
}

export function FaixaAlertas({ ordem = 0 }: { ordem?: number }) {
  const alertas = montarAlertas();
  return (
    <section className="alertas entra" style={{ "--i": ordem } as CSSProperties} aria-labelledby="titulo-alertas">
      <h2 id="titulo-alertas" className="sr-only">
        Para hoje
      </h2>
      <ul className="alertas__lista">
        {alertas.map((a) => (
          <li key={a.titulo}>
            <Link href={a.href} className={`alertas__item alertas__item--${a.tom}`}>
              <span className="alertas__linha1">
                <a.Icone size={16} strokeWidth={1.75} aria-hidden="true" />
                <span className="alertas__numero">{a.numero}</span>
                <span className="alertas__titulo">{a.titulo}</span>
              </span>
              <span className="alertas__detalhe">{a.detalhe}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
