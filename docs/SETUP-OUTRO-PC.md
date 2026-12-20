# Configuração em outro computador — sebolinhas

Guia para abrir o projeto no **PC da esposa** (ou em qualquer computador novo) e deixar **Claude Code** e ferramentas locais prontos para desenvolver o site/dashboard e produzir vídeos e conteúdos.

---

## 1. O que já vem pronto no `git clone`

Ao clonar o repositório privado e entrar na branch `marca-sebolinhas`, **tudo isto já vem sincronizado automaticamente**:

- **Código completo do site e do dashboard** (`src/`, `public/`, `scripts/`, `package.json`, `tsconfig.json`, `eslint.config.mjs`).
- **Regras e documentação compartilhada** (`AGENTS.md`, `CLAUDE.md`, `.agents/rules/`, `docs/STATUS.md`, `docs/ARQUITETURA.md`).
- **Pasta completa de criação de conteúdo** (`conteudo/`, com `LISTA-CONTEUDO.md`, `PIPELINE.md`, `CALENDARIO.md`, `modelos/`, `biblioteca/` e `acervo/`).
- **Todas as 66 skills do projeto** dentro de `.claude/skills/` *(não precisa instalar essas skills à mão; o Claude Code já as lê diretamente desta pasta quando aberto em `c:\Projetos\Sebo`)*.

---

## 2. Checklist de verificação para o Claude Code (PC Esposa)

Quando o **Claude Code** abrir `c:\Projetos\Sebo` pela primeira vez no outro PC, ele deve verificar o ambiente em duas camadas:

### Camada A — Obrigatória (site, dashboard, Git e sincronização de conteúdo)

1. **Git for Windows** (`git --version`)
   - Configurar autoria local do PC dela:
     ```powershell
     git config user.name "Nome dela"
     git config user.email "email-dela@exemplo.com"
     ```
2. **Node.js 20+ (LTS)** (`node -v` e `npm -v`)
   - Instalar dependências do projeto na raiz:
     ```powershell
     npm install
     ```
