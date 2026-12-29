# Proposta: página "Categorias de conteúdo" no Dashboard

**Status:** página aprovada pelo Thiago em 26/12/2026 e implementada no mesmo dia. A troca da Regra 10 (colagem no lugar das silhuetas) ainda espera a confirmação dele. Escrita em 26/12/2026 por Claude Code (nuvem), a partir das respostas dele.

## O que é
Uma página que separa os conteúdos em **seis categorias, cada uma com a sua intenção**. Serve de guia para a equipe e para os agentes antes de criar qualquer peça. **Não é cronograma:** não tem datas, calendário nem lista de postagens (isso continua na tela Conteúdo).

## O que o Thiago decidiu
| Tema | Decisão |
|---|---|
| Público | Leitor de romance, fã de sagas e quem parou de ler |
| Objetivo dos próximos 3 meses | Vender livros |
| Lembrança da marca | "Me fez sentir algo" |
| Linha editorial | O que o livro faz sentir |
| Voz | Narradora sensível |
| Quadros | Você viu o filme? · Livro para o que você sente · Primeira página |
| Marca visual | Colagem de papel |
| Presença | Ninguém da equipe aparece |

## Avatares (respostas do Thiago em 26/12)
- **Principal:** a nostálgica das sagas, de 21 a 28 anos. Os outros dois públicos viram apoio.
- **Travas:** medo do estado do livro, falta de tempo e não conhecer a loja. Por isso entrou a categoria **Dar confiança**.
- **É uma hipótese:** o Thiago ainda não sabe quem compra hoje. Conferir com a idade dos seguidores e os salvamentos, e rever se não bater.
- **Por que combina:** 62 dos 126 livros são de 14 sagas (registro de 19/12 no `docs/STATUS.md`).
- **Idade e época:** quem tem de 21 a 28 anos em 2026 tinha de 7 a 14 em 2012. A onda mais forte para essa pessoa é a de Jogos Vorazes, Percy Jackson e A Seleção; Crepúsculo pega mais quem está perto dos 28.
- **Sai do foco das redes (continua à venda no site):** clássicos do vestibular, Jorge Amado, biografias e ensaios.
- **A divisão 6, 2 e 2 é sugestão** de Claude Code (nuvem), assim como os avatares de apoio.

## O que eu supus (o Thiago não respondeu; pode mudar)
1. **Quem vê:** só a equipe, dentro do Dashboard, com login.
2. **Para onde o post leva:** link da bio, até a ficha do livro no site.
3. **O que evitar:** propaganda insistente, aula de literatura, tendência vazia e polêmica.

## Onde fica e como funciona
- **Rota:** `/dashboard/conteudo/plano`, protegida pelo mesmo login do Dashboard.
- **Como chegar:** botão "Categorias" no topo da tela Conteúdo. Na página, um link "Conteúdo" volta. O item "Conteúdo" do menu continua marcado.
- **Só leitura:** o texto fica no código, num arquivo próprio (`src/data/planoConteudo.ts`). Para mudar, o Thiago pede a um agente. Editar pela tela exigiria banco de dados e fica fora desta versão.
- **Escolha rápida:** a tabela "O que você quer que aconteça hoje?" leva, por link, à categoria certa.
- **Celular:** uma coluna, sem rolagem lateral, toques de pelo menos 44 px. Cada categoria vira um bloco.
- **Sem carregamento nem erro de rede:** a página não busca dados.
- **Acessibilidade:** títulos em ordem, teclado e contraste AA. Sem animação além da entrada padrão do painel.

## Texto da página (versão 3: avatares e categorias)
*O Thiago pediu em 26/12: separar os conteúdos em categorias, para entender a intenção de cada conteúdo naquele dia. São estas as informações que vão para o site.*

### A nossa linha
**A gente conta o que o livro faz sentir.** Todo conteúdo parte daí. A categoria diz o que esse sentimento precisa provocar naquele dia.

### Com quem a gente fala
**Avatar principal: a nostálgica das sagas**
- Quem é: Tem de 21 a 28 anos. Cresceu com as sagas e hoje divide o dia entre trabalho, estudo e celular.
- O que sente: Saudade de quando um livro fazia perder o sono.
- O que quer: Voltar a um mundo em que já morou e ter a coleção na estante.
- Onde a gente encontra: Jogos Vorazes, Percy Jackson, Harry Potter, Os Instrumentos Mortais, A Seleção, Crepúsculo e Fallen.

