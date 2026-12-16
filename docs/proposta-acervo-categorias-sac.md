# Proposta: novidades, acervo completo, categorias e SAC

Situação: **proposta para aprovação.** Nenhuma linha de código foi alterada. As decisões do Thiago
(15/12/2026) já estão aplicadas; falta só a aprovação final do novo layout das categorias no celular.

---

## 1. Estante de novidades (página inicial)

**Hoje:** a página inicial mostra o acervo inteiro numa estante. Ao passar o mouse, o livro cresce
(lupa); ao clicar, ele abre com a prévia das páginas e o botão da sacola.

**Como fica:**
- A estante passa a mostrar **só os livros que acabaram de chegar**. Título da seção: **"Chegaram agora"**,
  com uma linha de apoio: *"Os últimos livros que entraram na loja. Passe o mouse para ver de perto."*
- Tudo o que existe hoje continua igual nessa estante: lupa ao passar o mouse, selo cobre
  "Chegou agora", clique que abre o livro com prévia, informações e "Adicionar à sacola".
- **Quantos livros:** os mais recentes, até preencher uma prateleira (de 8 a 12 livros, conforme a
  largura da tela). No celular, a prateleira rola para o lado, como hoje.
- **O que é "novidade":** o livro ganha a marca de novidade ao ser cadastrado no dashboard e a perde
  sozinho depois de um prazo.
  - **Decidido:** o livro fica como novidade por **15 dias**.
- **Se tiver poucas novidades** (menos de 4), a estante completa com os últimos livros cadastrados,
  para a seção nunca parecer vazia.

## 2. Botão para o acervo completo

O acervo completo precisa estar sempre a um clique. Ele aparece em **quatro lugares**:

1. **Logo depois da estante de novidades:** um botão verde, grande, centralizado:
   **"Ver o acervo completo (128 livros) →"**. O número mostra que há muito mais do que as novidades.
2. **No fim da própria prateleira:** o último "livro" da estante é um cartão
   **"Ver todos os livros →"**. Quem rola a prateleira para o lado chega nele naturalmente.
3. **No cabeçalho:** o link **"Acervo"**. Como o cabeçalho volta ao subir a página, o link fica sempre
   por perto.
4. **Na abertura:** o botão "Ver o acervo", que hoje desce até a estante, passa a abrir o acervo completo.

## 3. Página do acervo completo (`/acervo`)

**Disposição:** os livros em **grade**, lado a lado e um embaixo do outro, **sem linhas nem bordas**.
Só o espaço entre eles organiza a página.

| Tela | Livros por linha |
|---|---|
| Celular (375 px) | 2 |
| Tablet | 3 a 4 |
| Notebook | 5 |
| Monitor largo | 6 |

**Cada livro mostra, de cima para baixo:**
1. A **capa**, todas na mesma altura e alinhadas pela base. Livro que chegou há pouco ganha o pontinho
   cobre, como na estante.
2. O **título**, em até 2 linhas e com "…" se passar disso.
3. O **autor**, em cinza.
4. O **estado**, como um selo curto com ícone: **Ótimo**, **Bom** ou **Regular**. A descrição completa
   ("páginas amareladas pelo tempo") aparece quando o livro é aberto.
5. O **preço**, em destaque: **R$ 28,00**.

**Ao passar o mouse** (só no computador), a capa sobe 4 px e ganha uma sombra leve. Não há lupa aqui:
a lupa é a marca da estante de novidades.

**Ao clicar:** acontece exatamente o mesmo que na estante. A capa "voa" da grade para o centro da tela
e abre a ficha do livro, com:
- a prévia folheável das primeiras páginas;
- título, autor, editora, ano, estado completo e preço;
- **"Adicionar à sacola"**;
- uma faixa nova, **"Você também pode gostar"**, com 4 livros do mesmo gênero (veja a seção 5).

Ao fechar, a capa volta para o lugar dela na grade.

**Quantidade:** os primeiros 24 livros aparecem de uma vez. Os seguintes carregam sozinhos quando a
pessoa chega perto do fim da página, e há um botão "Carregar mais" para quem navega pelo teclado.

**Estado vazio:** se nenhum livro bater com os filtros, aparece *"Nenhum livro com esses filtros por
enquanto."* com dois botões: "Limpar filtros" e "Me avise quando chegar" (seção 5).

## 4. Filtros do acervo

**Filtros:**

