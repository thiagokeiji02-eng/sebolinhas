"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Logo } from "@/components/Logo";
import { obterClienteNavegador } from "@/lib/supabase/cliente";
import { sanitizarDestino, supabaseConfigurado } from "@/lib/supabase/config";
import "./auth.css";

function traduzirErroAuth(mensagem: string, status?: number): string {
  const texto = mensagem.toLowerCase();
  if (status === 503 || status === 504 || texto.includes("fetch") || texto.includes("network") || texto.includes("timeout")) {
    return "O banco de dados está acordando. Aguarde alguns segundos e tente de novo.";
  }
  return "E-mail ou senha não conferem. Confira e tente de novo.";
}

export function FormularioEntrar() {
  const router = useRouter();
  const params = useSearchParams();
  const proximo = sanitizarDestino(params.get("proximo"), "/dashboard");
  const motivo = params.get("motivo");
  const erroLink = params.get("erro");

  const erroUrl =
    motivo === "sessao"
      ? "Sua sessão expirou. Entre de novo para continuar."
      : erroLink === "link"
        ? "Esse link não vale mais ou já foi usado. Peça um novo abaixo."
        : null;

  const [modo, setModo] = useState<"entrar" | "esqueci">("entrar");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(erroUrl);
  const [campoErro, setCampoErro] = useState<"email" | "senha" | null>(null);
  const [avisoReset, setAvisoReset] = useState<string | null>(null);

  const emailRef = useRef<HTMLInputElement>(null);
  const senhaRef = useRef<HTMLInputElement>(null);
  const ids = useId();
  const configurado = supabaseConfigurado();

  const enviarLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    setCampoErro(null);

    const emailLimpo = email.trim();
    if (!emailLimpo) {
      setErro("Preencha seu e-mail.");
      setCampoErro("email");
      emailRef.current?.focus();
      return;
    }
    if (!senha) {
      setErro("Digite sua senha.");
      setCampoErro("senha");
      senhaRef.current?.focus();
      return;
    }

    const supabase = obterClienteNavegador();
    if (!supabase) {
      setErro("O acesso ainda não foi configurado neste ambiente.");
      return;
    }

    setEnviando(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: emailLimpo,
        password: senha,
      });
      if (error) {
        setErro(traduzirErroAuth(error.message, error.status));
        setCampoErro("senha");
        setSenha("");
        requestAnimationFrame(() => senhaRef.current?.focus());
        return;
      }
      router.replace(proximo);
      router.refresh();
    } catch {
      setErro("O banco de dados está acordando. Aguarde alguns segundos e tente de novo.");
    } finally {
      setEnviando(false);
    }
  };

  const enviarReset = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    setAvisoReset(null);
    setCampoErro(null);

    const emailLimpo = email.trim();
    if (!emailLimpo) {
      setErro("Preencha seu e-mail.");
      setCampoErro("email");
      emailRef.current?.focus();
      return;
    }

    const supabase = obterClienteNavegador();
    if (!supabase) {
      setErro("O acesso ainda não foi configurado neste ambiente.");
      return;
    }

    setEnviando(true);
    try {
      const redirectTo = `${window.location.origin}/auth/confirmar?proximo=/auth/redefinir`;
      await supabase.auth.resetPasswordForEmail(emailLimpo, { redirectTo });
      setAvisoReset("Se esse e-mail estiver cadastrado, enviamos um link para redefinir sua senha.");
    } catch {
      setErro("O banco de dados está acordando. Aguarde alguns segundos e tente de novo.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="entrar-tela">
      <section className="entrar-cartao" aria-labelledby={`${ids}-titulo`}>
        <div className="entrar-topo">
          <div className="entrar-logo">
            <Logo className="text-[28px]" />
          </div>
          <h1 id={`${ids}-titulo`} className="entrar-titulo">
            {modo === "entrar" ? "Entrar no painel" : "Redefinir senha"}
          </h1>
          <p className="entrar-subtitulo">
            {modo === "entrar"
              ? "Área reservada para a equipe do sebolinhas."
              : "Informe seu e-mail para receber o link de troca de senha."}
          </p>
        </div>

        {!configurado && (
          <p className="entrar-aviso entrar-aviso--alerta" role="status">
            Variáveis de acesso não configuradas. Preencha o `.env.local` para ativar o login.
          </p>
        )}

        {erro && (
          <p className="entrar-erro" role="alert">
            {erro}
          </p>
        )}

        {avisoReset && (
          <p className="entrar-aviso" role="status">
            {avisoReset}
          </p>
        )}

        {modo === "entrar" ? (
          <form className="entrar-form" onSubmit={enviarLogin} noValidate>
            <div className="entrar-campo">
              <label htmlFor={`${ids}-email`}>E-mail</label>
              <input
                ref={emailRef}
                id={`${ids}-email`}
                name="email"
                type="email"
                autoComplete="email"
                className="entrar-input"
                placeholder="voce@sebolinhas.com.br"
                value={email}
                aria-invalid={campoErro === "email" ? "true" : undefined}
                onChange={(e) => setEmail(e.target.value)}
                disabled={enviando}
              />
            </div>

            <div className="entrar-campo">
              <label htmlFor={`${ids}-senha`}>Senha</label>
              <div className="entrar-senha-caixa">
                <input
                  ref={senhaRef}
                  id={`${ids}-senha`}
                  name="password"
                  type={mostrarSenha ? "text" : "password"}
                  autoComplete="current-password"
                  className="entrar-input"
                  placeholder="Digite sua senha"
                  value={senha}
                  aria-invalid={campoErro === "senha" ? "true" : undefined}
                  onChange={(e) => setSenha(e.target.value)}
                  disabled={enviando}
                />
                <button
                  type="button"
                  className="entrar-olho"
                  onClick={() => setMostrarSenha((v) => !v)}
                  aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={mostrarSenha}
                >
                  {mostrarSenha ? (
                    <EyeOff size={18} strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <Eye size={18} strokeWidth={1.75} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="entrar-botao"
              disabled={enviando}
              aria-busy={enviando ? "true" : undefined}
            >
              {enviando ? "Entrando..." : "Entrar"}
            </button>
          </form>
        ) : (
          <form className="entrar-form" onSubmit={enviarReset} noValidate>
            <div className="entrar-campo">
              <label htmlFor={`${ids}-email-reset`}>E-mail</label>
              <input
                ref={emailRef}
                id={`${ids}-email-reset`}
                name="email"
                type="email"
                autoComplete="email"
                className="entrar-input"
                placeholder="voce@sebolinhas.com.br"
                value={email}
                aria-invalid={campoErro === "email" ? "true" : undefined}
                onChange={(e) => setEmail(e.target.value)}
                disabled={enviando}
              />
            </div>

            <button
              type="submit"
              className="entrar-botao"
              disabled={enviando}
              aria-busy={enviando ? "true" : undefined}
            >
              {enviando ? "Enviando..." : "Enviar link"}
            </button>
          </form>
        )}

        <div className="entrar-rodape">
          {modo === "entrar" ? (
            <button
              type="button"
              className="entrar-link"
              onClick={() => {
                setModo("esqueci");
                setErro(null);
                setAvisoReset(null);
                setCampoErro(null);
              }}
            >
              Esqueci minha senha
            </button>
          ) : (
            <button
              type="button"
              className="entrar-link"
              onClick={() => {
                setModo("entrar");
                setErro(null);
                setAvisoReset(null);
                setCampoErro(null);
              }}
            >
              <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
              Voltar para entrar
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