| O que trava | Como o conteúdo responde |
|---|---|
| E se vier rasgado ou riscado? | Mostrar o estado de cada livro com honestidade, sem esconder marca. |
| Vou comprar e deixar parado. | Convidar para um capítulo, não para uma meta. |
| Nunca ouvi falar dessa loja. | Explicar como funciona, do pedido à entrega, e responder toda pergunta. |

**Avatares de apoio**
- A romântica: Chora com filme e livro e marca a amiga. Chega por Diário de uma Paixão, A Culpa é das Estrelas e Um Dia.
- Quem parou de ler: Lia muito e a rotina engoliu. Chega por filmes que já viu e por livros leves, como Melancia.

De cada 10 conteúdos, 6 falam com a nostálgica das sagas, 2 com a romântica e 2 com quem parou de ler.

### O que você quer que aconteça hoje?
| Se hoje a gente quer | A categoria é |
|---|---|
| Ser descoberta por gente nova | Emocionar |
| Mostrar que o livro vai além do filme | Despertar curiosidade |
| Ajudar alguém a escolher o que ler | Indicar |
| Ouvir quem já nos segue | Conversar |
| Mostrar que dá para comprar sem medo | Dar confiança |
| Levar um livro para a casa de alguém | Vender |

Cada conteúdo tem uma categoria só. Se parecer ter duas, escolha a que você mais quer que aconteça.

### As seis categorias

**Emocionar**
- Intenção: Fazer a pessoa sentir algo antes de pensar em comprar.
- A pessoa termina pensando: Isso mexeu comigo.
- Use no dia em que: Queremos ser lembrados e alcançar gente nova.
- Formatos: Vídeo narrado, carrossel de história, frase de livro
- Convite: Nenhum, ou só "marque quem precisa ver"
- Deu certo se crescer: Compartilhamentos
- Exemplos das nossas pautas: O Natal contado por O Caçador de Pipas; o vídeo Feliz Natal; a frase de O Pequeno Príncipe
- Quadro fixo: Primeira página
- Gancho para a nostálgica das sagas: Você tinha 11 anos e esperava uma carta que nunca chegou.

**Despertar curiosidade**
- Intenção: Mostrar que o livro guarda algo que a pessoa ainda não sabe.
- A pessoa termina pensando: Preciso descobrir o resto.
- Use no dia em que: Existe um filme famoso, um segredo ou um fato pouco conhecido.
- Formatos: Vídeo que revela aos poucos, encontro às cegas
- Convite: "O livro te conta"
- Deu certo se crescer: Vídeo assistido até o fim
- Exemplos das nossas pautas: Diário de uma Paixão, o livro e o filme; encontro às cegas com Morte Súbita
- Quadro fixo: Você viu o filme?
- Gancho para a nostálgica das sagas: A ideia de Jogos Vorazes nasceu trocando de canal.

**Indicar**
- Intenção: Ajudar quem quer ler e não sabe por onde começar.
- A pessoa termina pensando: Esse é para mim.
- Use no dia em que: Há uma ocasião ou um sentimento em comum: férias ou saudade.
- Formatos: Carrossel com 3 a 5 livros, ranking
- Convite: "Guarde para quando precisar"
- Deu certo se crescer: Vezes em que foi salvo
- Exemplos das nossas pautas: Livros leves para a praia; ranking do Nicholas Sparks
- Quadro fixo: Livro para o que você sente
- Gancho para a nostálgica das sagas: Qual saga reler quando a vida adulta cansa.

**Conversar**
- Intenção: Ouvir o leitor e criar laço com ele.
- A pessoa termina pensando: Aqui tem gente como eu.
- Use no dia em que: Queremos conhecer o público e aproximar quem já nos segue.
- Formatos: Pergunta em carrossel, enquete e caixinha nos stories
- Convite: "Conta para a gente"
- Deu certo se crescer: Comentários e respostas
- Exemplos das nossas pautas: Que livro marcou um momento da sua vida?; quantos livros você leu em 2026?
- Quadro fixo: Pergunta da estante
- Gancho para a nostálgica das sagas: Qual saga você nunca terminou?