3. **Arquivo `.env.local` (copiado manualmente do PC do Thiago — nunca sobe no GitHub)**
   - Deve conter as chaves públicas do Supabase e WhatsApp (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_WHATSAPP_LOJA`).
   - Adicionar o login **dela** no dashboard para rodar `npm run conteudo:sincronizar` e `npm run conteudo:vigiar`:
     ```dotenv
     SUPABASE_SYNC_EMAIL=<email-dela-do-dashboard>
     SUPABASE_SYNC_PASSWORD=<senha-dela-do-dashboard>
     ```
4. **Identificação do agente (Regra 8 do `AGENTS.md`):**
   - Neste computador, assinar e travar pautas em `conteudo/LISTA-CONTEUDO.md` sempre como **`Claude Code (PC Esposa)`**.

### Camada B — Somente se este PC for produzir/renderizar vídeos e áudio

| Ferramenta | Comando de checagem | Para quais skills / tarefas é necessária | Obrigatória aqui? |
|---|---|---|---|
| **FFmpeg** | `ffmpeg -version` | `video-editing`, `entregar-video`, `novo-video`, `earshot`, `remotion-*`, mixagem `-14 LUFS` (regra oficial em `conteudo/PIPELINE.md`). | Sim, para editar/renderizar vídeo |
| **Python 3 + Whisper** | `python --version` e `whisper --help` | Legendas sincronizadas palavra por palavra (`whisper`, regra oficial da Seção 4 de `conteudo/PIPELINE.md`). | Sim, para legendar narrações |
| **Chave ElevenLabs (local)** | Variável local / conta | Voz oficial `"Maven - True Crime & Mystery Narrator"` (Seção 4 de `conteudo/PIPELINE.md`). Nunca salvar a chave no Git. | Sim, para gerar voz oficial |
| **Remotion / Hyperframes** | `npx` (via Node.js) | Skills `remotion-*` e `hyperframes*`. Instaladas sob demanda dentro do projeto de renderização. | Sob demanda |
| **VoiceStudio** | `http://localhost:3900/health` | Skill `voicestudio` (geração local de fala/transcrição). | Opcional |
| **ComfyUI** | Servidor local + GPU | Skill `comfyui` (geração local de imagens/cenas por fluxo). | Opcional |
| **DaVinci Resolve** | Aplicativo instalado | Skill `davinci-free-plugin` (edição e plugins no DaVinci). | Opcional |

> **Atenção sobre caminhos locais nas skills `novo-video` e `entregar-video`:** essas duas skills mencionam a pasta `C:\Users\thiag\Videos\Estudio` (que existe apenas no PC do Thiago). No PC da esposa, o Claude Code deve organizar roteiros e projetos dentro de `conteudo/producoes/<slug>/` neste próprio repositório (seguindo `conteudo/PIPELINE.md` e `conteudo/LISTA-CONTEUDO.md`), ou usar a pasta local de mídias desta máquina apenas para arquivos pesados.

---

## 3. Inventário das 66 skills incluídas em `.claude/skills/`

Todas já estão copiadas dentro do projeto e versionadas para sincronizar via `git pull`:

### Vídeo, roteiro, áudio e animação (42 skills)
- Fluxo de estúdio e edição: `novo-video`, `entregar-video`, `nova-referencia`, `video-editing`, `media-use`, `reverse-any-video`, `davinci-free-plugin`, `comfyui`, `slack-gif-creator`
- Voz, som e mixagem: `voicestudio`, `earshot`, `real-sfx`, `real-sound`, `openverse-sfx`
- Animação e ritmo: `motion-design`, `animate`, `animation-performance`, `animation-vocabulary`, `choreograph`, `cinetic`, `find-animation-opportunities`, `improve-animations`, `remove-animations`, `review-animations`, `synced`
- Hyperframes: `hyperframes`, `hyperframes-cli`, `hyperframes-registry`
- Remotion: `remotion-best-practices`, `remotion-captions`, `remotion-create`, `remotion-docs`, `remotion-elements`, `remotion-interactivity`, `remotion-license`, `remotion-maps`, `remotion-markup`, `remotion-multimedia`, `remotion-render`, `remotion-saas`, `remotion-studio`, `remotion-upgrade`

### Conteúdo, marca e documentação (6 skills)
- `content-engine`, `brand-voice`, `doc-coauthoring`, `learn`, `price-hunter`, `find-skills`

### Design, UI e engenharia — site e dashboard (18 skills)
- `frontend-design`, `anatomy`, `canvas-design`, `design-system`, `design-taste-frontend`, `emil-design-eng`, `graphify`, `hallmark`, `impeccable`, `no-ai-design-slop`, `reverse-engineer-anything`, `style-sampling`, `ui-animation`, `ui-styling`, `ui-ux-pro-max`, `unslop`, `unslop-ui`, `web-design-guidelines`

---

## 4. Passo a passo para clonar e começar no PC dela

1. Instalar **Git for Windows** e **Node.js (LTS)**.
2. Rodar no PowerShell:
   ```powershell
   git config --global core.longpaths true   # sem isto o clone falha: caminhos de .claude/skills/ passam do limite do Windows
   git clone https://github.com/thiagokeiji02-eng/sebolinhas.git c:\Projetos\Sebo
   cd c:\Projetos\Sebo
   git checkout marca-sebolinhas
   npm install
   ```
3. Copiar o `.env.local` do PC do Thiago para `c:\Projetos\Sebo\.env.local` (preenchendo `SUPABASE_SYNC_EMAIL` e `SUPABASE_SYNC_PASSWORD` dela).
4. Rodar `npm run conteudo:sincronizar` para confirmar que puxou o Dashboard ao vivo.
5. Abrir o Claude Code dentro de `c:\Projetos\Sebo` e pedir para ele verificar este `docs/SETUP-OUTRO-PC.md` (ele identifica automaticamente o que já está pronto e o que falta instalar localmente para vídeo/áudio).
