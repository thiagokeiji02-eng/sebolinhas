"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Logo } from "@/components/Logo";
import { obterClienteNavegador } from "@/lib/supabase/cliente";
import "./auth.css";

export function FormularioRedefinir() {
  const router = useRouter();
  const ids = useId();
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mostrarNova, setMostrarNova] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState(false);
  const novaRef = useRef<HTMLInputElement>(null);
  const confirmarRef = useRef<HTMLInputElement>(null);

  const aoSalvar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (novaSenha.length < 8) {
      setErro("Escolha uma senha com pelo menos 8 caracteres.");
      novaRef.current?.focus();
      return;
    }
    if (novaSenha !== confirmar) {
      setErro("As duas senhas precisam ser iguais.");
      confirmarRef.current?.focus();
      return;
    }

    const supabase = obterClienteNavegador();
    if (!supabase) {
      setErro("O acesso ainda não foi configurado neste ambiente.");
      return;
    }

    setSalvando(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: novaSenha });
      if (error) {
        setErro("Não consegui salvar a senha. Abra o link do e-mail de novo ou peça outro.");
        return;
      }
      setSucesso(true);
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setErro("O banco de dados está acordando. Aguarde alguns segundos e tente de novo.");
    } finally {
      setSalvando(false);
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
            Definir nova senha
          </h1>
          <p className="entrar-subtitulo">
            Escolha uma senha segura para acessar o painel e o acervo do Seboreando.
          </p>
        </div>

        {erro && (
          <p className="entrar-erro" role="alert">
            {erro}
          </p>
        )}

        {sucesso && (
          <p className="entrar-aviso" role="status">
            Senha salva. Abrindo o painel...
          </p>
        )}

        <form className="entrar-form" onSubmit={aoSalvar} noValidate>
          <div className="entrar-campo">
            <label htmlFor={`${ids}-nova`}>Nova senha</label>
            <div className="entrar-senha-caixa">
              <input
                ref={novaRef}
                id={`${ids}-nova`}
                type={mostrarNova ? "text" : "password"}
                autoComplete="new-password"
                className="entrar-input"
                placeholder="Pelo menos 8 caracteres"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                disabled={salvando}
              />
              <button
                type="button"
                className="entrar-olho"
                onClick={() => setMostrarNova((v) => !v)}
                aria-label={mostrarNova ? "Ocultar nova senha" : "Mostrar nova senha"}
                aria-pressed={mostrarNova}
              >
                {mostrarNova ? (
                  <EyeOff size={18} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Eye size={18} strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="entrar-campo">
            <label htmlFor={`${ids}-confirmar`}>Confirmar senha</label>
            <div className="entrar-senha-caixa">
              <input
                ref={confirmarRef}
                id={`${ids}-confirmar`}
                type={mostrarConfirmar ? "text" : "password"}
                autoComplete="new-password"
                className="entrar-input"
                placeholder="Repita a senha"
                value={confirmar}
                onChange={(e) => setConfirmar(e.target.value)}
                disabled={salvando}
              />
              <button
                type="button"
                className="entrar-olho"
                onClick={() => setMostrarConfirmar((v) => !v)}
                aria-label={mostrarConfirmar ? "Ocultar confirmação de senha" : "Mostrar confirmação de senha"}
                aria-pressed={mostrarConfirmar}
              >
                {mostrarConfirmar ? (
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
            disabled={salvando}
            aria-busy={salvando ? "true" : undefined}
          >
            {salvando ? "Salvando..." : "Salvar nova senha"}
          </button>
        </form>

        <div className="entrar-rodape">
          <Link href="/entrar" className="entrar-link">
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            Voltar para entrar
          </Link>
        </div>
      </section>
    </main>
  );
}