**Dar confiança**
- Intenção: Tirar o medo de comprar um livro usado de uma loja que ainda não se conhece.
- A pessoa termina pensando: Posso comprar aqui.
- Use no dia em que: Alguém pergunta se é seguro, ou logo antes de um conteúdo de venda.
- Formatos: Carrossel explicativo, perguntas nos stories
- Convite: "Pergunte o que quiser"
- Deu certo se crescer: Perguntas e conversas iniciadas
- Exemplos das nossas pautas: Categoria nova: ainda sem pauta
- Quadro fixo: Sem susto
- Gancho para a nostálgica das sagas: O que "bom estado" quer dizer por aqui.

**Vender**
- Intenção: Apresentar um livro ou uma coleção que está à venda.
- A pessoa termina pensando: Quero esse na minha estante.
- Use no dia em que: O livro está disponível no site, com preço, e o público já foi aquecido pelas outras categorias.
- Formatos: Vídeo da coleção completa, ficha do livro
- Convite: "Veja o livro no link da bio"
- Deu certo se crescer: Toques no link e pedidos
- Exemplos das nossas pautas: Os Instrumentos Mortais completo; Os Heróis do Olimpo e As Crônicas dos Kane
- Quadro fixo: Coleção completa
- Gancho para a nostálgica das sagas: Os cinco Percy Jackson, juntos de novo.

Datas como Natal e Dia do Leitor são a ocasião, não a categoria: o post de Natal pode emocionar, indicar ou vender.

## Guia de apoio (não vai para a página)
*Texto da versão 1. Continua valendo para quem cria as peças: público, voz, quadros, visual e conferência.*

### 1. A nossa linha
**A gente conta o que o livro faz sentir.**
Resumo, qualquer lugar tem. A sebolinhas mostra o aperto no peito, a risada e a saudade que ficam depois da última página. Quem sente, quer ler.

### 2. Para quem a gente fala
| Quem | O que procura | Como a gente chega |
|---|---|---|
| Leitor de romance | Uma história que emocione de verdade | Pela cena que aperta o peito |
| Fã de sagas | Voltar a um mundo em que já morou | Pela saudade dos personagens |
| Quem parou de ler | Um motivo para recomeçar, sem culpa | Pelo filme que já viu e amou |

### 3. A nossa voz
Uma narradora sensível. Ela conta uma história em voz baixa, com frases curtas e palavras do dia a dia.
| A gente fala assim | A gente não fala assim |
|---|---|
| Todo dia, ele senta ao lado dela e lê a mesma história. | Confira a sinopse deste clássico do romance. |
| Tem livro que a gente fecha e fica olhando para o teto. | Leitura obrigatória para quem quer aprender mais. |
| Esse exemplar está esperando por você. | Últimas unidades! Compre já! |

### 4. Os três quadros
**Você viu o filme?** Para quem já amou a história na tela.
- Como é: vídeo narrado por texto. Começa numa cena que todos lembram e revela o que só o livro conta.
- Termina com: uma pergunta que só o livro responde.
- Combina com: Diário de uma Paixão, A Culpa é das Estrelas, Jogos Vorazes.

**Livro para o que você sente.** Para quem não sabe o que ler.
- Como é: carrossel. Um sentimento na capa e de 3 a 5 livros do acervo, com uma frase sobre o que cada um provoca.
- Termina com: "Guarde para quando precisar."
- Combina com: qualquer livro do acervo, escolhido pelo sentimento.

**Primeira página.** Para quem gosta de ser surpreendido.
- Como é: vídeo curto que conta, com as nossas palavras, como a história começa. O título só aparece no fim.
- Termina com: a capa e a frase "A próxima página é sua."
- Combina com: A Menina que Roubava Livros, Clube da Luta, Um Porto Seguro.

### 5. Do sentimento ao livro
| Se a pessoa sente | A gente indica |
|---|---|
| Saudade | Diário de uma Paixão, Uma Carta de Amor, Um Dia |
| Vontade de chorar | A Culpa é das Estrelas, Um Amor para Recordar, Marley & Eu |
| Frio na barriga | Crepúsculo, Fallen, A Seleção |
| Vontade de aventura | Jogos Vorazes, O Ladrão de Raios, Cidade dos Ossos |
| Vontade de rir | Melancia, Férias!, O Guia do Mochileiro das Galáxias |
| Vontade de levar um susto | O Silêncio dos Inocentes, Contos de Imaginação e Mistério |
| Falta de esperança | Extraordinário, O Pequeno Príncipe, A Cabana |
| Saudade da infância | Harry Potter e a Pedra Filosofal, As Crônicas de Nárnia, O Menino Maluquinho |

