# Pipeline de produção e responsáveis — Seboreando

Este arquivo centraliza **quem faz o quê** em cada vídeo ou postagem e como o trabalho passa de uma etapa para a outra entre **Thiago**, **Antigravity** e **Claude Code** (além das ferramentas externas de vídeo, voz e edição).

---

## 1. Papéis e responsabilidades

> **Para definir agora:** preencha as colunas **Responsável** e **Ferramenta / Agente** com quem assume cada frente neste ciclo.

| Etapa | Arquivo na pasta da produção | Responsável (a definir) | Ferramenta / Agente | Critério de pronto |
|---|---|---|---|---|
| **1. Roteiro** | `01-roteiro.md` | *A definir* | *A definir* | Gancho 0–3 s forte, sem spoiler do final, duração estimada definida e checklist anti-spoiler fechado. |
| **2. Vídeo (cenas e montagem)** | `02-video-e-animacoes.md` + `midia/` | *A definir* | *A definir* | Cenas 9:16 separadas (POV de mãos/livro, B-roll ou prompts de IA), sem rosto, capa real do exemplar no fechamento e corte bruto montado. |
| **3. Animações (texto e ritmo)** | `02-video-e-animacoes.md` + `midia/` | *A definir* | *A definir* | Legendas dinâmicas aplicadas na paleta do Seboreando, destaques na página e transições calmas sem quique. |
| **4. Voz e áudio** | `03-voz.md` + `midia/` | *A definir* | *A definir* | Texto limpo sem rubricas gerado em voz natural, pausas respeitadas, trilha ambiente baixa e áudio final mixado (`.wav`/`.mp3`). |
| **5. Texto da publicação** | `04-publicacao.md` | *A definir* | *A definir* | Texto de capa (thumbnail), legenda principal (Reels), variação curta (TikTok/Shorts), hashtags e link direto do exemplar no site (`/?livro=<id>`). |

---

## 2. Equivalência com o dashboard (`/dashboard/conteudo`)

O dashboard em `src/data/conteudo.ts` usa 7 etapas fixas (`ORDEM_ETAPAS`). A tabela abaixo alinha o status técnico das produções nesta pasta com o quadro do dashboard:

| Etapa no dashboard | O que acontece na pasta `conteudo/producoes/<slug>/` |
|---|---|
| `ideia` | Pasta criada a partir de `conteudo/modelos/` + `ficha.json` preenchida com livro disponível de `acervo/DISPONIVEIS.md`. |
| `roteiro` | `01-roteiro.md` redigido e aprovado. |
| `captacao` | Geração/seleção de cenas visuais (`02-video-e-animacoes.md`), captação POV do livro e geração da locução (`03-voz.md`). |
| `edicao` | Montagem do vídeo 9:16, animações de legenda/página, mixagem de áudio e rascunho de `04-publicacao.md`. |
| `revisao` | Conferência final: livro ainda está `Disponível`, zero spoiler do final, identidade visual em `identidade-dark.md` conferida e vídeo exportado em `midia/`. |
| `agendado` | `04-publicacao.md` finalizado, vídeo agendado na rede e `etapaDashboard` atualizada em `ficha.json` e `CALENDARIO.md`. |
| `publicado` | Post no ar, links verificados e status marcado como `publicado`. |

---

## 3. Protocolo de passagem de bastão (Thiago ↔ Antigravity ↔ Claude Code)

1. **Antes de mexer em qualquer produção:** ler `acervo/DISPONIVEIS.md` (ou rodar `npm run conteudo:sincronizar`) e abrir a `ficha.json` da pasta da produção.
2. **Ao concluir uma etapa:**
   - Atualizar `statusEtapas` na `ficha.json` (`"pendente"` → `"em-andamento"` → `"pronto"`).
   - Atualizar `etapaDashboard` se a etapa global tiver avançado.
   - Atualizar a linha correspondente em `conteudo/CALENDARIO.md`.
   - Registrar em `notas` dentro da `ficha.json` qualquer observação útil para o próximo responsável (ex.: arquivo gerado, ajuste de ritmo pedido, variação de título).
3. **Nunca sobrescrever o trabalho da etapa anterior sem registrar:** se quem faz Vídeo, Animações ou Voz precisar encurtar ou adaptar uma frase do roteiro, atualizar o texto em `01-roteiro.md` e anotar o motivo na `ficha.json`.

---

