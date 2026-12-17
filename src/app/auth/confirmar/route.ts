import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { sanitizarDestino } from "@/lib/supabase/config";
import { criarClienteServidor } from "@/lib/supabase/servidor";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const tipo = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const destinoPadrao = tipo === "recovery" || tipo === "invite" ? "/auth/redefinir" : "/dashboard";
  const proximo = sanitizarDestino(searchParams.get("proximo"), destinoPadrao);

  const supabase = await criarClienteServidor();
  if (!supabase) {
    return NextResponse.redirect(new URL("/entrar", request.url));
  }

  if (tokenHash && tipo) {
    const { error } = await supabase.auth.verifyOtp({
      type: tipo,
      token_hash: tokenHash,
    });
    if (!error) {
      return NextResponse.redirect(new URL(proximo, request.url));
    }
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(proximo, request.url));
    }
  }

  return NextResponse.redirect(new URL("/entrar?erro=link", request.url));
}
