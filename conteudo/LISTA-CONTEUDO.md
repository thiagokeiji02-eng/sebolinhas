# Lista de conteúdo e passagem de bastão — Seboreando

Última atualização: **31/12/2026**, por **Claude Code (nuvem)**.

**Regra (AGENTS.md, regra 8):** leia este arquivo ao começar e atualize-o ao assumir ou encerrar qualquer trabalho de conteúdo. Este é o **único** arquivo de fila e controle de conteúdo entre todos os agentes e computadores.

---

## Protocolo rápido (3 agentes em 2 PCs)

- **Identificadores obrigatórios (Agente + PC):**
  - `Antigravity (PC Thiago)`
  - `Claude Code (PC Thiago)`
  - `Claude Code (PC Esposa)`
  - `Thiago` / `Esposa` *(para edição manual)*
- **Legenda de status:**
  - `[ ]` Livre / pendente
  - `[~]` Em andamento *(obrigatório indicar `Agente (PC)` e pasta/arquivos em edição — nenhum outro agente/PC mexe nesse item)*
  - `[A]` Agendado *(pronto para publicar na data e hora)*
  - `[x]` Publicado / concluído *(com data e `Agente (PC)`)*
  - `[!]` Bloqueado por pendência *(preço, foto real, lombada a conferir ou livro reservado/vendido)*
- **Sincronização entre Dashboard (Supabase) e os 2 PCs:**
  1. **Fonte de verdade do que vai ao ar:** o **Dashboard (`/dashboard/conteudo` no Supabase)** manda nas datas, livros escolhidos, etapa, responsável, legenda, blocos e checklist das postagens cadastradas.
  2. **Ao começar:** rode `git pull --rebase` *(quando o remoto `origin` estiver conectado)* e **sincronize com o Dashboard** rodando `npm run conteudo:sincronizar` (ou via `supabase_mcp` → `node scripts/sincronizar-dashboard-conteudo.mjs --entrada <arquivo>`). Opcionalmente, mantenha `npm run conteudo:vigiar` aberto no PC para atualizar este arquivo em tempo real sempre que editar algo no painel.
  3. **Ao assumir uma pauta:** marque como `[~]` com seu `Agente (PC)` e a pasta em `conteudo/producoes/`, preencha a seção **"1. Em andamento agora"** e faça `git add conteudo/` + commit em português + `git push` para travar a pauta no outro PC.
  4. **Ao encerrar (mesmo pela metade):** atualize o status do item, adicione uma linha no **"5. Registro rápido de atualizações"**, faça commit/push apenas de `conteudo/` e termine a resposta com: `conteudo/LISTA-CONTEUDO.md atualizado`.
  5. **Conflito no pull:** nunca apague o que o outro PC/agente escreveu e nunca use `git reset`, `checkout` ou `push --force`; mescle mantendo as alterações dos dois computadores.

---

## 1. Em andamento agora (trava ativa entre PCs)

| ID | Título | Livro(s) | Quem está fazendo (Agente + PC) | Pasta / Arquivos em edição | Última atualização |
|---|---|---|---|---|---|
| `p-2026-12-22-nostalgia-2012` | Estante de 2012: sagas sobrenaturais (vídeo 9:16) | `L028`, `L033`, `L037`, `L047`, `L046` | Claude Code (PC Thiago) | `conteudo/producoes/2026-12-22_estante-de-2012_reels/` | 22/12/2026 |
| *(sem ID no Dashboard)* | O Natal é uma época mágica. E eu descobri isso num livro. (carrossel, 9 lâminas) — `[x]` **publicado pelo Thiago** (informado em 24/12/2026) | `L002` | Claude Code (nuvem) | `conteudo/producoes/2026-12-24_natal-cacador-de-pipas-carrossel/` | 24/12/2026 |
| `p-2026-12-24-asmr-natal` | Feliz Natal: o presente que coloriu o mundo (vídeo 9:16) — `[A]` **aprovado pelo Thiago, publicar hoje, 24/12, às 19h** (papel recortado) | — | Claude Code (nuvem) | `conteudo/producoes/2026-12-24_feliz-natal-livro-colorido_reels/` | 24/12/2026 |
| `p-2026-12-26-livro-x-filme-sparks` | Livro × filme: Diário de uma Paixão e Um Amor para Recordar (vídeo 9:16) — `[A]` **aprovado pelo Thiago em 25/12 para 26/12 às 19h**: só Diário de uma Paixão (sai o `L021`), vídeo narrado de 57 s, versão com a trilha; o Thiago publica | `L014`, `L021` | Claude Code (nuvem) | `conteudo/producoes/2026-12-26_livro-x-filme-sparks_reels/` | 25/12/2026 |
| `p-2026-12-27-carrossel-praia` | Parece drama. É comédia. (Marian Keyes) — `[~]` **Reel animado, versão 3 pronta; a voz será trocada (Thiago grava no ElevenLabs e envia os áudios)**, para 27/12 às 19h (sai o `L071`, que é de outro autor) | `L004`, `L005`, `L088`, `L081` | Claude Code (nuvem) | `conteudo/producoes/2026-12-27_marian-keyes_reels/` (carrossel de base em `2026-12-27_marian-keyes-carrossel/`) |
| *(sem ID no Dashboard)* | Apresentação do Seboreando: "não siga este perfil." (carrossel, 7 lâminas) — `[A]` **aprovado pelo Thiago, publicar hoje, 29/12, às 19h**; legenda pronta; o Thiago publica | — | Claude Code (nuvem) | `conteudo/producoes/2026-12-29_apresentacao-seboreando-carrossel/` | 29/12/2026 |
| *(sem ID no Dashboard)* | "abri um sebo." (carrossel de 6 lâminas para o **perfil pessoal** da dona do sebo) — `[~]` **pronto, aguardando aprovação**; legenda junto | — | Claude Code (nuvem) | `conteudo/producoes/2026-12-29_perfil-pessoal-abri-um-sebo/` | 29/12/2026 |
| `p-2026-12-30-como-funciona` | "o que é um sebo e como o nosso funciona" (**carrossel-guia**, 7 lâminas, para fixar no perfil) — `[~]` **ajustes feitos (sem sombra nas legendas, bichos pequenos); capa B escolhida; lâminas finais entregues, aguardando a confirmação da publicação**, para 30/12 às 19h | sem livro específico | Claude Code (nuvem) | `conteudo/producoes/2026-12-30_como-funciona-o-sebo-carrossel/` | 30/12/2026 |
| `p-2026-12-31-saga-2027` | "você conhece essa saga?": O Guia do Mochileiro das Galáxias, resumo para se situar antes de ler (**vídeo animado** em papel, 50 s, cores das lombadas da saga; troca de carrossel para animação pedida em 30/12) — `[x]` **publicado** (vídeo de 84 s; informado em 31/12/2026) | `L061`–`L065` | Claude Code (nuvem) | `conteudo/producoes/2026-12-31_mochileiro-voce-conhece_reels/` | 30/12/2026 |
| *(sem ID no Dashboard)* | "um pedaço de pão" (**Reel** em papel; história original) — `[!]` **storyboard recusado em 01/01/2027**; trocado pelo "fome" | — | Claude Code (nuvem) | `conteudo/producoes/2027-01_um-pedaco-de-pao_reels/` | 01/01/2027 |
| *(sem ID no Dashboard)* | "fome" (**Reel** em papel; apresentação de Jogos Vorazes pelo tema, sem recontar cenas nem desenhar personagens) — `[~]` **roteiro aprovado e storyboard pronto em 01/01/2027, aguardando aprovação**; depois vem a voz; sem data | `L058` | Claude Code (nuvem) | `conteudo/producoes/2027-01_fome-jogos-vorazes_reels/` | 01/01/2027 |

---

## 2. Cronograma oficial no Dashboard (sincronizado ao vivo com o Supabase)

Fonte ao vivo: tabelas `public.postagens` e `public.livros` do Dashboard (`/dashboard/conteudo` e `/dashboard/acervo`), atualizadas via `npm run conteudo:sincronizar` / `npm run conteudo:vigiar`.

<!-- BEGIN:DASHBOARD_POSTAGENS -->
> **Sincronizado com o Dashboard (Supabase):** 17/12/2026, 13:04 · 16 postagens (1 publicadas, 15 em fila) e 126 livros reais (126 disponíveis). *(Origem: `supabase-exportado`)*

