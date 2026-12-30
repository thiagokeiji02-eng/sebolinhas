import { NextResponse, type NextRequest } from "next/server";
import { atualizarSessao } from "@/lib/supabase/proxy";

/** Páginas que abriam o livro numa janela, com "?livro=<código>" no endereço. */
const PAGINAS_COM_FICHA = new Set(["/", "/acervo"]);

/**
 * Endereço com "%" solto ou cortado ("/livro/100%-amor-L069") faz o Next responder com erro 500 antes de chegar à
 * página. Tira só o que está quebrado. Devolve null quando o endereço está certo.
 */
function consertarEndereco(pathname: string): string | null {
  const legivel = (s: string) => {
    try {
      decodeURIComponent(s);
      return true;
    } catch {
      return false;
    }
  };
  if (legivel(pathname)) return null;
  const semSolto = pathname.replace(/%(?![0-9a-f]{2})/gi, "");
  return legivel(semSolto) ? semSolto : semSolto.replace(/%[0-9a-f]{2}/gi, "");
}

export async function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const certo = consertarEndereco(pathname);
  // Começa com uma barra só: "//outro-site" seria um endereço de fora.
  if (certo !== null) return NextResponse.redirect(new URL(certo.replace(/^\/+/, "/") + search, request.nextUrl.origin), 308);

  // Links antigos de livro (já mandados em conversas e posts) levam à página dele.
  const livro = PAGINAS_COM_FICHA.has(pathname) ? searchParams.get("livro")?.trim() : "";
  if (livro) return NextResponse.redirect(new URL(`/livro/${encodeURIComponent(livro)}`, request.url), 308);

  return atualizarSessao(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?)$).*)",
  ],
};
