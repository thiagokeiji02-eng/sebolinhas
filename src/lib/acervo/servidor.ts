import { cache } from "react";
import { after, connection } from "next/server";
import { livros as livrosExemploSite, type Livro as LivroSite } from "@/data/livros";
import { liberarReservasVencidas } from "@/lib/pedidos/servidor";
import { criarClienteServidor } from "@/lib/supabase/servidor";
import { bancoParaLivroSite, type RegistroLivroBanco } from "./adaptador";

/** Última vez que esta instância do servidor pediu para soltar reservas vencidas. */
let ultimaLiberacao = 0;

/**
 * Livros da loja para o site; deve rodar dentro de <Suspense> (Next 16 cacheComponents).
 *
 * Devolve `null` quando não dá para ler o acervo: a página mostra o aviso de "voltamos já". A loja
 * publicada nunca põe livros de exemplo à venda; eles só aparecem no desenvolvimento sem Supabase
 * configurado. Lista vazia é outra coisa: o acervo real está vazio (tudo vendido).
 *
 * cache(): quem chama duas vezes no mesmo pedido (a página do livro e os metadados dela) lê o banco uma vez.
 */
export const carregarLivrosSiteServidor = cache(async (): Promise<LivroSite[] | null> => {
  // O cliente do Supabase lê Date.now() (validade da sessão) antes de qualquer fetch, e o
  // "hoje" da novidade usa new Date(). Com cacheComponents, isso precisa rodar só no pedido:
  // connection() para a pré-renderização aqui (aviso "Date.now() while prerendering").
  await connection();

  const supabase = await criarClienteServidor();
  if (!supabase) {
    return process.env.NODE_ENV === "development" ? livrosExemploSite : null;
  }

  try {
    const { data, error } = await supabase
      // Vista pública (migration 20261219200000): só livros à venda, sem dados internos.
      // Funciona para visitantes sem login e para a equipe logada.
      .from("livros_vitrine")
      .select("*")
      .order("entrada", { ascending: false })
      .order("titulo", { ascending: true });

    if (error || !Array.isArray(data)) {
      console.error("[vitrine] falha ao ler o acervo:", error?.code, error?.message?.slice(0, 120));
      return null;
    }

    const registros = data as RegistroLivroBanco[];
    const hojeRef = new Date().toISOString().slice(0, 10);
    // Reserva que pode ter vencido: pede ao banco para soltar as de pedidos online não pagos. Roda depois
    // da resposta, sem atrasar a página, e no máximo a cada 5 minutos por servidor (a reserva à mão com data
    // passada continua no banco e não deve gerar uma chamada por visita).
    const agora = Date.now();
    const podeTerVencido = (ate: string) =>
      ate.length > 10 ? Date.parse(ate) <= agora : ate.slice(0, 10) <= hojeRef;
    if (
      agora - ultimaLiberacao > 5 * 60_000 &&
      registros.some((r) => r.situacao === "Reservado" && r.reserva_ate && podeTerVencido(r.reserva_ate))
    ) {
      ultimaLiberacao = agora;
      after(liberarReservasVencidas);
    }
    return registros.map((r) => bancoParaLivroSite(r, hojeRef));
  } catch (e) {
    console.error("[vitrine] falha ao ler o acervo:", String(e).slice(0, 200));
    return null;
  }
});