| Filtro | Opções | Tipo |
|---|---|---|
| Busca | título, autor ou editora | campo de texto com sugestões |
| Gênero | Romance, Poesia, Clássicos, Não ficção… | várias ao mesmo tempo |
| Idade do leitor | Primeiros livros (0–6), Infantil (7–11), Juvenil (12+), Adulto | várias ao mesmo tempo |
| Estado | Ótimo, Bom, Regular | várias ao mesmo tempo |
| Preço | Até R$ 20, R$ 20–40, R$ 40–60, Acima de R$ 60 | uma faixa |
| Ordenar | Chegaram por último (padrão), Menor preço, Maior preço, Título A–Z | uma opção |

**Decidido:** entram outros gêneros. A lista proposta tem 14: Romance, Clássicos, Fantasia e ficção
científica, Suspense e policial, Poesia, Biografias, História, Não ficção e ensaios, Autoajuda e
bem-estar, Religião e espiritualidade, HQ e mangá, Didáticos e vestibular, Culinária, Arte e fotografia.

**No computador:** os filtros ficam numa coluna à esquerda, fixa enquanto a grade rola. Cada opção
mostra quantos livros tem: *"Romance (24)"*.

**No celular:** um botão **"Filtrar e ordenar"** abre uma folha que sobe de baixo. A folha termina com
o botão **"Ver 18 livros"**, cujo número muda enquanto a pessoa marca as opções.

**Acima da grade:**
- *"Mostrando 18 de 128 livros"*;
- os **filtros ativos como chips** removíveis ("Romance ✕", "Até R$ 20 ✕") e um link "Limpar tudo".

**Comportamento:**
- O filtro aplica na hora, sem botão de "aplicar" no computador.
- Os filtros vão para o endereço da página (por exemplo, `/acervo?genero=romance&idade=juvenil`).
  Assim dá para mandar o link a alguém, voltar no navegador sem perder a busca, e as categorias da
  página inicial levam direto ao acervo já filtrado.
- **Animação:** os livros que continuam na lista deslizam para a nova posição, os que saem somem em
  menos de 0,15 s e os que entram aparecem com um fade curto. Com "reduzir movimento" ligado, só fade.

## 5. Sugestões do que as pessoas estão procurando

Quatro peças, da mais simples à mais útil:

1. **"Procurados agora"**: uma faixa de chips logo abaixo da busca do acervo, por exemplo *Machado de
   Assis · Harry Potter · Livros para 7 anos · Clarice Lispector · Clássicos até R$ 20*. Um clique
   aplica a busca ou o filtro.
   - No começo a lista é **escolhida por vocês no dashboard**. Quando o site tiver movimento, ela passa a
     vir das buscas mais feitas na semana.
2. **Sugestões enquanto digita**: na busca do cabeçalho e na do acervo, a partir da 2ª letra, aparece
   uma lista com até 3 livros (capa, título e preço), até 2 autores e até 2 categorias. Funciona com
   setas e Enter, e a busca ignora acentos: "memorias" acha "Memórias".
3. **"Você também pode gostar"**: dentro da ficha do livro, 4 livros do mesmo gênero e da mesma faixa
   de idade, sem repetir o autor.
4. **"Não achou? A gente procura para você"**: quando a busca não encontra nada, a pessoa deixa o nome
   do livro e um contato. O pedido aparece no dashboard numa lista de **"Procuram-se"**. Isso vira
   termômetro do que comprar e motivo para voltar a falar com o cliente quando o livro chegar.
   - **Decidido:** o contato do "me avise" é o **WhatsApp**.

## 6. Nova seção de categorias ("Escolha por onde começar")

**Problema de hoje:** são oito cartões brancos de texto, todos iguais. Não fica claro que aquilo é
para escolher um tipo de livro, e "por gênero" e "por idade" ficam um ao lado do outro, competindo.

Três caminhos possíveis:

### Opção A: "Pilhas de livros" (recomendada)
- Um seletor de duas posições no topo: **[ Por tipo de história | Por idade do leitor ]**, com a pílula
  verde deslizando entre eles.
- Abaixo, cartões grandes. Cada um mostra uma **pilha de 3 capas reais** daquela categoria, levemente
  em leque, o **nome** em Fraunces, uma frase curta e **"Ver 24 livros →"**.
