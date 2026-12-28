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

// Respostas do pedido de link. Nenhuma diz se o e-mail tem conta: toda resposta do servidor de
// login, de sucesso ou de erro, vira o mesmo texto. Só a falta de conexão e a espera de um
// minuto, que não dependem da conta, têm texto próprio.
const LINK_PEDIDO =
  "Se esse e-mail estiver cadastrado, enviamos um link para redefinir sua senha. Se não chegar em alguns minutos, confira o spam e peça de novo.";
const LINK_SEM_REDE = "Não consegui me conectar. Confira sua internet e tente de novo.";
const LINK_ESPERE = "Ainda não dá para pedir outro link. Espere um minuto e tente de novo.";

// Último pedido de link nesta aba. Fica no sessionStorage para a espera valer depois de recarregar.
const CHAVE_PEDIDO = "sebolinhas:pedido-link:v1";
type PedidoLink = { email: string; em: number };

function lerUltimoPedido(): PedidoLink | null {
  try {
    const salvo = JSON.parse(sessionStorage.getItem(CHAVE_PEDIDO) ?? "null");
    return typeof salvo?.email === "string" && typeof salvo?.em === "number" ? salvo : null;
  } catch {
    return null;
  }
}

function gravarUltimoPedido(pedido: PedidoLink) {
  try {
    sessionStorage.setItem(CHAVE_PEDIDO, JSON.stringify(pedido));
  } catch {
    // Sem armazenamento (navegação privada, por exemplo): a espera vale até recarregar.
  }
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
  const ultimoPedido = useRef<PedidoLink>({ email: "", em: 0 });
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
    if (enviando) return;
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

    // Formato algo@algo.dominio antes de pedir o link.
    if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(emailLimpo)) {
      setErro("Confira o e-mail. Ele precisa ser como nome@exemplo.com.");
      setCampoErro("email");
      emailRef.current?.focus();
      return;
    }

    // Um pedido por minuto para o mesmo e-mail.
    const chave = emailLimpo.toLowerCase();
    const ultimo = lerUltimoPedido() ?? ultimoPedido.current;
    if (ultimo.email === chave && Date.now() - ultimo.em < 60_000) {
      setErro(LINK_ESPERE);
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
      const { error } = await supabase.auth.resetPasswordForEmail(emailLimpo, { redirectTo });
      if (error?.status === 0) {
        // Status 0 é o pedido que nem chegou ao servidor: dá para tentar de novo na hora.
        setErro(LINK_SEM_REDE);
        return;
      }
      const pedido = { email: chave, em: Date.now() };
      ultimoPedido.current = pedido;
      gravarUltimoPedido(pedido);
      setAvisoReset(LINK_PEDIDO);
    } catch {
      setErro(LINK_SEM_REDE);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="entrar-tela">
      <section className="entrar-cartao" aria-labelledby={`${ids}-titulo`}>
        <div className="entrar-topo">
          <div className="entrar-logo">
            <Logo versao="cor" pequeno className="h-9" />
          </div>
          <h1 id={`${ids}-titulo`} className="entrar-titulo">
            {modo === "entrar" ? "Entrar no painel" : "Redefinir senha"}
          </h1>
          <p className="entrar-subtitulo">
            {modo === "entrar"
              ? "Área reservada para a equipe do Seboreando."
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
                placeholder="voce@seboreando.com.br"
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
                placeholder="voce@seboreando.com.br"
                value={email}
                aria-invalid={campoErro === "email" ? "true" : undefined}
                onChange={(e) => setEmail(e.target.value)}
                readOnly={enviando}
              />
            </div>

            {/* Sem disabled: se o envio falhar, o foco continua aqui para tentar de novo. */}
            <button
              type="submit"
              className="entrar-botao"
              aria-disabled={enviando}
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