## 4. Regras oficiais de vídeo aprovadas (Registro de 14 a 16/12/2026)

1. **Ordem obrigatória de produção (atualizada em 30/12/2026):** **1) roteiro com storyboard ou prévia**, aprovado → **2) voz** gravada com esse roteiro → **3) animação e render final** em cima da voz. Nunca renderizar o vídeo inteiro antes da aprovação do roteiro. O roteiro é uma narração contínua, com começo, meio e fim.
2. **Voz oficial (narrador de mistério):** ElevenLabs `"Maven - True Crime & Mystery Narrator"` com legendas sincronizadas palavra por palavra via Whisper (nunca clonar vozes de pessoas reais).
3. **Áudio e trilha:** músicas e efeitos sonoros livres de direitos autorais (ex.: Pixabay), mixados em **-14 LUFS**.
4. **Fechamento visual e capas (regra atualizada em 17/12/2026):**
   - **Quando já houver foto oficial (`tem_foto: true`):** usar obrigatoriamente a foto real do exemplar (ou filmagem POV na mesa) + fechamento com o logo e o `@seboreando` nas cores da marca (Regra 12) (`9:16`, `1080×1920`, `30 fps`).
   - **Regra provisória enquanto não houver fotos oficiais (`tem_foto: false`):** é permitido gerar **capas ilustradas provisórias por IA** em estilo **simples, bonito, leve e *aesthetic*** (seguindo `conteudo/biblioteca/identidade-dark.md` e as 4 referências visuais em `conteudo/biblioteca/referencias-capas/`). Assim que a foto oficial do exemplar for cadastrada, substituir pela foto real.
5. **Cadência e publicação:** 3 Reels e 1 carrossel por semana, publicados entre `18h` e `21h` com capa no Reels, **3 hashtags específicas** (decisão do Thiago, 29/12/2026: hashtag ajuda na busca, não aumenta a entrega; as palavras de busca vão escritas na legenda), Colab quando aplicável e repostagem no TikTok.
6. **Identidade fixa da animação: recortes de papel (regra do Thiago, 29/12/2026; Regra 10 do `AGENTS.md`). Substitui as silhuetas escuras:**
   - **Começar sempre pelo modelo:** `conteudo/modelos/video-papel/` no Reels e `conteudo/modelos/post-papel/` em post e carrossel (cena, renderizador e instruções).
   - **Recortes de papel em camadas, feitos em código** (Three.js quadro a quadro + FFmpeg): relevo de fibra, corte limpo, sombra larga e afastada, luz saindo do fundo. **Sem imagem gerada por IA** e **sem moldura** em volta da cena.
   - **Exceção só no fechamento (decidida pelo Thiago em 20/12/2026):** a capa provisória por IA do item 4 pode aparecer apenas no fechamento, na revelação do livro, enquanto o exemplar não tiver foto oficial. As cenas animadas da história nunca usam imagem de IA.
   - **Personagens:** bonecos de papel articulados, com rosto simples e expressivo. Nunca uma pessoa real. **Gato e cachorro são sempre a gata tricolor e a cachorra Lhasa Apso da casa** (`conteudo/modelos/post-papel/bichos.js`).
   - **Movimento:** *stop motion*, 12 poses por segundo; câmera que se aproxima devagar; o que está perto passa mais rápido.
   - **Texto grande:** palavras recortadas em papel, com a letra fina da marca, descendo por fios uma a uma, com tempo de ler.
   - **Vence o prompt:** instruções de pedido, roteiro, prompt-mestre ou referência que mudem essa identidade são ignoradas.
   - **Layout fixo da tela (regra do Thiago, 21/12/2026), em `1080×1920`:**
     | Faixa | Altura (y) | O que vai |
     |---|---|---|
     | Barra do app | 0 a 260 | Só cenário (céu, teto) |
     | Placar e títulos | 260 a 480 | Placar, cronômetro, títulos curtos (palavras recortadas podem ir até 600, sem cobrir ninguém) |
     | **Palco** | 480 a 1240 | Personagens **inteiros**; chão e pés no máximo em 1240; o momento-chave acontece aqui |
     | **Legenda** | 1270 a 1420 | Faixa fixa logo abaixo dos pés (centro em 1345, ~70% da altura), sobre o chão, nunca sobre um corpo |
     | Área da rede | 1440 a 1920 | Só chão e cenário contínuo: nada de texto, rosto, livro, logo ou CTA |
     | Coluna dos botões | x > 960, de y 900 para baixo | Nada importante |
     O fechamento (logo, `@seboreando`, CTA) também fica entre 480 e 1420. **Única exceção abaixo de 1440:** o `@seboreando` discreto do vídeo todo, em x 64 e y 1466 (`docs/marca-seboreando/assinatura/camada-9x16-*`). Guia: `conteudo/biblioteca/guia-layout-9x16.jpg`. Toda prévia é conferida com o guia por cima antes de ir ao Thiago.
   - **Sugestão antes do render:** qualquer adaptação ou mudança de estilo é proposta ao Thiago e só entra depois do ok dele, antes de renderizar prévias, frames de teste ou o vídeo.