- Ao passar o mouse, as capas da pilha se abrem um pouco, como quem folheia.
- **Por que funciona:** as capas dizem "isto é uma prateleira de livros" sem precisar ler, e o número
  mostra que há o que escolher.
- **No celular:** os cartões viram uma fileira que rola para o lado, com 1,3 cartão visível para mostrar
  que há mais.

### Opção B: "Régua de idades"
- O gênero fica como uma fileira de chips grandes com ícones simples em linha (coração para romance,
  pena para poesia…).
- A idade vira uma **régua horizontal de crescimento**: 0–6 → 7–11 → 12+ → Adulto, com um desenho de
  broto que cresce até virar a cebolinha (o símbolo da marca) ao longo das faixas.
- **Por que funciona:** a ideia de "faixa de idade" fica óbvia, e a régua conversa com a marca.
- **Risco:** o desenho do broto precisa de ilustração bem-feita, ou fica infantil demais.

### Opção C: "Pergunta guiada"
- Uma frase que a pessoa completa: *"Estou procurando um livro de [romance ▾] para [um adulto ▾]"* e
  o botão **"Mostrar livros"**.
- **Por que funciona:** é a conversa do balcão do sebo, muito clara para quem compra presente.
- **Risco:** é mais lenta para quem só quer olhar.

**Decidido:** no computador fica a **opção A**. No celular, que é onde a maioria vai acessar, **nada de
rolar para o lado**:
- o seletor de duas posições fica no topo, grande e fácil de tocar;
- **Tipo de história:** cartões em **duas colunas**, cada um com a pilha de 3 capas, o nome e
  "24 livros →". Aparecem os 8 gêneros com mais livros, e o botão "Ver todos os 14 gêneros" abre os
  restantes ali mesmo, sem trocar de página;
- **Idade do leitor:** uma **escada vertical** de 4 faixas, com o broto crescendo de uma para a outra;
- tudo fica visível rolando só para baixo, como o resto da página.

Em todas as opções, cada categoria leva ao **acervo já filtrado** (seção 4).

## 7. SAC: atendimento por chat no site

### 7.1 Onde e como aparece
- Um botão redondo verde no **canto inferior direito**, com o ícone de balão e o texto "Fale com a
  gente" na primeira visita (depois fica só o ícone). No celular, ele sobe quando a barra da sacola
  aparece, para não cobrir nada.
- O botão **não aparece** no dashboard nem com a ficha de um livro aberta.
- O chat abre como um painel de 380 × 600 px no computador e em **tela cheia** no celular.
- O topo mostra o símbolo da sebolinhas, "Atendimento sebolinhas" e o estado:
  - *"A gente responde em poucos minutos"* (dentro do horário);
  - *"Fora do horário: deixe um recado"* (fora dele).
- A conversa fica salva no navegador da pessoa. Ao voltar ao site, ela continua de onde parou.

### 7.2 Primeira mensagem
> Oi! Aqui é a sebolinhas. Posso te ajudar com pedidos, entrega, trocas ou a achar um livro.
> Sobre o que você quer falar?

A mensagem vem com botões de atalho: **Meu pedido · Prazo e frete · Trocas e devoluções · Procuro um
livro · Quero vender livros · Falar com uma pessoa**.

A pessoa pode clicar num atalho ou escrever do jeito dela.

### 7.3 Respostas automáticas e gatilhos

O robô procura palavras-chave na mensagem, sem diferenciar maiúsculas nem acentos e aceitando erros
comuns de digitação. Quando a mensagem bate com mais de um assunto, ele pergunta qual dos dois a
pessoa quis dizer.

