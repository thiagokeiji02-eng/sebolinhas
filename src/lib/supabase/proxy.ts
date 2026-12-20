import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { obterConfigSupabase, sanitizarDestino, supabaseConfigurado } from "./config";

// Decisão do Thiago (19/12/2026): a loja (/, /acervo e o resto do site) é aberta a qualquer visitante.
// Só o dashboard exige login. Os livros públicos vêm da vista livros_vitrine (sem dados internos).
const ROTAS_PROTEGIDAS = ["/dashboard"];

function ehRotaProtegida(pathname: string): boolean {
  return ROTAS_PROTEGIDAS.some((prefixo) => pathname === prefixo || pathname.startsWith(`${prefixo}/`));
}

function copiarCookies(origem: NextResponse, destino: NextResponse) {
  origem.cookies.getAll().forEach((c) => {
    destino.cookies.set(c);
  });
}

export async function atualizarSessao(request: NextRequest) {
  if (!supabaseConfigurado()) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });
  const { url, chave } = obterConfigSupabase();

  const supabase = createServerClient(url, chave, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesParaDefinir, headers) {
        cookiesParaDefinir.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesParaDefinir.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([chaveHeader, valor]) =>
          supabaseResponse.headers.set(chaveHeader, valor),
        );
      },
    },
  });

  // Nunca inserir código entre createServerClient e getClaims() (doc oficial @supabase/ssr).
  const { data } = await supabase.auth.getClaims();
  const autenticado = Boolean(data?.claims?.sub);
  const { pathname, search } = request.nextUrl;

  if (!autenticado && ehRotaProtegida(pathname)) {
    const destinoLogin = request.nextUrl.clone();
    destinoLogin.pathname = "/entrar";
    destinoLogin.search = "";
    const proximo = sanitizarDestino(`${pathname}${search}`, "/dashboard");
    if (proximo && proximo !== "/entrar") {
      destinoLogin.searchParams.set("proximo", proximo);
    }
    const redirecionar = NextResponse.redirect(destinoLogin);
    copiarCookies(supabaseResponse, redirecionar);
    return redirecionar;
  }

  if (autenticado && pathname === "/entrar") {
    const proximo = sanitizarDestino(request.nextUrl.searchParams.get("proximo"), "/dashboard");
    const redirecionar = NextResponse.redirect(new URL(proximo, request.url));
    copiarCookies(supabaseResponse, redirecionar);
    return redirecionar;
  }

  return supabaseResponse;
}