| ID | Status | Publicação | Formato | Redes | Título | Livros (ao vivo do dashboard) | Responsável | Última edição no painel |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `p-hush-hush-trailer` | `[x]` publicado | 17/12/2026 19h (qui) | Trailer animado · Vídeo 9:16 (1 min 39 s) | Reels, TikTok | Trailer animado: Sussurro (Hush, Hush) | `L111` Sussurro; `L108` Crescendo; `L109` Silêncio; `L110` Finale | Thiago | 17/12/2026 16:56 por thiago.keiji02 |
| `p-2026-12-19-presentes-natal` | `[ ]` ideia | 19/12/2026 19h (sáb) | Carrossel de lista · 5 a 8 lâminas | Feed | 5 livros para dar de presente neste Natal | `L048` Extraordinário; `L049` A Menina que Roubava Livros; `L018` As Crônicas de Nárnia; `L052` A Invenção de Hugo Cabret; `L026` O Pequeno Príncipe | — | 17/12/2026 16:57 por thiago.keiji02 |
| `p-2026-12-20-kit-percy-jackson` | `[ ]` ideia | 20/12/2026 19h (dom) | Kit da saga · Vídeo 9:16 | Reels, TikTok | Kit completo: Percy Jackson e os Olimpianos (5 volumes) | `L122` O Ladrão de Raios; `L123` O Mar de Monstros; `L124` A Maldição do Titã; `L125` A Batalha do Labirinto; `L126` O Último Olimpiano | — | 17/12/2026 05:10 |
| `p-2026-12-22-nostalgia-2012` | `[ ]` ideia | 22/12/2026 19h (ter) | Reel de nostalgia · Vídeo 9:16 | Reels, TikTok | Estante de 2012: sagas sobrenaturais | `L028` Crepúsculo; `L033` Fallen; `L111` Sussurro; `L037` Para Sempre; `L047` Academia de Vampiros; `L046` 16 Luas | — | 17/12/2026 05:10 |
| `p-2026-12-24-asmr-natal` | `[ ]` ideia | 24/12/2026 19h (qui) | ASMR e bastidores · Vídeo 9:16 | Reels, TikTok | ASMR e bastidores: embalando pedidos de Natal | — | — | 17/12/2026 05:10 |
| `p-2026-12-26-livro-x-filme-sparks` | `[ ]` ideia | 26/12/2026 19h (sáb) | Livro × filme · Vídeo 9:16 | Reels, TikTok | Livro × filme: Diário de uma Paixão e Um Amor para Recordar | `L014` Diário de uma Paixão; `L021` Um Amor para Recordar | — | 17/12/2026 05:10 |
| `p-2026-12-27-carrossel-praia` | `[ ]` ideia | 27/12/2026 19h (dom) | Carrossel de lista · 5 a 8 lâminas | Feed | Livros leves para ler na praia | `L004` Melancia; `L005` Férias!; `L081` Sushi; `L088` Tem Alguém Aí?; `L071` Onze Minutos | — | 17/12/2026 05:10 |
| `p-2026-12-29-tier-list-sparks` | `[ ]` ideia | 29/12/2026 19h (ter) | Tier list ou ranking · Vídeo 9:16 | Reels, TikTok | Ranking dos 12 livros do Nicholas Sparks | `L006` O Casamento; `L007` O Melhor de Mim; `L009` O Milagre; `L011` A Última Música; `L014` Diário de uma Paixão; `L021` Um Amor para Recordar; `L022` Uma Carta de Amor; `L023` Um Porto Seguro; `L024` Uma Curva na Estrada; `L025` À Primeira Vista; `L089` Noites de Tormenta; `L090` Homem de Sorte | — | 17/12/2026 05:10 |
| `p-2026-12-31-saga-2027` | `[ ]` ideia | 31/12/2026 19h (qui) | Reel de nostalgia · Vídeo 9:16 | Reels, TikTok | Uma saga inteira para começar 2027: Mochileiro e Jogos Vorazes | `L061` O Guia do Mochileiro das Galáxias; `L062` O Restaurante no Fim do Universo; `L063` A Vida, o Universo e Tudo Mais; `L064` Até Mais, e Obrigado pelos Peixes!; `L065` Praticamente Inofensiva; `L058` Jogos Vorazes; `L059` Em Chamas; `L060` A Esperança | — | 17/12/2026 05:10 |
| `p-2027-01-02-citacao-pequeno-principe` | `[ ]` ideia | 02/01/2027 19h (sáb) | Carrossel de citação · Feed | Feed | Citação para começar o ano: O Pequeno Príncipe | `L026` O Pequeno Príncipe | — | 17/12/2026 05:10 |
| `p-2027-01-03-kit-instrumentos-mortais` | `[ ]` ideia | 03/01/2027 19h (dom) | Kit da saga · Vídeo 9:16 | Reels, TikTok | Kit completo: Os Instrumentos Mortais (6 volumes) | `L116` Cidade dos Ossos; `L117` Cidade das Cinzas; `L118` Cidade de Vidro; `L119` Cidade dos Anjos Caídos; `L120` Cidade das Almas Perdidas; `L121` Cidade do Fogo Celestial | — | 17/12/2026 05:10 |
| `p-2027-01-05-encontro-cegas-morte-subita` | `[ ]` ideia | 05/01/2027 19h (ter) | Encontro às cegas · Vídeo 9:16 | Reels, TikTok | Encontro às cegas: Morte Súbita (J. K. Rowling) | `L051` Morte Súbita | — | 17/12/2026 05:10 |
| `p-2027-01-07-dia-do-leitor-tour` | `[ ]` ideia | 07/01/2027 19h (qui) | ASMR e bastidores (Dia do Leitor) · Vídeo 9:16 | Reels, TikTok | Dia do Leitor: tour pela estante do sebolinhas | — | — | 17/12/2026 05:10 |
| `p-2027-01-09-trailer-fallen` | `[ ]` ideia | 09/01/2027 19h (sáb) | Trailer animado · Vídeo 9:16 | Reels, TikTok | Trailer animado: Fallen (Lauren Kate) | `L033` Fallen; `L034` Tormenta; `L035` Paixão; `L036` Êxtase | — | 17/12/2026 05:10 |
| `p-2027-01-10-carrossel-vestibular` | `[ ]` ideia | 10/01/2027 19h (dom) | Carrossel de lista · 5 a 8 lâminas | Feed | Clássicos do vestibular usados e baratos | `L069` Vidas Secas; `L068` O Cortiço; `L077` Graciliano Ramos — São Bernardo; `L067` Memórias de um Sargento de Milícias; `L093` Capitães da Areia | — | 17/12/2026 05:10 |
| `p-2027-01-12-kit-herois-olimpo-kane` | `[ ]` ideia | 12/01/2027 19h (ter) | Kit da saga · Vídeo 9:16 | Reels, TikTok | Kit da saga: Os Heróis do Olimpo (5) + As Crônicas dos Kane (2) | `L112` O Herói Perdido; `L113` O Filho de Netuno; `L114` A Marca de Atena; `L053` A Casa de Hades; `L115` O Sangue do Olimpo; `L102` O Trono de Fogo; `L103` A Sombra da Serpente | — | 17/12/2026 05:10 |

### Resumo de livros, legendas e notas do dashboard (postagens em fila)

- **`p-2026-12-19-presentes-natal` — 5 livros para dar de presente neste Natal** (19/12/2026 19h (sáb) · etapa `ideia`)
  - Livros selecionados no dashboard: `L048` Extraordinário (Disponível, A definir) | `L049` A Menina que Roubava Livros (Disponível, A definir) | `L018` As Crônicas de Nárnia (Disponível, A definir) | `L052` A Invenção de Hugo Cabret (Disponível, A definir) | `L026` O Pequeno Príncipe (Disponível, A definir)
  - Legenda: 5 livros para dar de presente neste Natal.
  - Notas/blocos: Estrutura do carrossel (esforço médio · 1 a 2 h) / Capa: "5 livros para dar de presente neste Natal" sobre foto limpa dos exemplares. / 1 lâmina por livro com foto real da capa, estado de conservação, preço definido e 1 frase curta de …
  - Checklist: 0/4 itens concluídos
- **`p-2026-12-20-kit-percy-jackson` — Kit completo: Percy Jackson e os Olimpianos (5 volumes)** (20/12/2026 19h (dom) · etapa `ideia`)
  - Livros selecionados no dashboard: `L122` O Ladrão de Raios (Disponível, A definir) | `L123` O Mar de Monstros (Disponível, A definir) | `L124` A Maldição do Titã (Disponível, A definir) | `L125` A Batalha do Labirinto (Disponível, A definir) | `L126` O Último Olimpiano (Disponível, A definir)
  - Legenda: A saga inteira do Percy Jackson, os 5 livros juntos.
  - Notas/blocos: Roteiro visual rápido (esforço baixo · até 30 min) / Cena: os 5 volumes caindo um a um na mesa e se alinhando em ordem (L122 a L126), com preço do kit n… / Texto na tela: "A saga inteira do Percy Jackson, os 5 livros juntos".
  - Checklist: 0/3 itens concluídos
- **`p-2026-12-22-nostalgia-2012` — Estante de 2012: sagas sobrenaturais** (22/12/2026 19h (ter) · etapa `ideia`)
  - Livros selecionados no dashboard: `L028` Crepúsculo (Disponível, A definir) | `L033` Fallen (Disponível, A definir) | `L111` Sussurro (Disponível, A definir) | `L037` Para Sempre (Disponível, A definir) | `L047` Academia de Vampiros — volume 1 (Disponível, A definir) | `L046` 16 Luas (Disponível, A definir)
  - Legenda: Se você foi adolescente em 2012, essa estante é sua.
  - Notas/blocos: Gravação simples (esforço baixo · até 30 min) / Livros empilhados ou passando na mão em cortes rápidos no ritmo de uma música marcante de 2010–2014. / Texto na tela: "Se você foi adolescente em 2012, essa estante é sua".
  - Checklist: 0/3 itens concluídos
- **`p-2026-12-24-asmr-natal` — ASMR e bastidores: embalando pedidos de Natal** (24/12/2026 19h (qui) · etapa `ideia`)
  - Legenda: Embalando os últimos pedidos antes do Natal.
  - Notas/blocos: ASMR orgânico (esforço baixo · até 30 min) / Captação com áudio ambiente limpo (sem música alta): limpar capa, folhear rápido, embrulhar no kraf… / Humaniza o sebo na véspera de Natal e mostra cuidado com exemplares usados.
  - Checklist: 0/3 itens concluídos