### 6. Como nos reconhecem
Colagem de papel: recortes, sombras suaves e livros que se abrem em cenas. Cada história tem as suas cores; o recorte, a letra e a assinatura @sebolinhas_ são sempre os mesmos. Poucas linhas e texturas, para descansar os olhos. Ninguém da equipe aparece.

### 7. O papel de cada lugar
| Lugar | Para que serve | O que vai |
|---|---|---|
| Reels e TikTok | Ser descoberta | Você viu o filme? e Primeira página |
| Carrossel | Ser guardada | Livro para o que você sente |
| Stories | Conversar | Enquetes e perguntas sobre o que cada um sentiu |
| Link da bio | Levar ao livro | A ficha do livro no site |

### 8. Do sentimento à venda
1. **Parar:** a primeira frase toca num sentimento ou numa lembrança.
2. **Sentir:** a história cresce, sem contar o final.
3. **Querer:** fica uma pergunta que só o livro responde.
4. **Encontrar:** um único convite, leve, para ver o livro no link da bio.

Um convite por peça. Só chamamos para comprar livro que está disponível e com preço no site.

### 9. O que a gente não faz
- Pressionar: nada de "compre já" ou contagem regressiva.
- Dar aula: ler é prazer, não dever.
- Seguir tendência que não tem a ver com livro.
- Entrar em polêmica entre leitores, autores ou política.
- Contar o final ou inventar curiosidade: todo fato tem fonte.

### 10. Como saber se está funcionando
| Pergunta | O que olhar |
|---|---|
| Emocionou? | Compartilhamentos e comentários que contam uma lembrança |
| Deu vontade de ler? | Vezes em que o post foi salvo |
| Levou ao livro? | Toques no link da bio |
| Vendeu? | Pedidos de livros que apareceram nos posts |

O primeiro mês serve para conhecer os nossos números. As metas vêm depois, a partir deles.

### 11. Antes de aprovar uma peça
- Dá para dizer, em uma palavra, o que ela faz sentir?
- A primeira frase faz alguém parar?
- Parece alguém contando uma história?
- Trata a leitura como prazer?
- Guarda o final do livro?
- Os fatos foram conferidos?
- Tem um convite só?
- O Thiago aprovou?

## Decisão que vem junto: Regra 10
**Resolvida em 29/12/2026:** o Thiago aprovou os recortes de papel em camadas e a Regra 10 foi trocada. O texto abaixo é o histórico.

A Regra 10 do `AGENTS.md` ainda diz que todo vídeo usa **silhuetas escuras com contorno de luz**. A colagem de papel vinha como exceção pedida peça a peça. Se o plano for aprovado, a Regra 10 e o `conteudo/PIPELINE.md` passam a dizer que a **colagem de papel** é a identidade dos vídeos, mantendo o resto (feito em código, sem IA nas cenas, layout 9:16).

## Cuidados
- **Cena de filme:** trechos têm direitos autorais e a rede pode bloquear. Como "Você viu o filme?" vai se repetir, a cena passa a ser recriada em colagem.
- **Primeira página:** a abertura é contada com palavras nossas, sem copiar o texto do livro.

## Ideia para depois (não incluída)
Mostrar a categoria em cada postagem do calendário, para ver a intenção de cada dia. Mexe nas postagens salvas no banco, por isso seria uma proposta à parte.

## Arquivos
- Novos: `src/app/dashboard/conteudo/plano/page.tsx`, `src/components/dashboard/conteudo/PlanoConteudo.tsx`, `src/components/dashboard/conteudo/plano.css`, `src/data/planoConteudo.ts`.
- Alterado: `src/components/dashboard/conteudo/ConteudoTela.tsx` (só o botão).

## Abordagens consideradas
- **Página fixa no Dashboard (escolhida):** simples, rápida e sem banco.
- **Página editável no Dashboard:** o Thiago mudaria o texto sozinho, mas exige tabela nova no Supabase, que esta nuvem não acessa.
- **Página pública:** mostraria a estratégia a clientes e concorrentes. Uma versão "no que a gente acredita" pode vir depois.