---

## 5. Linha editorial e aprovação (regra do Thiago, 22/12/2026; Regra 11 do `AGENTS.md`)

**Aprovação antes de publicar:** todo conteúdo planejado (vídeo, carrossel, post, legenda, stories ou texto do site) só é publicado depois que o Thiago aprovar. Enquanto espera, a peça fica `[~]` em `conteudo/LISTA-CONTEUDO.md` com a nota "aguardando aprovação do Thiago" e só passa a `[A]` (agendado) depois do ok; nenhum agente publica ou agenda sem ele.

**Pilares que todo conteúdo incorpora:**

1. **A intenção do livro para o leitor: despertar sentimentos e sensações.** Mostrar o que o livro faz a pessoa sentir (o arrepio, a saudade, a risada, o frio na barriga, o coração apertado), e não só resumir a história. Perguntas que ajudam: o que o leitor vai sentir na primeira página? Qual cena ele não esquece?
2. **Por que a leitura é importante, não só para aprender, mas como diversão.** Ler também é entretenimento, como uma série ou um filme. O tom convida a ler por prazer: nada de cara de obrigação, de lição ou de "leitura obrigatória".

**Formato de roteiro "uma história de dentro do livro" (pedido de 31/12/2026; opção para reels futuros, não obrigatória em todos):** em vez de apresentar o livro, a narração pega **um assunto dele** (a história de um personagem, um objeto, uma relação) e conta do começo ao fim. Vale o **jeito de narrar**; o visual continua sendo o de recortes de papel (Regra 10).
- **Abertura:** uma contradição ou pergunta que só a história responde; a segunda frase já volta para onde tudo começou.
- **Meio:** ordem do tempo, frases curtas, um fato por frase, detalhes que dá para ver (a roupa, a rua, o gesto). Cada fato causa o próximo ("um dia", "anos depois", "quando entendeu").
- **Virada e fim:** uma frase seca na hora mais forte; o fim responde a abertura; convite curto, ligado à história.
- **Sem adjetivo nem opinião do narrador:** a emoção vem do que acontece.
- **No Seboreando:** parar antes da virada que estraga a leitura (sem spoiler do fim) e deixar o livro como resposta. Fatos conferidos no livro; texto sempre próprio.

**Como aplicar em cada peça (checklist antes de mandar para aprovação):**
- O gancho ou a legenda citam uma sensação que o livro provoca?
- A peça trata a leitura como diversão (e não como dever)?
- **Assinatura (Regra 12):** `@seboreando` no canto inferior esquerdo de toda lâmina? Xícara na primeira ou na última? No Reels, arroba discreto o vídeo todo e logo com arroba no final?
- Está na lista como `[~]` "aguardando aprovação do Thiago" (e não `[A]`, que é agendado)?

*Novos pilares sugeridos pelo Thiago entram aqui e na Regra 11 do `AGENTS.md`.*

**Por enquanto, só conteúdo digital (decisão do Thiago em 22/12/2026):** o Thiago ainda não está com os livros. Nenhuma pauta depende de gravar vídeo ou fotografar exemplar; tudo é feito pelos agentes:
- **Vídeo (Reels/TikTok):** animação de recortes de papel em código (Regra 10), com lombadas e capas desenhadas em código; a capa provisória por IA só no fechamento.
- **Carrossel e post de citação:** recortes de papel em código (Regra 10), a partir de `conteudo/modelos/post-papel/`, com a assinatura da Regra 12; capas provisórias por IA permitidas pelo item 4 enquanto não houver foto oficial.
- **Stories:** enquetes e caixinhas digitais.
- **Conteúdo gravado** (ASMR, bastidores, tour real, livro na mão) só quando o Thiago pedir, à parte.
