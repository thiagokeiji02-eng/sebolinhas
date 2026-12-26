# Proposta: página "Plano de conteúdo" no Dashboard

**Status:** aguardando a aprovação do Thiago. Escrita em 26/12/2026 por Claude Code (nuvem), a partir das respostas dele.

## O que é
Uma página que explica **o que a sebolinhas publica, para quem, com que voz e por quê**. Serve de guia para a equipe e para os agentes antes de criar qualquer peça. **Não é cronograma:** não tem datas, calendário nem lista de postagens (isso continua na tela Conteúdo).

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

## O que eu supus (o Thiago não respondeu; pode mudar)
1. **Quem vê:** só a equipe, dentro do Dashboard, com login.
2. **Para onde o post leva:** link da bio, até a ficha do livro no site.
3. **O que evitar:** propaganda insistente, aula de literatura, tendência vazia e polêmica.

## Onde fica e como funciona
- **Rota:** `/dashboard/conteudo/plano`, protegida pelo mesmo login do Dashboard.
- **Como chegar:** botão "Plano de conteúdo" no topo da tela Conteúdo. Na página, um link "Conteúdo" volta. O item "Conteúdo" do menu continua marcado.
- **Só leitura:** o texto fica no código, num arquivo próprio (`src/data/planoConteudo.ts`). Para mudar, o Thiago pede a um agente. Editar pela tela exigiria banco de dados e fica fora desta versão.
- **Índice:** no computador, uma lista das seções acompanha a rolagem; no celular, a lista aparece no começo da página.
- **Celular:** uma coluna, sem rolagem lateral, toques de pelo menos 44 px. As tabelas viram listas.
- **Sem carregamento nem erro de rede:** a página não busca dados.
- **Acessibilidade:** títulos em ordem, índice como navegação, teclado e contraste AA. Sem animação além da entrada padrão do painel.

## Texto da página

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
A Regra 10 do `AGENTS.md` ainda diz que todo vídeo usa **silhuetas escuras com contorno de luz**. A colagem de papel vinha como exceção pedida peça a peça. Se o plano for aprovado, a Regra 10 e o `conteudo/PIPELINE.md` passam a dizer que a **colagem de papel** é a identidade dos vídeos, mantendo o resto (feito em código, sem IA nas cenas, layout 9:16).

## Cuidados
- **Cena de filme:** trechos têm direitos autorais e a rede pode bloquear. Como "Você viu o filme?" vai se repetir, a cena passa a ser recriada em colagem.
- **Primeira página:** a abertura é contada com palavras nossas, sem copiar o texto do livro.

## Arquivos
- Novos: `src/app/dashboard/conteudo/plano/page.tsx`, `src/components/dashboard/conteudo/PlanoConteudo.tsx`, `src/components/dashboard/conteudo/plano.css`, `src/data/planoConteudo.ts`.
- Alterado: `src/components/dashboard/conteudo/ConteudoTela.tsx` (só o botão).

## Abordagens consideradas
- **Página fixa no Dashboard (escolhida):** simples, rápida e sem banco.
- **Página editável no Dashboard:** o Thiago mudaria o texto sozinho, mas exige tabela nova no Supabase, que esta nuvem não acessa.
- **Página pública:** mostraria a estratégia a clientes e concorrentes. Uma versão "no que a gente acredita" pode vir depois.
