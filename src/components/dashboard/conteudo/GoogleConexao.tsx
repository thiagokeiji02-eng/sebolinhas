"use client";

import { useCallback, useRef, useState } from "react";
import { CalendarDays, CalendarSync, Eye, EyeOff, LogOut, RefreshCw } from "lucide-react";
import { Flutuante } from "./Flutuante";
import { CLIENT_ID, google, useGoogle } from "./google";
import { useHoje } from "./datas";

/** Botão "Conectar Google Agenda": instruções (sem configuração), login, ou menu de sincronização. */
export function GoogleConexao() {
  const g = useGoogle();
  const hoje = useHoje();
  const [aberto, setAberto] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  const fechar = useCallback(() => setAberto(false), []);

  const rotulo = !CLIENT_ID ? "Conectar Google Agenda" : g.conectado ? "Google Agenda" : g.carregando ? "Conectando…" : "Conectar Google Agenda";

  return (
    <>
      <button
        ref={botao}
        type="button"
        className="botao botao--secundario ct-google"
        data-conectado={g.conectado || undefined}
        aria-haspopup={!CLIENT_ID || g.conectado ? "dialog" : undefined}
        aria-expanded={!CLIENT_ID || g.conectado ? aberto : undefined}
        disabled={!!CLIENT_ID && !g.conectado && g.carregando}
        onClick={() => {
          if (CLIENT_ID && !g.conectado) google.conectar();
          else setAberto((a) => !a);
        }}
      >
        {g.conectado ? (
          <CalendarSync size={20} strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <CalendarDays size={20} strokeWidth={1.75} aria-hidden="true" />
        )}
        {rotulo}
        {g.conectado && <span className="ct-google__ponto" aria-label="conectado" role="img" />}
      </button>

      <Flutuante aberto={aberto} aoFechar={fechar} ancora={botao} rotulo="Google Agenda" largura={!CLIENT_ID ? 400 : 280} papel="dialog" alinhar="fim">
        {!CLIENT_ID ? (
          <div className="ct-instrucoes">
            <p className="ct-instrucoes__titulo">Falta configurar a conexão</p>
            <p>
              Enquanto isso, cada postagem já tem <strong>Adicionar ao Google Agenda</strong> e dá para exportar tudo em <strong>.ics</strong>.
              Para sincronizar de verdade:
            </p>
            <ol>
              <li>
                No <strong>Google Cloud Console</strong>, crie um projeto (ou use um existente) e ative a <strong>Google Calendar API</strong>.
              </li>
              <li>
                Em <em>Tela de consentimento OAuth</em>, configure o app e adicione seu e-mail como usuário de teste.
              </li>
              <li>
                Em <em>Credenciais</em>, crie um <strong>ID do cliente OAuth</strong> do tipo <strong>Aplicativo da Web</strong>, com a origem
                autorizada <code>http://localhost:3000</code> (e o endereço do site publicado, quando houver).
              </li>
              <li>
                Copie o ID do cliente para o arquivo <code>.env.local</code> na raiz do projeto:
                <pre>NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu-id.apps.googleusercontent.com</pre>
              </li>
              <li>Reinicie o <code>npm run dev</code>. Não precisa de chave secreta: o login acontece no navegador.</li>
            </ol>
            <a
              className="botao botao--secundario botao--p"
              href="https://console.cloud.google.com/apis/credentials"
              target="_blank"
              rel="noopener noreferrer"
              data-foco-inicial
            >
              Abrir o Google Cloud Console
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </div>
        ) : (
          <div className="ct-menu">
            <p className="ct-menu__grupo">
              Agenda principal{g.ultimaSinc ? ` · sincronizada às ${g.ultimaSinc}` : ""}
            </p>
            <button type="button" role="menuitem" className="ct-menu__item" disabled={g.carregando} onClick={() => google.sincronizarTudo(hoje)}>
              <RefreshCw size={16} strokeWidth={1.75} aria-hidden="true" />
              {g.carregando ? "Sincronizando…" : "Enviar todas as postagens"}
            </button>
            <button type="button" role="menuitem" className="ct-menu__item" disabled={g.carregando} onClick={() => google.tentar(google.listarEventos)}>
              <CalendarDays size={16} strokeWidth={1.75} aria-hidden="true" />
              Atualizar eventos do Google
            </button>
            <button type="button" role="menuitemcheckbox" aria-checked={g.camada} className="ct-menu__item" onClick={google.alternarCamada}>
              {g.camada ? <Eye size={16} strokeWidth={1.75} aria-hidden="true" /> : <EyeOff size={16} strokeWidth={1.75} aria-hidden="true" />}
              Mostrar eventos no calendário ({g.eventos.length})
            </button>
            <div className="ct-menu__divisor" role="separator" />
            <button
              type="button"
              role="menuitem"
              className="ct-menu__item"
              onClick={() => {
                google.desconectar();
                fechar();
              }}
            >
              <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
              Desconectar
            </button>
            {g.erro && (
              <p className="ct-erro" role="alert">
                {g.erro}
              </p>
            )}
          </div>
        )}
      </Flutuante>
    </>
  );
}