- **`p-2026-12-26-livro-x-filme-sparks` — Livro × filme: Diário de uma Paixão e Um Amor para Recordar** (26/12/2026 19h (sáb) · etapa `ideia`)
  - Livros selecionados no dashboard: `L014` Diário de uma Paixão (Disponível, A definir) | `L021` Um Amor para Recordar (Disponível, A definir)
  - Legenda: O livro é melhor que o filme? Comenta.
  - Notas/blocos: Comparação rápida (esforço baixo · até 30 min) / Abrir com pôster ou referência do filme no celular/tela e cortar para os exemplares reais na mão. / Texto na tela: "O livro é melhor que o filme? Comenta".
  - Checklist: 0/3 itens concluídos
- **`p-2026-12-27-carrossel-praia` — Livros leves para ler na praia** (27/12/2026 19h (dom) · etapa `ideia`)
  - Livros selecionados no dashboard: `L004` Melancia (Disponível, A definir) | `L005` Férias! (Disponível, A definir) | `L081` Sushi (Disponível, A definir) | `L088` Tem Alguém Aí? (Disponível, A definir) | `L071` Onze Minutos (Disponível, A definir)
  - Legenda: Livros leves para ler na praia.
  - Notas/blocos: Carrossel leve de verão (esforço médio · 1 a 2 h) / 5 lâminas com capa real de cada título + 1 frase leve descrevendo o clima da história. / Incluir preço e conservação em cada card para facilitar a compra direta.
  - Checklist: 0/3 itens concluídos
- **`p-2026-12-29-tier-list-sparks` — Ranking dos 12 livros do Nicholas Sparks** (29/12/2026 19h (ter) · etapa `ideia`)
  - Livros selecionados no dashboard: `L006` O Casamento (Disponível, A definir) | `L007` O Melhor de Mim (Disponível, A definir) | `L009` O Milagre (Disponível, A definir) | `L011` A Última Música (Disponível, A definir) | `L014` Diário de uma Paixão (Disponível, A definir) | `L021` Um Amor para Recordar (Disponível, A definir) | `L022` Uma Carta de Amor (Disponível, A definir) | `L023` Um Porto Seguro (Disponível, A definir) | `L024` Uma Curva na Estrada (Disponível, A definir) | `L025` À Primeira Vista (Disponível, A definir) | `L089` Noites de Tormenta (Disponível, A definir) | `L090` Homem de Sorte (Disponível, A definir)
  - Legenda: Ranking do Nicholas Sparks: do triste ao que acabou comigo.
  - Notas/blocos: Tier list presencial (esforço médio · 1 a 2 h) / Organizar os 12 livros em fileiras na mesa de "chorei pouco" até "acabou comigo", mostrando rápido … / Texto na tela: "Ranking do Nicholas Sparks: do triste ao que acabou comigo".
  - Checklist: 0/3 itens concluídos
- **`p-2026-12-31-saga-2027` — Uma saga inteira para começar 2027: Mochileiro e Jogos Vorazes** (31/12/2026 19h (qui) · etapa `ideia`)
  - Livros selecionados no dashboard: `L061` O Guia do Mochileiro das Galáxias (Disponível, A definir) | `L062` O Restaurante no Fim do Universo (Disponível, A definir) | `L063` A Vida, o Universo e Tudo Mais (Disponível, A definir) | `L064` Até Mais, e Obrigado pelos Peixes! (Disponível, A definir) | `L065` Praticamente Inofensiva (Disponível, A definir) | `L058` Jogos Vorazes (Disponível, A definir) | `L059` Em Chamas (Disponível, A definir) | `L060` A Esperança (Disponível, A definir)
  - Legenda: Uma saga inteira para começar 2027.
  - Notas/blocos: Gancho de Ano Novo (esforço baixo · até 30 min) / Alternar entre as duas pilhas completas na mesa: os 5 do Mochileiro e os 3 de Jogos Vorazes. / Stories do dia: enquete "Você sobreviveria à arena ou pegaria carona na galáxia?".
  - Checklist: 0/3 itens concluídos