| Assunto | Gatilhos (exemplos) | Resposta automática | Passa para uma pessoa quando… |
|---|---|---|---|
| **Pedido** | pedido, compra, nº 1234, rastreio, rastrear, cadê, chegou, código | Pede o número do pedido (ou e-mail) e mostra o estado: *"Seu pedido #1234 foi enviado em 12/12 pelos Correios. Código: …"* | o pedido não é encontrado; está atrasado; ou a pessoa diz que não recebeu |
| **Prazo e frete** | frete, entrega, prazo, quanto tempo, envio, correios, CEP | Explica as formas de envio e pede o CEP para estimar prazo e valor | o CEP é de uma área sem entrega |
| **Trocas e devoluções** | troca, trocar, devolver, devolução, defeito, veio errado, rasgado | Explica a política (7 dias do recebimento, livro no mesmo estado) e pede o número do pedido e uma foto | **sempre** depois de coletar os dados: troca é decidida por vocês |
| **Estado do livro** | estado, conservação, amarelado, rasgado, grifado, dedicatória | Explica a escala Ótimo / Bom / Regular e se oferece para mostrar o livro | a pessoa pede uma foto extra de um livro específico |
| **Procuro um livro** | procuro, tem o livro, vocês têm, autor, nome de livro | Busca no acervo e mostra até 3 resultados com link. Se não achar, oferece o "me avise quando chegar" | a pessoa insiste num livro raro ou numa encomenda |
| **Pagamento** | pix, cartão, boleto, parcelar, pagamento, cobrança | Explica as formas de pagamento e o parcelamento | houve cobrança em dobro, pagamento sem confirmação ou estorno: **sempre** |
| **Vender ou doar livros** | vender, comprar meus livros, doar, doação, avaliar livros | Explica como o sebo avalia e compra, e pede cidade, quantidade aproximada e fotos | **sempre**: é uma negociação |
| **Retirada e endereço** | retirar, buscar, endereço, loja física, onde fica | Informa se há retirada, o endereço e o horário | — |
| **Reserva** | reservar, guardar, segurar o livro | Explica que o livro só é garantido depois do pagamento e oferece o link | a pessoa pede exceção |
| **Elogio** | obrigado, amei, adorei, ótimo | Agradece | — |
| **Reclamação** | absurdo, péssimo, nunca mais, reclame aqui, Procon, advogado, palavrões | Pede desculpas e avisa que vai chamar alguém da equipe | **imediatamente**, com prioridade alta |

### 7.4 Quando uma pessoa da equipe assume

