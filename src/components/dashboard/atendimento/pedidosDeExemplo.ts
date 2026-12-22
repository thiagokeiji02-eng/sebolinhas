// Pedidos de exemplo que a demonstração da tela Atendimento mostra ao lado das conversas de exemplo.
// Ficam aqui, e não no chat do site: o chat ainda não consulta pedidos.

import { livroPorId, pedidos, type Pedido } from "@/data/dashboard";

export function pedidosDoEmail(email: string): Pedido[] {
  return pedidos.filter((p) => p.email.toLowerCase() === email.toLowerCase());
}

export function pedidoPorNumero(n: number): Pedido | undefined {
  return pedidos.find((p) => p.numero === n);
}

export function titulosDoPedido(p: Pedido): string[] {
  return p.itens.map((id) => {
    try {
      return livroPorId(id)?.titulo ?? id;
    } catch {
      return id;
    }
  });
}