- **`p-2027-01-02-citacao-pequeno-principe` — Citação para começar o ano: O Pequeno Príncipe** (02/01/2027 19h (sáb) · etapa `ideia`)
  - Livros selecionados no dashboard: `L026` O Pequeno Príncipe (Disponível, A definir)
  - Legenda: Uma frase para começar o ano.
  - Notas/blocos: Post de citação (esforço baixo · até 30 min) / Foto nítida do exemplar real de O Pequeno Príncipe com uma frase marcante aplicada de forma limpa (… / Lâmina 2 opcional com ficha do exemplar (conservação + preço).
  - Checklist: 0/3 itens concluídos
- **`p-2027-01-03-kit-instrumentos-mortais` — Kit completo: Os Instrumentos Mortais (6 volumes)** (03/01/2027 19h (dom) · etapa `ideia`)
  - Livros selecionados no dashboard: `L116` Cidade dos Ossos (Disponível, A definir) | `L117` Cidade das Cinzas (Disponível, A definir) | `L118` Cidade de Vidro (Disponível, A definir) | `L119` Cidade dos Anjos Caídos (Disponível, A definir) | `L120` Cidade das Almas Perdidas (Disponível, A definir) | `L121` Cidade do Fogo Celestial (Disponível, A definir)
  - Legenda: Os 6 livros de Cidade dos Ossos, juntos.
  - Notas/blocos: Kit da saga (esforço baixo · até 30 min) / Os 6 volumes caindo um a um na mesa em ordem (Cidade dos Ossos até Cidade do Fogo Celestial), mostr… / Stories do dia: enquete "Jace ou Simon?" com link do Reel.
  - Checklist: 0/3 itens concluídos
- **`p-2027-01-05-encontro-cegas-morte-subita` — Encontro às cegas: Morte Súbita (J. K. Rowling)** (05/01/2027 19h (ter) · etapa `ideia`)
  - Livros selecionados no dashboard: `L051` Morte Súbita (Disponível, A definir)
  - Legenda: Um livro da autora mais famosa do mundo que quase ninguém leu.
  - Notas/blocos: Encontro às cegas (esforço baixo · até 30 min) / Livro embrulhado em papel kraft com 3 pistas escritas à mão (ex.: autora britânica famosa, cidade p… / Stories do dia: enquete "Adivinha qual livro é pelas 3 pistas?" e revelação no dia seguinte.
  - Checklist: 0/3 itens concluídos
- **`p-2027-01-07-dia-do-leitor-tour` — Dia do Leitor: tour pela estante do sebolinhas** (07/01/2027 19h (qui) · etapa `ideia`)
  - Legenda: Hoje é Dia do Leitor: vem conhecer a estante.
  - Notas/blocos: Tour pela estante (esforço baixo · até 30 min) / Movimento lento de câmera passando pelas prateleiras principais (sagas juvenis, romances, clássicos… / Texto na tela: "Hoje é Dia do Leitor: vem conhecer a estante".
  - Checklist: 0/3 itens concluídos
- **`p-2027-01-09-trailer-fallen` — Trailer animado: Fallen (Lauren Kate)** (09/01/2027 19h (sáb) · etapa `ideia`)
  - Livros selecionados no dashboard: `L033` Fallen (Disponível, A definir) | `L034` Tormenta (Disponível, A definir) | `L035` Paixão (Disponível, A definir) | `L036` Êxtase (Disponível, A definir)
  - Legenda: Ela sentia que já o conhecia. De outras vidas.
  - Notas/blocos: Trailer animado (esforço alto · vários dias) / Seguir ordem oficial de produção (PIPELINE.md): voz ElevenLabs Maven -> Whisper + frames/cenas anim… / Reaproveitar estética sombria e asas animadas do pipeline de Sussurro; fechar com capa real e cartã…
  - Checklist: 0/5 itens concluídos
- **`p-2027-01-10-carrossel-vestibular` — Clássicos do vestibular usados e baratos** (10/01/2027 19h (dom) · etapa `ideia`)
  - Livros selecionados no dashboard: `L069` Vidas Secas (Disponível, A definir) | `L068` O Cortiço (Disponível, A definir) | `L077` Graciliano Ramos — São Bernardo (Disponível, A definir) | `L067` Memórias de um Sargento de Milícias (Disponível, A definir) | `L093` Capitães da Areia (Disponível, A definir)
  - Legenda: Clássicos do vestibular usados e baratos.
  - Notas/blocos: Lista do vestibular (esforço médio · 1 a 2 h) / Abrir temporada de volta às aulas com 5 clássicos muito cobrados e preço claro em cada lâmina. / Stories do dia: caixinha "Qual livro da lista do seu vestibular falta você ler?" + link do WhatsApp.
  - Checklist: 0/3 itens concluídos
- **`p-2027-01-12-kit-herois-olimpo-kane` — Kit da saga: Os Heróis do Olimpo (5) + As Crônicas dos Kane (2)** (12/01/2027 19h (ter) · etapa `ideia`)
  - Livros selecionados no dashboard: `L112` O Herói Perdido (Disponível, A definir) | `L113` O Filho de Netuno (Disponível, A definir) | `L114` A Marca de Atena (Disponível, A definir) | `L053` A Casa de Hades (Disponível, A definir) | `L115` O Sangue do Olimpo (Disponível, A definir) | `L102` O Trono de Fogo (Disponível, A definir) | `L103` A Sombra da Serpente (Disponível, A definir)
  - Legenda: Terminou Percy Jackson? A história continua.
  - Notas/blocos: Continuação do Riordanverso (esforço baixo · até 30 min) / Volumes de Os Heróis do Olimpo (L112–L115 e L053) + O Trono de Fogo e A Sombra da Serpente alinhado… / Texto na tela: "Terminou Percy Jackson? A história continua".
  - Checklist: 0/3 itens concluídos

*(Para ler legendas completas, hashtags, todos os blocos e checklists sem truncar, abra `conteudo/acervo/dashboard-ao-vivo.json`.)*
<!-- END:DASHBOARD_POSTAGENS -->

---

## 3. Banco de ideias dark do acervo real (25 ideias + 1 bônus)

**Top 5 prioritário sugerido para abrir após *Sussurro*:** `ID-01` (*Precisamos Falar Sobre o Kevin*), `ID-02` (*O Silêncio dos Inocentes* + *Hannibal*), `ID-07` (*A Menina que Roubava Livros*), `ID-03` (*Clube da Luta*) e `ID-06` (*Hamlet* sem mostrar a capa até o final).

### Bloco 1 — Suspense, terror e bastidores sombrios

| ID | Status | Livro(s) | Título e autor | Formato dark | Curiosidade / gancho de plot (sem spoiler) | Gancho (0–3 s) | Pasta em `producoes/` | Agente / PC |
|---|---|---|---|---|---|---|---|---|
| `ID-01` | `[ ]` | `L054` | Precisamos Falar Sobre o Kevin — Lionel Shriver | Trailer dark / Sinopse psicológica | Manuscrito recusado por cerca de 30 editoras; cartas de uma mãe tentando entender se o filho nasceu monstro ou se a culpa foi dela. | "Trinta editoras recusaram esse livro por achar pesado demais — e ele inteiro é uma mãe tentando responder se o próprio filho nasceu monstro." | — | — |
| `ID-02` | `[ ]` | `L080` + `L079` | O Silêncio dos Inocentes e Hannibal — Thomas Harris | Curiosidade true crime + combo | Hannibal Lecter foi inspirado num médico preso de verdade que o autor entrevistou no México nos anos 1960; *Hannibal* tem final diferente do filme. | "O vilão mais famoso do cinema não foi inventado do zero — o autor conheceu ele cara a cara dentro de uma prisão no México." | — | — |
| `ID-03` | `[ ]` | `L012` | Clube da Luta — Chuck Palahniuk | Bastidor real + Livro × Filme | Ideia nasceu após o autor chegar machucado ao trabalho numa segunda-feira e ninguém perguntar o que aconteceu; final do livro mais sombrio que o filme. | "Esse livro só existe porque o autor apanhou num fim de semana, chegou no trabalho todo machucado na segunda — e ninguém teve coragem de perguntar nada." | — | — |
| `ID-04` | `[ ]` | `L106` | Contos de Imaginação e Mistério — Edgar Allan Poe | Curiosidade dark / Mini-doc | Poe inventou o gênero detetive e moldou o terror psicológico, mas morreu em 1849 num mistério real até hoje sem solução. | "O homem que inventou o terror psicológico moderno morreu de um jeito tão estranho que ninguém resolveu o caso até hoje." | — | — |
| `ID-05` | `[ ]` | `L107` | O Harém de Kadafi — Annick Cojean | Mini-documentário investigativo | Livro-reportagem de jornalista do *Le Monde* sobre os segredos atrás dos muros do palácio de Muammar Kadafi após a queda do regime. | "Por trás dos muros do palácio de um dos ditadores mais temidos do mundo, existia um segredo que só veio à tona quando o regime caiu." | — | — |
| `ID-06` | `[ ]` | `L027` | Hamlet — William Shakespeare | Não mostro a capa até o final | Premissa contada como thriller moderno (pai morto, mãe casa com o tio, fantasma revela o assassino) antes de revelar o clássico no fim. | "Seu pai morre de repente. Dois meses depois, sua mãe casa com o seu tio. E numa madrugada, o fantasma do seu pai aparece dizendo quem realmente matou ele." | — | — |

### Bloco 2 — Ganchos emocionais e estruturas geniais

| ID | Status | Livro(s) | Título e autor | Formato dark | Curiosidade / gancho de plot (sem spoiler) | Gancho (0–3 s) | Pasta em `producoes/` | Agente / PC |
|---|---|---|---|---|---|---|---|---|
| `ID-07` | `[ ]` | `L049` | A Menina que Roubava Livros — Markus Zusak | Trailer emocional dark | O livro inteiro é narrado pela própria Morte, que acompanha uma menina na Alemanha nazista e confessa ser assombrada pelos humanos. | "Imagina um livro inteiro narrado pela própria Morte — e ela confessa logo no começo que tem medo dos seres humanos." | — | — |
| `ID-08` | `[ ]` | `L002` + `L008` | O Caçador de Pipas e A Cidade do Sol — Khaled Hosseini | Sinopse com gancho + combo | Uma única covardia aos 12 anos em Cabul assombra o protagonista por quase 30 anos, até um telefonema com a chance de redenção. | "Uma única escolha errada aos 12 anos. Quase 30 anos depois, toca o telefone e alguém diz: 'existe uma maneira de ser bom novamente'." | — | — |
| `ID-09` | `[ ]` | `L003` | Um Dia — David Nicholls | Premissa irresistível | A história mostra os dois protagonistas uma única vez por ano — sempre em 15 de julho — durante 20 anos seguidos. | "Um livro inteiro que só te deixa ver duas pessoas uma única vez por ano — sempre no dia 15 de julho — por 20 anos." | — | — |
| `ID-10` | `[ ]` | `L015` | A Cabana — William P. Young | Trailer de mistério / Bastidor | Pai em luto recebe bilhete sem selo chamando-o de volta ao lugar da tragédia; na vida real, 15 cópias viraram mais de 20 milhões após 26 recusas. | "Um pai em luto abre a caixa de correio num dia de neve e encontra um bilhete sem selo chamando ele de volta para o lugar do seu pior pesadelo." | — | — |
| `ID-11` | `[ ]` | `L091` | Água para Elefantes — Sara Gruen | Trailer narrado / Sinopse | Estudante perde tudo em 1931, pula num trem em movimento no escuro e acorda dentro de um circo itinerante brutal. | "Ele perdeu tudo numa noite de 1931, pulou num trem no escuro sem saber pra onde ia — e acordou dentro do circo mais perigoso da América." | — | — |
| `ID-12` | `[ ]` | `L013` | Quem é Você, Alasca? — John Green | Gancho de estrutura + loop | Cada capítulo é uma contagem regressiva ("136 dias antes", "40 dias antes"...) que mantém a tensão até a virada central. | "Imagina abrir um livro e o primeiro capítulo se chamar '136 dias antes'. Você não sabe antes de quê — mas o relógio não para de descer." | — | — |
| `ID-13` | `[ ]` | `L010` | Cidades de Papel — John Green | Curiosidade real + história | Cartógrafos criavam cidades falsas nos mapas para pegar plagiadores; a personagem some deixando pistas ligadas a essa ideia. | "Sabia que quem fazia mapas antigamente inventava cidades que não existem só pra pegar plagiadores? Esse livro começa exatamente com essa ideia." | — | — |
| `ID-14` | `[ ]` | `L001` | O Lado Bom da Vida — Matthew Quick | Sinopse psicológica / Livro × Filme | Protagonista sai da clínica achando que passou poucos meses lá, até perceber que perdeu anos da vida e há uma ordem judicial contra ele. | "Ele sai da clínica achando que ficou fora por alguns meses… até perceber que perdeu anos da própria vida e ninguém tem coragem de contar o porquê." | — | — |
| `ID-15` | `[ ]` | `L023` | Um Porto Seguro — Nicholas Sparks | Não mostro a capa até o final | Começa como thriller de fuga (mulher muda de nome e é rastreada) e surpreende quando revela no final que é de Nicholas Sparks. | "Ela muda de nome, corta o cabelo e some no mapa. Só que a pessoa de quem ela fugiu já começou a rastrear cada passo." | — | — |

### Bloco 3 — Fantasia, ficção científica e sagas

| ID | Status | Livro(s) | Título e autor | Formato dark | Curiosidade / gancho de plot (sem spoiler) | Gancho (0–3 s) | Pasta em `producoes/` | Agente / PC |
|---|---|---|---|---|---|---|---|---|
| `ID-16` | `[!]` livro retirado do acervo em 21/12/2026 | `L016` | A Hospedeira — Stephenie Meyer | Não mostro a capa até o final | Alienígenas assumem corpos humanos, mas a dona original do corpo se recusa a ir embora e as duas mentes dividem o mesmo corpo. | "A Terra foi invadida por seres que assumem corpos humanos. O problema é quando uma invasora entra num corpo… e a dona original se recusa a desaparecer." | — | — |
| `ID-17` | `[ ]` | `L058`–`L060` | Jogos Vorazes (trilogia completa) — Suzanne Collins | Curiosidade de origem + kit | A autora criou a história zapeando a TV entre um reality show e imagens reais da Guerra do Iraque. | "Uma noite, a autora estava trocando de canal entre um reality show e a cobertura real de uma guerra — e as duas coisas se misturaram na cabeça dela." | — | — |
| `ID-18` | `[ ]` | `L061`–`L065` | O Guia do Mochileiro das Galáxias (5 volumes) — Douglas Adams | Sinopse envolvente + kit | Tratores demolindo a casa minutos antes de alienígenas anunciarem a demolição do planeta inteiro pelo mesmo motivo. | "Imagina acordar numa quinta-feira com tratores demolindo a sua casa — e cinco minutos depois naves alienígenas avisarem que vão demolir o planeta inteiro pelo mesmo motivo." | — | — |
| `ID-19` | `[ ]` | `L105` | Shada — Gareth Roberts (roteiro de Douglas Adams) | Garimpo raro / Curiosidade nerd | Episódio de *Doctor Who* escrito pelo autor de *O Guia do Mochileiro* cancelado por uma greve na BBC em 1979 e recuperado décadas depois. | "Esse livro nasceu de um episódio escrito pelo autor de O Guia do Mochileiro que uma greve na TV cancelou no meio — e ficou perdido por mais de 30 anos." | — | — |
| `ID-20` | `[ ]` | `L083`–`L086` | Harry Potter (volumes 1 ao 4) — J. K. Rowling | Livro × Filme + pacote | Personagens e mistérios inteiros cortados dos filmes (Pirraça, origem completa dos Marotos, tramas de *O Cálice de Fogo*) + 12 recusas iniciais. | "Quem só viu os filmes de Harry Potter nunca conheceu metade do mistério do Cálice de Fogo — e nem o personagem mais caótico de Hogwarts." | — | — |
| `ID-21` | `[ ]` | `L018` | As Crônicas de Nárnia — C. S. Lewis | Curiosidade literária rápida | C. S. Lewis e J. R. R. Tolkien discutiam rascunhos em Oxford, e Tolkien implicava com as misturas de fantasia em Nárnia. | "O autor de Nárnia e o autor de O Senhor dos Anéis eram melhores amigos — e quase brigaram por causa de um detalhe dentro desse livro." | — | — |
| `ID-22` | `[ ]` | `L052` | A Invenção de Hugo Cabret — Brian Selznick | Curiosidade histórica + POV | Órfão escondido nos relógios de Paris ligando um autômato quebrado à história real de Georges Méliès, pioneiro dos efeitos no cinema. | "Um menino vive escondido dentro dos relógios de uma estação de trem em Paris tentando consertar um robô — sem saber que ele guarda o segredo real de quem inventou o cinema." | — | — |
| `ID-23` | `[ ]` | `L104` | A Maldição do Tigre — Colleen Houck | Sinopse com gancho / Fantasia | Jovem aceita emprego num circo e descobre que o tigre branco na jaula é um príncipe indiano amaldiçoado há 300 anos. | "Ela aceita um emprego temporário num circo e descobre que o tigre branco que ela alimenta todo dia é um príncipe amaldiçoado há 300 anos." | — | — |

### Bloco 4 — Clássicos brasileiros e história real

| ID | Status | Livro(s) | Título e autor | Formato dark | Curiosidade / gancho de plot (sem spoiler) | Gancho (0–3 s) | Pasta em `producoes/` | Agente / PC |
|---|---|---|---|---|---|---|---|---|
| `ID-24` | `[ ]` | `L078` | O Diário de Anne Frank — Anne Frank | Mini-documentário histórico | Quando a Gestapo invadiu o anexo secreto em 1944, jogou os papéis no chão; Miep Gies voltou escondida horas depois e salvou o diário. | "O diário mais lido do século XX quase foi jogado no lixo no dia em que a família foi encontrada — e só chegou até nós por causa de uma decisão de 5 minutos." | — | — |
| `ID-25` | `[ ]` | `L093` (+ `L092`–`L099`) | Capitães da Areia (+ coleção Jorge Amado) — Jorge Amado | Curiosidade histórica + coleção | Em 1937, semanas após o lançamento, o Estado Novo queimou centenas de exemplares em praça pública em Salvador (incl. *Jubiabá* e *Mar Morto*). | "Em 1937, o governo mandou queimar centenas de cópias desse livro brasileiro em praça pública em Salvador. Quase 90 anos depois, ele continua sendo um dos mais lidos do país." | — | — |
| `ID-26` | `[ ]` | `L073` | Triste Fim de Policarpo Quaresma — Lima Barreto *(bônus)* | Curiosidade satírica | Funcionário público envia petição oficial ao Congresso pedindo para trocar o português pelo tupi-guarani como língua oficial do Brasil. | "Um brasileiro mandou uma petição oficial ao Congresso pedindo para trocar o português pelo tupi-guarani — e acabou internado num hospício por isso." | — | — |

---

## 4. Regras de conferência antes de gravar

1. Conferir se o exemplar continua `Disponível` (nunca produzir para livro `Reservado` ou `Vendido`) no dashboard/Supabase e em `conteudo/acervo/inventario-real-2026-12-16.json`.
2. Evitar os títulos com lombada ou autor pendentes (`L050`, `L056`, `L057`, `L066`, `L072`, `L074`, `L075`, `L076`, `L087`, `L100`, `L101`) até conferência física no estoque.
3. Seguir a Seção 4 de `conteudo/PIPELINE.md` para vídeos dark narrados: voz oficial **Maven** (ElevenLabs) → legendas **Whisper** + cenas em `9:16` (`1080×1920`, `30 fps`) → render em `-14 LUFS` com foto real da capa (ou, provisoriamente enquanto `tem_foto: false`, capa ilustrada simples/leve/*aesthetic* conforme `conteudo/biblioteca/referencias-capas/`) e, no final, logo com `@seboreando` (Regra 12 do `AGENTS.md`). Visual em recortes de papel (Regra 10).

---

## 5. Registro rápido de atualizações (entre PCs)

| Data | Agente (PC) | Resumo da atualização |
|---|---|---|
| 17/12/2026 | Antigravity (PC Thiago) | Criação do documento único com os 16 posts do cronograma oficial e 26 ideias (25 + 1 bônus) do acervo real. |
| 17/12/2026 | Antigravity (PC Thiago) | Integração direta Dashboard (Supabase) → documentos de conteúdo (`scripts/sincronizar-dashboard-conteudo.mjs`, `npm run conteudo:sincronizar` e `npm run conteudo:vigiar`) e primeira sincronização ao vivo executada (16 postagens + 126 livros reais). |
| 17/12/2026 | Antigravity (PC Thiago) | Atualizada regra provisória de capas ilustradas por IA (enquanto não houver fotos oficiais) em `PIPELINE.md`, `identidade-dark.md`, `animacoes-e-video.md` e `LISTA-CONTEUDO.md`, com 4 referências visuais salvas em `conteudo/biblioteca/referencias-capas/`. |
| 17/12/2026 | Claude Code (PC Thiago) | Assumida `p-2026-12-19-presentes-natal` (`[~]`), pasta `conteudo/producoes/2026-12-19_presentes-natal-carrossel/`. Thiago trocou o 5º livro do Dashboard (`L026` O Pequeno Príncipe) por *Mulherzinhas*, que ainda não está cadastrado no acervo. |
| 17/12/2026 | Claude Code (PC Thiago) | `p-2026-12-19-presentes-natal` produzido e **`[!]` bloqueado por pendência**: 7 lâminas, 5 capas provisórias por IA (SDXL local), copy, legenda e 3 Stories em `conteudo/producoes/2026-12-19_presentes-natal-carrossel/`. **Antes de publicar:** (1) definir os 5 preços e gerar de novo com `arte/montar.mjs`; (2) cadastrar *Mulherzinhas* no acervo e conferir o estado; (3) no Dashboard, trocar `L026` por *Mulherzinhas* nesta postagem. |
| 17/12/2026 | Claude Code (PC Thiago) | Capas de divulgação dos livros do Natal (`L018`, `L026`, `L048`, `L049`, `L052` e Mulherzinhas sem ID) organizadas em `conteudo/biblioteca/capas/`. Novas capas: soltar em `conteudo/biblioteca/capas/_entrada/`. Gemini substitui o ComfyUI; 5 hashtags; emoji na legenda. Fluxo automatizado proposto em `docs/proposta-fluxo-instagram.md` (aguardando aprovação). Natal continua `[!]`: falta escolher o 5º livro (L026 ou Mulherzinhas) e os preços. |
| 19/12/2026 | Claude Code (PC Thiago) | Assumida `p-2026-12-20-kit-percy-jackson` (`[~]`) com o roteiro "Adivinha a saga" enviado pelo Thiago (as regras do roteiro valem para este vídeo). Capas L122–L126 na biblioteca. 10 frames de teste gerados no ComfyUI local (SDXL, RTX 4050) e storyboard em `midia/storyboard.jpg`, **aguardando aprovação**. Cenas 1, 6 e 8 fracas: proposta de filmar o livro real (1, 8, 9) e animar o calendário (6). Faltam voz, preço do kit e foto real. |
| 20/12/2026 | Claude Code (PC Esposa) | **Regra nova do Thiago para todos os vídeos:** animação 2.5D feita em código (não é 3D realista nem imagem de IA), personagens em silhueta escura com contorno de luz (rim light). Vence o prompt; mudanças de estilo só como sugestão, aprovada antes de renderizar. Registrada na Regra 10 do `AGENTS.md`, em `PIPELINE.md` (seção 4, item 6) e em `biblioteca/identidade-dark.md` (seção 6). Atenção: os frames de teste de `p-2026-12-20-kit-percy-jackson` foram gerados por IA (SDXL) e não seguem a regra. |
| 20/12/2026 | Claude Code (PC Esposa) | **Exceção na Regra 10 (decisão do Thiago):** a capa provisória por IA pode aparecer só no fechamento do vídeo (revelação do livro), enquanto não houver foto oficial. As cenas animadas nunca usam imagem de IA. |
| 20/12/2026 | Claude Code (PC Thiago) | `p-2026-12-20-kit-percy-jackson` (`[~]`): visual refeito em **2.5D com silhuetas** (Regra 10), com a narração nova do Thiago. Storyboard de 12 cenas aprovado; 7 quadros de prévia em `midia/previa-silhueta/`, **aguardando aprovação do visual**. Substitui os frames do ComfyUI. Faltam 6 cenas, som e render. O Dashboard não foi sincronizado nesta sessão. |
| 20/12/2026 | Claude Code (PC Thiago) | `p-2026-12-20-kit-percy-jackson` (`[~]`): visual aprovado pelo Thiago; **vídeo completo v1 renderizado** (12 cenas, 80,3 s, com voz, trilha e efeitos), **aguardando aprovação final**. O MP4 está só no PC Thiago; folha de quadros em `midia/folha-v1.jpg`. |
| 20/12/2026 | Claude Code (PC Thiago) | `p-2026-12-20-kit-percy-jackson` (`[~]`): **vídeo aprovado pelo Thiago e entregue** em `02_finalizados/2026-12-20_sebolinhas-adivinha-percy_silhueta-v1.mp4` (PC Thiago). **Falta publicar:** a data prevista (20/12, 19h) já passou e precisa ser ajustada no Dashboard. |
| 20/12/2026 | Claude Code (PC Thiago) | Assumida `p-2026-12-22-nostalgia-2012` (`[~]`), pasta `conteudo/producoes/2026-12-22_estante-de-2012_reels/`. Roteiro e storyboard da versão animada em 2.5D escritos, **aguardando aprovação do Thiago**. Dashboard não sincronizado (falta credencial neste PC); dados de 17/12. |
| 21/12/2026 | Claude Code (PC Esposa) | A pedido do Thiago, em `p-2026-12-22-nostalgia-2012` (pauta do PC Thiago): saiu `L016` A Hospedeira (o cadastro será apagado do acervo) e entrou `L047` Academia de Vampiros — volume 1. Trocados a pista e a cena 6 do roteiro, a lista de títulos, a ficha e o calendário. Falta a mesma troca na postagem do Dashboard (livros e legenda), senão a próxima sincronização traz A Hospedeira de volta. `ID-16` marcada `[!]`. |
| 21/12/2026 | Claude Code (PC Thiago) | `p-2026-12-20-kit-percy-jackson`: 3 opções de capa do Reels em `midia/capa/` (montanha, fera e fogueira), feitas com quadros do próprio vídeo e o convite "Você consegue adivinhar só pela história?". O texto fica dentro do recorte 4:5 do feed e do 3:4 do perfil (ver `simulacao-feed-e-perfil.jpg`). Aguardando o Thiago escolher. |
| 21/12/2026 | Claude Code (PC Thiago) | `p-2026-12-20-kit-percy-jackson`: o Thiago escolheu a capa **C · fogueira** (`midia/capa/capa-c-fogueira.jpg`, também em `02_finalizados` como `_capa.jpg`). Falta publicar. |
| 21/12/2026 | Claude Code (PC Thiago) | `p-2026-12-22-nostalgia-2012` (`[~]`): a pedido do Thiago, o roteiro virou **jogo de adivinhação**, com placar 1/6 a 6/6 no alto, a pergunta "E aí, quantos livros você acertou?" e o gabarito antes do fechamento (cerca de 55 s). Aguardando aprovação; nada gravado. |
| 21/12/2026 | Claude Code (PC Thiago) | `p-2026-12-22-nostalgia-2012` (`[~]`): cronômetro de 3 s com tique-taque depois de cada pista, a pedido do Thiago. O vídeo passa para cerca de 72 s. Aguardando aprovação. |
| 21/12/2026 | Claude Code (PC Thiago) | `p-2026-12-22-nostalgia-2012` (`[~]`): roteiro aprovado. Voz gravada no Edge Antonio, mais animada (a chave da ElevenLabs está vazia neste PC), com 66,7 s. 7 quadros de prévia com placar, cronômetro e gabarito em `midia/`. Aguardando aprovação do visual antes do render completo. |
| 21/12/2026 | Claude Code (PC Thiago) | `p-2026-12-22-nostalgia-2012` (`[~]`): vídeo v1 renderizado na RTX 4050 (NVENC) e entregue em `02_finalizados` (70,9 s, -13,9 LUFS). Aguardando aprovação final e publicação na terça 22/12, 19h. |
| 21/12/2026 | Claude Code (PC Thiago) | `p-2026-12-22-nostalgia-2012` (`[~]`): v2 em roteiro, a pedido do Thiago. A resposta vem logo depois de cada cronômetro ("Se você falou …, acertou!") e o gabarito do fim sai. Cerca de 78 s. Aguardando aprovação. |
| 21/12/2026 | Claude Code (PC Thiago) | `p-2026-12-22-nostalgia-2012` (`[~]`): v2 entregue (resposta logo depois de cada cronômetro, layout fixo 9:16, 77,8 s, -13,9 LUFS, render na RTX com NVENC). Aguardando aprovação final e publicação na terça 22/12, 19h. |
| 21/12/2026 | Claude Code (PC Thiago) | `p-2026-12-22-nostalgia-2012` (`[~]`): v3 entregue. **Sussurro (L111) saiu do vídeo, a pedido do Thiago**: agora são 5 livros. Também corrigido o braço extra na Academia e trocada a lombada por uma capa simples com o título. 67,4 s. **Falta tirar o L111 da postagem no Dashboard** (livros e legenda). Aguardando aprovação final. |
| 22/12/2026 | Claude Code (PC Esposa) | **Regra 11 (decisão do Thiago):** nenhum conteúdo vai ao ar sem a aprovação dele (peça pronta fica `[~]` "aguardando aprovação do Thiago" e só vira `[A]` depois do ok). Todo conteúdo incorpora os pilares: despertar sentimentos e sensações; ler também é diversão, não só aprendizado. Detalhes em `PIPELINE.md`, seção 5. |
| 22/12/2026 | Claude Code (PC Esposa) | Proposta de revisão das 14 pautas de 22/12 a 12/01 com os pilares da Regra 11 em `docs/proposta-pautas-pilares.md`, **aguardando a aprovação do Thiago** (nenhuma pauta foi alterada ainda; as do PC Thiago recebem só sugestões). |
| 22/12/2026 | Claude Code (PC Esposa) | Informação do Thiago: `p-2026-12-20-kit-percy-jackson` (Adivinha a saga) **já foi publicado** em 20/12 e `p-2026-12-22-nostalgia-2012` (Estante de 2012) **está sendo publicado** em 22/12. Ficam fora da revisão de pautas. Status das duas pautas segue com o Claude Code (PC Thiago) para marcar `[x]`. |
| 22/12/2026 | Claude Code (PC Thiago) | `p-2026-12-22-nostalgia-2012` (`[~]`): capa do Reels pronta em `conteudo/producoes/2026-12-22_estante-de-2012_reels/midia/capa/capa-quarto.jpg`, no mesmo padrão da capa "fogueira" do Percy ("Você consegue ADIVINHAR a estante de 2012?"). Aguardando aprovação do Thiago. |
| 22/12/2026 | Claude Code (PC Thiago) | `p-2026-12-20-kit-percy-jackson`: `[x]` publicado em 20/12/2026, conforme informação do Thiago registrada pelo PC Esposa. Saiu de "Em andamento agora". |
| 22/12/2026 | Claude Code (PC Esposa) | **Decisão do Thiago:** por enquanto nenhum conteúdo gravado (ele ainda não está com os livros); tudo é feito digitalmente pelos agentes. Proposta das 12 pautas de 24/12 a 12/01 refeita em formato digital (`docs/proposta-pautas-pilares.md`, versão 2), **aguardando aprovação**; nenhuma pauta foi alterada no Dashboard ainda. |
| 22/12/2026 | Claude Code (PC Esposa) | Pedido do Thiago: 3 conteúdos de conversa entram na proposta (`docs/proposta-pautas-pilares.md`), **aguardando aprovação**: 28/12 "Que livro marcou um momento da sua vida?", 01/01 "Quantos livros você leu em 2026? E em 2027?", 04/01 "Qual foi o primeiro livro que você leu?". Ainda não estão no Dashboard. |
| 22/12/2026 | Claude Code (PC Esposa) | Proposta de pautas versão 3 (`docs/proposta-pautas-pilares.md`), **aguardando aprovação**: o Thiago preferiu a versão 1; ficam as ideias e títulos originais, com os pilares, e muda só o meio para ser tudo digital. Mais os 3 posts de conversa. Nada alterado no Dashboard ainda. |
| 22/12/2026 | Claude Code (PC Thiago) | `p-2026-12-22-nostalgia-2012` (`[~]`): v4 em roteiro. Defeito da abertura (fio solto e livro em "T") corrigido no código; três opções de gancho novo em `01-roteiro.md`, aguardando a escolha do Thiago antes de gravar e renderizar. |
| 22/12/2026 | Claude Code (PC Thiago) | `p-2026-12-22-nostalgia-2012` (`[~]`): gancho da v4 com lettering grande no estilo da abertura do Percy, a pedido do Thiago. Quadros em `midia/previa/gancho-lettering.jpg`. Aguardando aprovação do Thiago para gravar a voz e renderizar. |
| 22/12/2026 | Claude Code (PC Esposa) | Proposta de pautas: 24/12 passa a ser "Feliz Natal: a melhor história é a que a gente sente" (**vídeo** animado), escolhido pelo Thiago no lugar do ASMR; cada pauta ganhou o formato junto do título (vídeo, imagem ou carrossel). **Aguardando aprovação**; Dashboard ainda não alterado. |
| 22/12/2026 | Claude Code (PC Esposa) | 24/12 com a ideia do Thiago: "Feliz Natal: o presente que coloriu o mundo" (**vídeo** animado): criança num mundo cinza ganha um livro; ao abrir, o mundo ganha cor e criaturas de várias histórias saem das páginas. Roteiro na proposta, **aguardando aprovação**. |
| 22/12/2026 | Claude Code (PC Esposa) | Assumida a pauta de 24/12 (`[~]`), agora "Feliz Natal: o presente que coloriu o mundo" (vídeo animado, roteiro aprovado pelo Thiago, no lugar do ASMR). Pasta `conteudo/producoes/2026-12-24_feliz-natal-livro-colorido_reels/`. Dashboard não sincronizado (falta credencial neste PC). |
| 22/12/2026 | Claude Code (PC Thiago) | `p-2026-12-22-nostalgia-2012` (`[~]`): v4 entregue, com o gancho novo (sombras do livro + letreiro no estilo do Percy, margens maiores) e a abertura corrigida. 66,9 s, -13,9 LUFS. Aguardando aprovação do Thiago. |
| 22/12/2026 | Claude Code (PC Thiago) | `p-2026-12-22-nostalgia-2012`: `[A]` **v4 aprovada pelo Thiago**, pronta para publicar (vídeo e capa em `02_finalizados`). Vira `[x]` quando ele confirmar que foi ao ar. Falta tirar o `L111` da postagem no Dashboard. |
| 22/12/2026 | Claude Code (PC Esposa) | Pauta de 24/12 "Feliz Natal: o presente que coloriu o mundo" **liberada** (saiu de "Em andamento agora") a pedido do Thiago, para continuar em outro PC. Prévia pronta, aguardando aprovação do visual. Prompt e referências em `conteudo/producoes/2026-12-24_feliz-natal-livro-colorido_reels/PROMPT-continuar.md`. |
| 24/12/2026 | Claude Code (nuvem) | Carrossel "O Natal é uma época mágica. E eu descobri isso num livro." (`[~]`), a partir de um relato enviado pelo Thiago: 9 lâminas em colagem (estilo e cores das referências do Thiago), legenda e texto alternativo prontos. **Aguardando aprovação do Thiago.** Não está no Dashboard, que não foi sincronizado (sem credencial na nuvem). |
| 24/12/2026 | Claude Code (nuvem) | Carrossel "O Natal é uma época mágica. E eu descobri isso num livro." **aprovado pelo Thiago** (`[A]`). Faltam: escolher data e hora, cadastrar no Dashboard e publicar no Instagram. Manter na legenda a linha de crédito das fotos (CC BY 2.0). |
| 24/12/2026 | Claude Code (nuvem) | Assumido o vídeo "Feliz Natal: o presente que coloriu o mundo" (`[~]`). O Thiago pediu outro estilo de desenho e gostou do **papel recortado**, igual ao do carrossel (exceção à silhueta da Regra 10, só neste vídeo). |
| 24/12/2026 | Claude Code (nuvem) | Vídeo "Feliz Natal: o presente que coloriu o mundo" pronto em papel recortado (30 s, com trilha). **Aguardando aprovação do Thiago.** O MP4 foi entregue na conversa (não vai para o Git); como gerar de novo está em `02-video-e-animacoes.md`. |
| 24/12/2026 | Claude Code (nuvem) | Carrossel "O Natal é uma época mágica. E eu descobri isso num livro." **publicado** (`[x]`), informado pelo Thiago. Ainda não cadastrado no Dashboard. O vídeo de Natal continua aguardando aprovação. |
| 24/12/2026 | Claude Code (nuvem) | Vídeo "Feliz Natal: o presente que coloriu o mundo" **aprovado pelo Thiago** (`[A]`) para 24/12 às 19h. Publicação manual pelo Thiago (Reels e TikTok). Falta atualizar a postagem `p-2026-12-24-asmr-natal` no Dashboard. |
| 24/12/2026 | Claude Code (nuvem) | Capa do Reel de Natal criada, a pedido do Thiago: "O presente que coloriu o mundo" (`midia/capa-reel.jpg`, 1080×1920). **Capa aguardando aprovação do Thiago**; o vídeo já está aprovado para as 19h. |
| 25/12/2026 | Claude Code (nuvem) | Vídeo "Livro × filme" de 26/12 pronto (28,5 s, com trilha e capa), no papel recortado do Natal a pedido do Thiago (exceção à Regra 10, só neste vídeo). **Aguardando aprovação do Thiago.** MP4 entregue na conversa; roteiro e como gerar de novo em `01-roteiro.md`. |
| 25/12/2026 | Claude Code (nuvem) | "Livro × filme": a versão em papel recortado **não foi aprovada** (muito igual ao Natal; o Thiago quer outras cores, visual e animação). Três estilos animados enviados a ele (`midia/tres-estilos.jpg`): livro pop-up, traço de tinta e caixa de luz. **Aguardando a escolha.** |
| 25/12/2026 | Claude Code (nuvem) | "Livro × filme": o Thiago prefere a **textura de colagem**, como no vídeo de Natal, mas com cores, visual e animação próprios. Duas amostras em colagem enviadas (`midia/dois-estilos-colagem.jpg`): A, livro pop-up; B, caixa de luz. **Aguardando a escolha.** |
| 25/12/2026 | Claude Code (nuvem) | Livro × filme (26/12): vídeo refeito em livro pop-up, com a paleta do Thiago, o beijo na chuva, menos textura e mais histórias do livro e da vida real do autor (51 s). Aguardando aprovação. |
| 25/12/2026 | Claude Code (nuvem) | 26/12: a pauta passa a ser só **Diário de uma Paixão**, com informações e curiosidades do livro. Prévia e capa prontas; falta o vídeo do Thiago para a abertura. No Dashboard, o título e o `L021` ainda precisam ser trocados. |
| 25/12/2026 | Claude Code (nuvem) | Diário de uma Paixão (26/12): textos refeitos como uma história narrada, a pedido do Thiago. Falta o trecho do beijo em arquivo para a abertura. |
| 25/12/2026 | Claude Code (nuvem) | Diário de uma Paixão (26/12): cena do beijo enviada pelo Thiago entrou na abertura. Vídeo e capa prontos, aguardando aprovação. |
| 25/12/2026 | Claude Code (nuvem) | Diário de uma Paixão (26/12): correção apontada pelo Thiago. No livro, a chuva pega os dois na canoa e o beijo é depois, perto da lareira. Vídeo atualizado, aguardando aprovação. |
| 25/12/2026 | Claude Code (nuvem) | Diário de uma Paixão: vídeo **aprovado pelo Thiago**, versão com a trilha, marcado `[A]` para 26/12 às 19h. Publicação manual por ele. |
| 26/12/2026 | Claude Code (nuvem) | Capa do Reel de Diário de uma Paixão: duas opções fiéis ao livro (`midia/capa-diario-canoa.jpg`, recomendada, e `midia/capa-diario-lareira.jpg`), além da do beijo na chuva (`midia/capa-diario.jpg`). **Aguardando a escolha do Thiago.** |
| 26/12/2026 | Claude Code (nuvem) | Pauta de 27/12 assumida e produzida: carrossel da Marian Keyes, com a dificuldade de cada irmã e o humor do livro (direção do Thiago). **Aguardando aprovação.** |
| 26/12/2026 | Claude Code (nuvem) | Carrossel da Marian Keyes: citações dos livros nas lâminas 3 a 6 (pedido do Thiago), transcritas de resenhas e ainda não conferidas no livro impresso. **Aguardando aprovação.** |
| 26/12/2026 | Claude Code (nuvem) | Carrossel da Marian Keyes: na lâmina de Tem Alguém Aí?, entrou a citação da mãe enviada pelo Thiago (tradução nossa). **Aguardando aprovação.** |
| 26/12/2026 | Claude Code (nuvem) | Carrossel da Marian Keyes: na lâmina de Melancia, entrou a citação da telenovela enviada pelo Thiago (texto em português do Pensador). **Aguardando aprovação.** |
| 26/12/2026 | Claude Code (nuvem) | Carrossel da Marian Keyes: na lâmina de Sushi, entrou a citação do divórcio enviada pelo Thiago (tradução nossa). **Aguardando aprovação.** |
| 26/12/2026 | Claude Code (nuvem) | Carrossel da Marian Keyes: as 7 lâminas refeitas com a estética aveludada do carrossel de Natal e as cores de praia (pedido do Thiago). **Aguardando aprovação.** |
| 27/12/2026 | Claude Code (nuvem) | Marian Keyes virou Reel animado a pedido do Thiago: colagem de tecido, narração com legenda sincronizada, só os trechos dos livros em tamanho grande, cores tiradas das capas. Vídeo e capa aguardando aprovação; o MP4 foi enviado ao Thiago e não está no GitHub. |
| 27/12/2026 | Claude Code (nuvem) | Reel da Marian Keyes, versão 2: narração mais calma, nomes corrigidos, letreiro grande na abertura, lado cômico de cada livro, legenda com maiúsculas e pontuação, cenas sem sobreposição (2 min 06 s). **Aguardando aprovação.** |
| 27/12/2026 | Claude Code (nuvem) | Reel da Marian Keyes, versão 3: na parte da Anna, saiu a cena do cachorro e entrou "ela tenta falar com o namorado, mas ele nunca responde" (pedido do Thiago); a mãe leva direto ao trecho (2 min 04 s). **Aguardando aprovação.** |
| 27/12/2026 | Claude Code (nuvem) | Reel da Marian Keyes: Thiago não gostou da voz e vai gerar a narração no ElevenLabs. Prompt único, com entonação e nomes em fonética, em `02-narracao-elevenlabs.md`. Quando os áudios chegarem, troco a voz e ressincronizo legenda, cenas e trilha. |
| 27/12/2026 | Claude Code (nuvem) | Conferência das estantes por 9 fotos do Thiago: 109 livros cadastrados, 31 exemplares a cadastrar, 5 não identificados. Lista e SQL das editoras (58) e dos títulos/autores (10) em `conteudo/acervo/2026-12-27_conferencia-fotos/`. **SQL ainda não rodado.** Atenção antes de usar em post: `L093` parece ser *O Capitão de Longo Curso* (não *Capitães da Areia*, afeta `ID-25`), e dos Harry Potter as fotos mostram os volumes 1, 5, 6 e 7 (não 1 a 4, afeta `ID-20`). |
| 27/12/2026 | Claude Code (nuvem) | HQs, lote 1 (20 fotos do Thiago; ainda vêm mais): 90 HQs lidas e prontas para cadastrar, `HQ001` a `HQ090`. Planilha e SQL em `conteudo/acervo/2026-12-27_hqs/`. **SQL ainda não rodado**; estado e preço dependem do Thiago. Não usar em post antes de entrarem no acervo. |
| 27/12/2026 | Claude Code (nuvem) | HQs, lote 2 (8 fotos novas; outras 6 eram repetidas): mais 29 HQs prontas para cadastrar, entre `HQ091` e `HQ123`, sendo 25 da série X-Men 2099 (faltam os nº 2, 3, 10 e 11). Total: 119. **SQL ainda não rodado**; estado e preço dependem do Thiago. |
| 28/12/2026 | Claude Code (nuvem) | **Marca nova aprovada pelo Thiago: Seboreando.** Guia, logos, cores, letras e exemplos de post em `docs/marca-seboreando/`. As peças já prontas ainda levam a marca antiga; antes de criar ou publicar uma peça, confirme com o Thiago qual marca usar. |
| 28/12/2026 | Claude Code (nuvem) | Teste do estilo "recortes de papel" para os vídeos (pedido do Thiago): cena de 12 s em duas versões de movimento, em `conteudo/producoes/2026-12-28_teste-estilo-papel/`. **Aguardando a aprovação dele**; até lá, a Regra 10 continua valendo. |
| 28/12/2026 | Claude Code (nuvem) | Teste do estilo "recortes de papel", **versão 2**: o Thiago pediu mais profundidade, textura e sombra; a cena virou caixa de luz em camadas (`cena-v2.js`, `previa-v2.jpg` na mesma pasta). **Aguardando a aprovação dele**; a Regra 10 continua valendo. |
| 28/12/2026 | Claude Code (nuvem) | Teste do estilo "recortes de papel", **versão 3**: o Thiago não gostou da moldura de papel; cena aberta até as bordas (`cena-v3.js`, `previa-v3.jpg`). **Aguardando a aprovação dele**; a Regra 10 continua valendo. |
| 29/12/2026 | Claude Code (nuvem) | Teste do estilo "recortes de papel", **versão 4**: a versão 3 com as técnicas da aula que o Thiago mandou (palavras recortadas em fios, sombra mais afastada, câmera que se aproxima, árvores perto da câmera). `cena-v4.js`, `previa-v4.jpg`. **Aguardando a aprovação dele**; a Regra 10 continua valendo. |
| 29/12/2026 | Claude Code (nuvem) | **Estilo dos vídeos aprovado pelo Thiago: recortes de papel (versão 4).** Substitui as silhuetas escuras: Regra 10 do `AGENTS.md`, `PIPELINE.md`, `identidade-dark.md` (seção 6) e modelos atualizados. **Todo vídeo novo começa por `conteudo/modelos/video-papel/`.** Vídeos já feitos em outro estilo não mudam. |
| 29/12/2026 | Claude Code (nuvem) | **Carrossel de apresentação do Seboreando pronto** ("não siga este perfil.", 7 lâminas em recortes de papel), com legenda, bio e textos alternativos em `conteudo/producoes/2026-12-29_apresentacao-seboreando-carrossel/`. Aguardando aprovação do Thiago; sem data. |
| 29/12/2026 | Claude Code (nuvem) | Carrossel de apresentação, versão 2, a pedido do Thiago: sombra das frases quase removida nas lâminas de fundo claro (3, 4 e 6), para facilitar a leitura. Regra anotada em `identidade-dark.md` (seção 6). Aguardando aprovação. |
| 29/12/2026 | Claude Code (nuvem) | **Regra nova do Thiago para todo conteúdo (Regra 12 do `AGENTS.md`):** `@seboreando` no canto inferior esquerdo de toda lâmina, xícara na primeira ou na última do carrossel, arroba discreto no Reels e logo com arroba no final. **Recortes de papel passam a valer também para posts e carrosséis (Regra 10).** Peças em `docs/marca-seboreando/assinatura/`; modelo novo em `conteudo/modelos/post-papel/`. O carrossel de apresentação é exceção (sem arroba) e continua aguardando aprovação. |
| 29/12/2026 | Claude Code (nuvem) | O Thiago trocou a foto e o arroba do Instagram para `@seboreando`; links do site atualizados. Carrossel de apresentação enviado a ele em versão final (sem arroba e sem a assinatura nova, a pedido dele); a legenda agora cita a troca de nome só no meio, para não estragar a surpresa. Aguardando o ok e a data. |
| 29/12/2026 | Claude Code (nuvem) | Carrossel de apresentação **aprovado pelo Thiago** (`[A]`) para 29/12 às 19h, publicação manual por ele. **Regra nova: 3 hashtags específicas por post**, no lugar de 5 (guias e `post:conferir` ajustados). O Dashboard tinha o ranking do Nicholas Sparks nesse mesmo horário, ainda como `ideia`: falta o Thiago remarcar por lá. |
| 29/12/2026 | Claude Code (nuvem) | Carrossel **"abri um sebo."** pronto para o perfil pessoal do Thiago (5 lâminas em recortes de papel, primeira pessoa, com `@seboreando` e a xícara no símbolo da última). Aguardando aprovação; sem data. Preços do site a conferir antes da divulgação. |
| 29/12/2026 | Claude Code (nuvem) | Carrossel "abri um sebo.": entrou a lâmina 2, "essa sou eu.", com foto enviada pela própria pessoa (agora são 6). A foto fica fora do GitHub. Segue aguardando aprovação. |
| 29/12/2026 | Claude Code (nuvem) | **Regra nova: gato e cachorro são sempre a gata tricolor e a cachorra Lhasa Apso da casa** (Regra 10). Recortadas em papel em `conteudo/modelos/post-papel/bichos.js`. Opção para o carrossel de apresentação de hoje: `laminas/02-com-a-gata.jpg` no lugar da `02.jpg`, se ainda não tiver sido publicado (a aprovada continua na pasta). |
| 29/12/2026 | Claude Code (nuvem) | Desenho da cachorra ajustado a pedido: testa lisa, cabelo repartido e olhos sem anel (`conteudo/modelos/post-papel/bichos.js`). |
| 29/12/2026 | Claude Code (nuvem) | Cachorra **redesenhada do zero** a partir de fotos novas (`conteudo/modelos/post-papel/bichos.js`). Aguardando o ok do desenho. |
| 29/12/2026 | Claude Code (nuvem) | Seis variações da cachorra para escolha em `conteudo/modelos/post-papel/estudos-cachorra/`. O desenho atual **não foi aprovado**; não usar a cachorra em peça nova até a escolha. |
| 29/12/2026 | Claude Code (nuvem) | Cachorra: a 4 e a 6 foram as preferidas; feitas de frente e na mesma posição (`4-e-6-de-frente.jpg`). Aguardando a escolha final. |
| 29/12/2026 | Claude Code (nuvem) | Cachorra **escolhida: a versão 6**. Já está no `conteudo/modelos/post-papel/bichos.js` (sentada, deitada, cabeça, olho fechado e com língua). Liberada para uso nas peças. |
| 30/12/2026 | Claude Code (nuvem) | **Postagens com o nome antigo (sebolinhas) retiradas do Instagram**, informado pelo usuário. Os `[x]` anteriores contam como "já publicado e depois retirado". **Não republicar nenhuma peça com o nome, o `@` ou o logo antigo**; aguardando a escolha de quais voltam com a marca nova. |
| 30/12/2026 | Claude Code (nuvem) | Mochileiro (31/12): narração contínua e com humor, storyboard de 17 quadros e texto com entonação para o ElevenLabs. **Regra nova de vídeo:** roteiro com storyboard aprovado, depois a voz, depois a animação (Regra 11 do `AGENTS.md`). |
| 30/12/2026 | Claude Code (nuvem) | `p-2026-12-30-como-funciona`: carrossel "o que é um sebo e como o nosso funciona" pronto, a pedido, para fixar no perfil (capa ajustada para avisar que é um guia). Aguardando aprovação. Retirada: dizer só que existe a opção, **sem citar cidade**. |
| 31/12/2026 | Claude Code (nuvem) | `p-2026-12-31-saga-2027` (Mochileiro): `[x]` publicado, informado por quem postou. No Dashboard, falta mudar a etapa para publicado. |
| 31/12/2026 | Claude Code (nuvem) | **Formato novo de roteiro para alguns reels:** narrar um assunto de dentro do livro, como uma história (detalhes no `conteudo/PIPELINE.md`, seção 5). Só o roteiro; o visual continua em papel. Exemplo de texto enviado para avaliação. |