A conversa sai do robô e vai para vocês quando:
1. a pessoa pede (*"falar com atendente"*, *"pessoa de verdade"*, *"humano"* ou o botão "Falar com uma
   pessoa");
2. o robô **não entende duas vezes seguidas**;
3. a pessoa responde **"não"** ao *"Isso resolveu?"* duas vezes;
4. aparece um gatilho de **reclamação**, que entra com prioridade alta;
5. o assunto é **sempre humano**: troca, problema de pagamento ou venda de livros;
6. o pedido informado **não existe** ou está **atrasado**.

**O que a pessoa vê:**
- **Dentro do horário:** *"Chamei alguém da equipe. Normalmente respondemos em até 10 minutos. Pode
  ficar à vontade: se você fechar o site, a conversa continua aqui quando voltar."* Quando a pessoa
  da equipe entra, aparece *"Ana entrou na conversa"*, com o nome e a foto dela.
- **Fora do horário:** *"Agora estamos fora do horário (seg. a sex., 9h às 18h; sáb., 9h às 13h).
  Deixe seu nome e um WhatsApp ou e-mail, que respondemos no próximo horário de atendimento."* Aparece
  então um formulário curto com nome, contato e mensagem.
- **Decidido:** o horário real ainda vai ser definido. O protótipo usa um horário fictício
  (seg. a sex., 9h às 18h; sáb., 9h às 13h), fácil de trocar no dashboard depois. O recado fora do
  horário pede **WhatsApp**.

### 7.5 Caixa de atendimento no dashboard
Um item novo no menu, **"Atendimento"**, com um contador vermelho de conversas esperando.

- **Três filas:**
  - **Aguardando vocês**: ordem de chegada, com as reclamações no topo;
  - **Com o robô**: só para acompanhar;
  - **Encerradas**.
- Cada conversa mostra o nome (ou "Visitante"), o assunto detectado, há quanto tempo a pessoa espera
  e a página em que ela estava.
- **Ao abrir uma conversa:**
  - **"Assumir"** coloca o seu nome na conversa e tira o robô dela;
  - o **histórico completo**, incluindo o que o robô já respondeu;
  - à direita, os **dados úteis**: pedidos da pessoa (se ela informou e-mail ou número) e os livros
    que viu;
  - **Respostas prontas** abrem com "/" (por exemplo, "/troca" ou "/pix"), editáveis antes de enviar;
  - **Nota interna** é amarela e só a equipe vê;
  - **"Devolver ao robô"** e **"Encerrar"**, que pergunta à pessoa *"Como foi o atendimento?"*
    (de 1 a 5).
- **Avisos:** um som discreto e a notificação do navegador quando uma conversa entra na fila
  "Aguardando vocês".
  - **Decidido:** por enquanto, os avisos ficam **só no dashboard**.

### 7.6 Privacidade (LGPD)
- O robô **nunca pede** senha, número de cartão ou CPF completo. Se a pessoa digitar um número de
  cartão, ele é escondido e o robô avisa que não deve ser enviado ali.
- As conversas ficam guardadas por **12 meses** e depois são apagadas. A pessoa pode pedir para apagar
  antes.
- No primeiro uso aparece um aviso curto: *"Guardamos esta conversa para te atender melhor. Ver
  política de privacidade."*

### 7.7 O que é protótipo e o que é produção
- **Protótipo (primeira entrega):** o chat, o robô e a caixa de atendimento funcionam de verdade, mas
  a conversa só passa do site para o dashboard **no mesmo computador**, em duas abas. Serve para
  testar o fluxo e as respostas.
- **Produção:** precisa de um serviço que leve as mensagens em tempo real entre o cliente e vocês.
  Opções:

  | Caminho | Como é | Custo aproximado* | Prós | Contras |
  |---|---|---|---|---|
  | **Próprio, com Supabase** | Nosso chat e nossa caixa, com banco e tempo real no Supabase | grátis no começo; cerca de US$ 25/mês depois | Visual 100% sebolinhas, tudo integrado ao dashboard | Mais trabalho para construir e manter |
  | **Crisp ou Tawk.to** | Chat pronto de outra empresa, colocado no site | Tawk grátis; Crisp grátis ou cerca de US$ 25–95/mês | Pronto em um dia, com aplicativo de celular para responder | Visual limitado; a caixa fica fora do nosso dashboard |
  | **WhatsApp Business (API)** | O botão do site abre o WhatsApp; o robô roda no WhatsApp | cobrança por conversa e plataforma intermediária | O cliente já usa o WhatsApp | O chat sai do site; configuração mais burocrática |

  \*Estimativas: confirmar os preços antes de decidir.
- **Decidido:** o caminho de produção fica para depois. Agora entra só o protótipo.

### 7.8 Como saber se está funcionando
Os números de acompanhamento ficam numa tela do dashboard:
- % de conversas resolvidas só pelo robô;
- tempo até a primeira resposta humana;
- nota média do atendimento;
- assuntos mais frequentes;
- perguntas que o robô não entendeu, que viram novas respostas.

## 8. Testes: bombardeio de agentes
Cada funcionalidade só fica pronta depois do bombardeio de agentes (regra no `CLAUDE.md`). Para estas
entregas, as personas são:
- alguém procurando presente para uma criança de 8 anos;
- quem já sabe o livro e vai direto à busca, com erro de digitação;
- alguém no celular, com conexão lenta, que só usa o polegar;
- quem navega só pelo teclado ou com leitor de tela;
- alguém que filtra, volta no navegador e compartilha o link;
- um cliente irritado com pedido atrasado no chat;
- quem tenta quebrar o chat (mensagens vazias, textos enormes, número de cartão, dez mensagens seguidas);
- a atendente com três conversas ao mesmo tempo no dashboard.

O resultado volta para você em forma de lista: bugs corrigidos, pontos fracos e sugestões para você
aprovar.

## 9. Ordem de trabalho (depois da sua aprovação)
Três agentes em paralelo, cada um com os próprios arquivos:
1. **Acervo:** estante de novidades, botões, página `/acervo`, filtros, sugestões e livros de exemplo
   com gênero e idade (hoje são só 10 livros de exemplo; o acervo ganharia uns 30, com capas
   provisórias).
2. **Categorias:** a nova seção, na opção que você escolher.
3. **SAC:** chat no site, robô, caixa de atendimento no dashboard e o documento do fluxo.

Depois vêm o bombardeio de agentes e a conferência no navegador. Por fim, eu te mostro o resultado.

---

## Resumo das decisões (15/12/2026)
1. **Novidade:** 15 dias.
2. **Gêneros:** a lista cresce para 14 (seção 4).
3. **"Me avise quando chegar":** WhatsApp.
4. **Categorias:** opção A no computador; no celular, duas colunas e escada de idades, sem rolar para
   o lado. Falta a aprovação deste formato.
5. **Horário do SAC:** fictício por enquanto (seg. a sex., 9h às 18h; sáb., 9h às 13h).
6. **Avisos de nova conversa:** só no dashboard.
7. **Produção do chat:** fica para depois.
