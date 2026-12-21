# Auditoria do site, da loja e do dashboard (20/12/2026)

Pedida pelo Thiago: achar erros e incoerências, o que falta, o que pode melhorar e o que está certo.
Feita por Claude Code (PC Thiago), **só leitura**: nenhum código mudou e nenhum pedido foi criado no banco real.

- **Como:** cinco frentes (loja como cliente, compra e pagamento, segurança, dashboard, e Google, velocidade e
  acessibilidade), em 1440 e 375 px. Os casos graves foram repetidos com o código real num banco de teste local.
- **Suspeitas** estão marcadas. O resto foi visto no site publicado, lido no código ou repetido no teste.
- **Use os números para pedir o conserto** ("corrige o 4 e o 8"). Nada daqui entra em "Próximos passos aprovados" do
  `STATUS.md` antes do ok do Thiago (Regra 7).

## Resumo

A loja é bonita, consistente e bem construída: preço, frete e reserva são calculados no servidor, e nenhum dado de cliente
está exposto. Mas **ainda não está pronta para vender**. O que impede não é o visual. É o que acontece depois do pagamento, e
o que o site afirma sem ser verdade. **Não divulguem o link antes de resolver os itens 1 a 13.**

## 1. Resolver antes de divulgar a loja

**1. A venda não chega a vocês.** Nenhuma tela lê os pedidos reais, e o site não envia e-mail nem mensagem. Uma venda só
aparece na conta do Mercado Pago e na tabela `pedidos` do Supabase.
*Onde:* nenhum código lê a tabela `pedidos`; a tela Pedidos usa `src/data/dashboard.ts:96`.
*Correção:* pedidos reais no painel (já aprovado: Fase 4 do pagamento e item 4 da Rodada 2) e aviso de cada venda por e-mail ou
WhatsApp.

**2. O mesmo livro pode ser vendido duas vezes.** O editor do painel regrava todos os campos com o que estava na tela quando
abriu. Se alguém comprar nesse meio-tempo, salvar devolve o livro para "Disponível". No teste, ficaram dois pedidos pagos
pelo mesmo exemplar, sem nenhum alerta.
*Onde:* `src/components/dashboard/EditorLivro.tsx:139-155` e `src/lib/acervo/loja.ts:327-358`.
*Correção:* gravar só o que mudou, recusar se o livro mudou desde a abertura e impedir no banco que um livro de pedido online
volte à vitrine por edição.

**3. Preço e pagamento de teste, com a loja pública.** Os 127 livros estão a R$ 2,00. Mercado Pago e Melhor Envio estão em modo
de teste, então nenhuma compra de verdade é cobrada, mas o botão "Pagar agora" aparece para qualquer visitante.
*Correção:* esconder o pagamento online e deixar o pedido pelo WhatsApp até a virada para produção. Zerar os preços não
resolve (item 24).

**4. Quem volta do pagamento perde o próprio livro.** Se a pessoa sai do Mercado Pago e tenta pagar de novo, lê que o livro
"acabou de ser reservado por outra pessoa", e ele some da sacola. A reserva é dela mesma. Outra mensagem diz que "o link está
no seu e-mail", mas o site não envia e-mail.
*Onde:* `src/components/sacola/EtapaPagamento.tsx:265`, `:279` e `:308`.
*Correção:* guardar o link do pedido no aparelho e oferecer "Continuar pagamento".

**5. Pix ou boleto ainda não pago deixa a pessoa sem saída e o livro preso.** A página do pedido diz "Pagamento em análise" e
esconde o link para pagar. Quando o Pix vence, o livro não volta na hora: pode ficar preso por dias.
*Onde:* `src/app/pedido/[codigo]/page.tsx:119-157` e `supabase/migrations/20261220120000_pedidos_pagamento.sql:404-415`.
*Correção:* mostrar "Falta pagar" com o link, usar prazo fixo e liberar o livro quando a cobrança vencer.

**6. Quem paga atrasado por um livro já vendido lê "Pagamento aprovado! Já estamos separando seus livros".** O banco marca o
conflito, mas nem a página nem o painel mostram.
*Correção:* cancelar a cobrança quando a reserva vence, avisar o cliente da devolução e alertar vocês.

**7. Reembolso e contestação são ignorados.** O pedido continua "Pago", e vocês podem postar um livro já devolvido em dinheiro.
*Onde:* `src/lib/pagamento/mercadoPago.ts:142`.

**8. O chat promete e informa errado.**

| O que o chat diz | O que acontece |
|---|---|
| "Chamei alguém da equipe. Normalmente respondemos em até 10 minutos" e "Recebemos seu recado" | A mensagem fica no navegador do cliente. Vocês nunca a recebem |
| "Assim que ele chegar, te avisamos pelo WhatsApp" | O pedido de aviso feito pelo chat não é gravado |
| Retirada "na Vila Mariana, em São Paulo" | O endereço cadastrado é de Três Lagoas/MS |
| "Até 3x sem juros" | Pela proposta aprovada, os juros são do comprador |
| PAC para São Paulo por volta de R$ 16 | Na sacola, a cotação de teste dá R$ 31,24 |
| Consulta de pedido | Só conhece 13 pedidos inventados. Para o SB-1002, que existe, responde que não achou |
| "A conversa fica guardada por 12 meses" | Fica só no navegador do cliente, e some se ele limpar os dados |

*Onde:* `src/lib/sac/intencoes.ts` (linhas 115, 144, 149, 155, 164, 182, 191), `consultas.ts:33` e `:128`, `canal.ts:3`.
*Correção:* tirar essas respostas e pôr um botão de WhatsApp até existir um servidor para o chat.

**9. A retirada não diz a cidade.** A sacola e a página do pedido mostram rua, bairro e CEP. Junto com o item 8, alguém de São
Paulo pode pagar com "retirada grátis" e não ter como buscar.
*Onde:* `src/data/loja.ts:6-11`. *Correção:* "Retirar em Três Lagoas/MS", já na opção.

**10. Livro reservado aparece à venda.** Hoje são três, presos pelas compras de teste: L019, L125 e Mulherzinhas, o primeiro da
página inicial. O botão funciona, o frete é calculado, e só o último clique recusa. O Percy Jackson mostra "5 volumes
disponíveis" com o L125 reservado.
*Onde:* `src/lib/acervo/adaptador.ts:200-220` descarta a situação. *Correção:* selo "Reservado" e botão desligado.

**11. Falta o que a lei pede de uma loja online.** O site não mostra nome, CPF ou CNPJ, endereço e e-mail do vendedor
([Decreto 7.962/2013](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm), art. 2º), não confirma o
pedido na hora (art. 4º) nem explica a desistência em 7 dias (art. 5º e
[CDC, art. 49](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm)). Também não há política de privacidade.
*Correção:* rodapé com identificação e páginas de troca e privacidade. Confirmem o texto com um advogado.

**12. O CPF do comprador não é pedido.** A documentação do
[Melhor Envio](https://docs.melhorenvio.com.br/reference/inserir-fretes-no-carrinho) pede o CPF do destinatário para a etiqueta.
*Onde:* `src/app/api/pagamento/criar/route.ts:78-85`.

**13. Quatro falhas de segurança.** Nenhuma expõe dado de cliente hoje. O passo a passo fica fora deste repositório, que é
público: no PC Thiago, em `C:\Users\thiag\Documents\Sebolinha\auditoria-seguranca-2026-12-20.md`.

## 2. Erros que o cliente percebe

**14. A busca não encontra sagas.** "percy jackson" dá zero, com 5 volumes à venda. O mesmo acontece com "hush hush",
"instrumentos mortais" e "heróis do olimpo". No chat, "tem Percy Jackson?" recebe "Não entendi bem".
*Onde:* `src/lib/busca.ts:95` procura em título, autor, editora, gênero e idade, mas não em saga.

**15. "Ano 2000" em 126 livros sem ano cadastrado.** O editor também grava 2000 quando o campo fica vazio.
*Onde:* `src/lib/acervo/adaptador.ts:205` e `:233`; `EditorLivro.tsx:143`. *Correção:* esconder o ano vazio.

**16. "Cada exemplar tem foto de verdade", mas nenhum dos 127 tem.** As capas são provisórias, e "Folhear" mostra as mesmas duas
páginas de exemplo em todos. *Onde:* `src/components/Secoes.tsx:112`.

**17. "O estado do exemplar descrito" não existe.** 126 dos 127 livros dizem só "Bom". Num sebo, essa descrição é o que dá
confiança para comprar sem ver.

**18. O valor pode mudar sem aviso.** Se o preço ou o frete mudar enquanto a pessoa preenche, a cobrança sai com o valor novo. No
teste, a tela mostrava R$ 20,40 e a cobrança saiu por R$ 97,30.
*Onde:* `src/app/api/pagamento/criar/route.ts:135-144`. *Correção:* enviar o total visto e recusar se for diferente.

**19. "Sagas e kits (14)" abre 62 livros soltos**, em ordem alfabética, sem nenhum kit. Dentro da saga, a ordem segue o código do
livro: Os Heróis do Olimpo começa pelo volume 4. *Onde:* `src/data/livros.ts:228`.

**20. Link de livro que já saiu abre o acervo inteiro, sem aviso.** Como cada exemplar é único, todo link postado nas redes acaba
assim. *Correção:* "Este já foi. Veja parecidos".

**21. O botão Voltar do celular tira a pessoa da página.** Com a sacola, os filtros ou o pagamento abertos, sai da página em vez
de fechar. Quem entrou por um link sai do site. Fechar o pagamento também apaga o que foi digitado.

**22. A página do pedido conta a história errada.** "Enviado" e "Entregue" dizem "Já estamos separando seus livros", o rastreio
não tem link, e todo cancelamento diz que a reserva venceu. *Onde:* `src/app/pedido/[codigo]/page.tsx:113-118` e `:230`.

**23. "Procurados agora" sugere autores que não existem no acervo:** Machado de Assis e Clarice Lispector dão zero livros.
*Onde:* `src/data/procurados.ts:26` e `:29`.

**24. Livro sem preço aparece como "R$ 0,00"** na estante, na grade, na busca e na ficha. Só a sacola diz "A combinar".
*Onde:* `GradeLivros.tsx:93`, `Estante.tsx:345` e `:421`, `CampoBusca.tsx:210`, `LivroAberto.tsx:293`.

**25. Se o banco falhar, a loja põe à venda livros de exemplo.** *Onde:* `src/lib/acervo/servidor.ts:35` e `:41`.
*Correção:* um aviso de "voltamos já".

**26. Textos que se contradizem.**
- "o sebolinhas" na home e "a sebolinhas" no chat.
- A sacola vazia manda "reservar pelo WhatsApp", mas hoje se paga online, e adicionar não reserva.
- Erros do pagamento mandam pedir "pelo WhatsApp", sem link.
- "Pagar agora", "Finalizar pedido" e "Ir para o pagamento" são a mesma etapa.
- A busca sem resultado fala em "esses filtros" quando não há filtro.
- O chat diz que compra livros por Pix; a home diz que tudo é do acervo pessoal.

**27. Casos raros do pagamento.** Pedido cancelado por prazo e pago depois não é mais conferido se o aviso falhar. Pagamento sem
valor informado vira "Pago" sem alerta. Cancelar um pedido à mão deixa o livro preso. O checkout aceita nome "--" e DDD 00.

## 3. Dashboard

| Tela | Dados |
|---|---|
| Acervo, Conteúdo e Procuram-se | Reais, do banco |
| Visão geral, Pedidos, Atendimento, sino e contadores do menu (menos o de Procuram-se) | Inventados, sem nada que avise |
| Clientes, Relatórios e Configurações | Vazias |

**28. Telas com dados inventados.** A Visão geral mostra 1.236 livros disponíveis e R$ 4.872 em vendas. O acervo tem 127 livros e
nenhuma venda de verdade. Ela também diz que livro sem foto "fica fora da vitrine", mas os 127 estão sem foto e no site.
*Onde:* `src/app/dashboard/page.tsx`, `FaixaAlertas.tsx:54` e `Painel.tsx:33`.
*Correção:* uma faixa "dados de exemplo" já, e dados reais depois.

**29. Botões que não fazem nada.** Sino e busca geral, em todas as telas; "Cadastrar livro", "Rever o preço" e "Responder", na Visão
geral; "Marcar como enviado", "Imprimir etiqueta", "Lembrar do Pix", "Copiar rastreio" e "Falar com o cliente", em Pedidos.
*Onde:* `Painel.tsx:394-419` e `PedidosTela.tsx:389-417`.

**30. Uma pessoa desfaz o trabalho da outra.** No Acervo, quem salva por último regrava tudo. No teste, um preço recém-trocado voltou
ao antigo quando a outra pessoa salvou uma observação. No Conteúdo, uma aba que ficou sem internet pode apagar a legenda nova.
*Onde:* `src/lib/acervo/loja.ts:343` e `src/components/dashboard/conteudo/loja.ts:262`.
*Correção:* gravar só o campo alterado, a mesma do item 2.

**31. Editar só o preço muda outros dados.** O ano vazio vira 2000, e o gênero é recalculado: *Clube da Luta* sai de suspense,
*A Cabana* sai de religião e *O Menino Maluquinho* vira fantasia. *Onde:* `EditorLivro.tsx:143` e `src/lib/acervo/loja.ts:266`.

**32. Livro novo entra com dados que ninguém escolheu.** O formulário já vem com "Ótimo, sem marcas de uso" e "com foto", e o código
sai fora da sequência L. Mulherzinhas, o único cadastrado pelo painel, está com esse estado e com ano 2000: confiram.
*Onde:* `EditorLivro.tsx:64` e `:70`; `src/lib/acervo/loja.ts:252-262`.

**33. Preço errado passa.** Vazio grava R$ 0,00, "1.500" vira R$ 1,50 e "1.299,90" é recusado. "Alterar preços" aceita zero e não tem
desfazer. *Onde:* `EditorLivro.tsx:133` e `PrecoEmMassa.tsx:104-109`.

**34. No celular quase não dá para editar um livro.** O lápis, único caminho, aparece cortado em 375 px e some em 360 px.
*Onde:* `TabelaAcervo.tsx:261-271`. *Correção:* tornar a linha inteira tocável.

**35. O painel perde a ligação entre livro e pedido.** Salvar um livro vendido online apaga o número do pedido. Dá para excluir, ou
vender no balcão, um livro que alguém está pagando, sem nenhum aviso. *Onde:* `src/lib/acervo/loja.ts:292-293` e `:410-424`.

**36. Datas erradas.** Para o painel, "hoje" é sempre 15/12/2026, então o filtro "Hoje" não mostra os livros de hoje. Cadastrar depois
das 21h grava o dia seguinte. *Onde:* `src/data/dashboard.ts:4`, `Periodo.tsx:27` e `EditorLivro.tsx:69`.

**37. Conteúdo.** "Nova postagem" grava uma postagem vazia mesmo se você fechar. A página da postagem diz "Não encontrei essa
postagem" enquanto carrega. Nada avisa que um livro divulgado foi reservado: o kit Percy Jackson de 20/12 inclui o L125.

**38. Menores.** Esc fecha o formulário sem perguntar. Sem conexão com o banco, o Acervo diz "Não encontrei esse título". Exportar
ignora o filtro escolhido.

## 4. Cadastro dos livros (conferir com o exemplar na mão)

- **Faltando:** ano em 126 livros, editora em 70, autor em 5 (L050, L057, L066, L076, L087).
- **Título e autor trocados:** L074. É *Lira dos Vinte Anos*, de Álvares de Azevedo.
- **À venda com título em dúvida:** L056 ("título a confirmar"), L072, L075, L076, L100 e L101.
- **Autor dentro do título:** L055, L072 e L077. **Duas editoras:** L013 e L014.
- **Título incompleto ou diferente do oficial:** L090 (*Um Homem de Sorte*), L096 (*Os Pastores da Noite*), L046 (*Dezesseis
  Luas*), L047 (falta *O Beijo das Sombras*).
- **Conferir na capa, não reconheci:** L057, *O Arqueiro*, na saga Rangers; e L101, *Um Doce Olhar*, de José Mauro de
  Vasconcelos.
- **Sagas incompletas:** Harry Potter tem 4 de 7, e As Crônicas dos Kane não tem o volume 1. Vale avisar na faixa da saga.
- **Idade:** *O Cortiço* e *Vidas Secas*, leituras de escola, estão em "Adulto, 18 anos ou mais".
- **Novidades:** os 127 entraram nos dias 16 e 17/12, então todos dizem "Chegou agora" e quase todos perdem o selo juntos em
  1º/01. A estante da home mostra os 12 primeiros em ordem alfabética.

## 5. Google, velocidade e acessibilidade

**39. Nenhum livro tem página própria.** Todos abrem dentro do acervo, sem endereço que o Google reconheça.
*Onde:* `src/components/acervo/GradeLivros.tsx:59` (botão, não link). *Correção:* página `/livro/...` com título, preço e estado.

**40. Link compartilhado sai sem capa, título ou preço** no WhatsApp e no Instagram, que são o canal principal da loja.
*Onde:* `src/app/layout.tsx:22-26` (sem Open Graph).

**41. `robots.txt` e `sitemap.xml` não existem**, e não há nenhuma medição de visitas, buscas ou vendas.

**42. A home demora em celular simples.** No teste de laboratório, "Ver o acervo" aparece depois de 6 s em rede rápida e 8,5 s em
rede lenta, porque nasce invisível até o JavaScript carregar. Antes disso, tocar na sacola não faz nada.
*Onde:* `src/app/page.tsx:18-33` e `src/components/Secoes.tsx:28-48`.

**43. Toques lentos no celular simples:** aplicar filtros e abrir a ficha levam cerca de 0,8 s (o bom é até 0,2 s). *Suspeita:* a
animação que acompanha todas as capas.

**44. Peso e distância.** As fontes são 300 KB dos 731 KB da home. O servidor roda em Washington e o banco fica em São Paulo.

**45. Leitor de tela e teclado.** O frete calculado não é anunciado (`EtapaPagamento.tsx:491-510`). O foco se perde ao voltar para
a sacola e ao fechar a prévia. O campo "Número" usa o preenchimento automático de complemento (`EtapaPagamento.tsx:581`).

## 6. Documentação e repositório

**46. O repositório está público**, com inventário, endereço, WhatsApp e e-mail do Thiago. Leva também 121 MB de skills em
`.claude/`, algumas com aviso "All rights reserved". `docs/SETUP-OUTRO-PC.md` e quatro linhas do STATUS ainda dizem que é privado.

**47. Documentos desatualizados.** `docs/ARQUITETURA.md` diz que não há backend. O `AGENTS.md` lista 1 variável de ambiente (são
14), não cita Supabase na stack, não traz `supabase/` nem `src/app/api/` no mapa e aponta para uma seção "Testes" que não existe.
O PDF do guia de marca não está em `docs/referencias/`.

**48. O `STATUS.md` passou de 66 KB** e tem linhas vencidas (35, 36, 88, 91, 96, 200, 235, 244, 251). A linha 241 diz que o aviso
automático do Mercado Pago cancelou o SB-1001. Pelo código, um aviso de cobrança vencida não cancela nada, então o aviso real ainda
precisa de prova: procurar "[pagamento] aviso order" nos logs da Vercel.

**49. O banco não pode ser recriado a partir do projeto.** As tabelas `livros`, `perfis`, `postagens` e `etapas_conteudo` não estão em
`supabase/migrations/`.

**50. Todo envio ao GitHub republica o site**, até quando só muda o STATUS. A Vercel tem a opção "Ignored Build Step" para pular.

## 7. O que falta

1. **Aviso de venda e pedidos reais no painel** (item 1), com etiqueta, rastreio e conferência com o Mercado Pago.
2. **E-mail de confirmação** para o cliente, com resumo, link do pedido e prazo de postagem.
3. **Preços reais, fotos reais e uma frase de estado por livro.**
4. **Identificação do vendedor, troca, desistência e privacidade** (item 11).
5. **WhatsApp visível** no rodapé, na ficha e em "Pedido não encontrado". Hoje, antes da compra, só aparece na retirada.
6. **"Acompanhar pedido"** por código e WhatsApp, para quem perdeu o link.
7. **Página de cada livro e cartão de compartilhamento** (itens 39 e 40).
8. **Cópia de segurança do banco.** O Supabase grátis não faz backup e pausa o projeto depois de 1 semana sem uso.
9. **Plano da Vercel.** O grátis é só para uso não comercial, e a Vercel pode desligar o site. O Pro custa US$ 20 por mês.
10. **Domínio próprio** e medição de visitas.
11. **Regra fiscal do envio** (declaração de conteúdo eletrônica ou nota): confirmem com um contador.
12. **Testes automáticos** para compra, reserva e busca. Hoje cada conferência é manual.

## 8. O que pode melhorar

- **Primeira tela:** dizer logo que são livros usados, a faixa de preço e que entregam em todo o país. Hoje só diz "Sebo online" e
  o nome.
- **Frete antes dos dados pessoais,** já na sacola. O prazo precisa dizer "depois da postagem".
- **"Leve mais, quase no mesmo frete":** no teste para São Paulo, 1 livro custa R$ 21,72 e 3 custam R$ 23,88. É o melhor argumento de
  venda que vocês têm, e o site não mostra.
- **Kits de verdade:** um cartão por saga, com preço fechado e os volumes que faltam.
- **Estante da home escolhida a dedo,** com kits. Hoje nenhum aparece lá.
- **Gêneros vazios:** 5 dos 14 abrem sem nenhum livro. Melhor esconder até ter.
- **Frete mais barato para livro:** perguntem nos Correios sobre o Registro Módico, que não está no Melhor Envio.
- **"Vendi" rápido no Acervo,** com valor e canal. Sem isso, venda de balcão ou por WhatsApp não entra em relatório nenhum.
- **Boleto:** considerem desligar, porque prende um exemplar único por dias.
- **Filtros:** Idade e Preço primeiro, e o título acompanhando o filtro escolhido.
- **Chat só com o ícone no celular:** hoje cobre preços.
- **Quem está por trás:** nome e foto da dona, avaliações e fotos dos pacotes dão confiança.

## 9. O que está bom e certo

- **Identidade:** visual limpo, próprio e igual em todas as telas; o texto da dona diferencia a loja.
- **Dinheiro:** preço e frete são recalculados no servidor, e o navegador não manda valores. O total bate entre banco, Mercado Pago e
  página do pedido.
- **Reserva:** é tudo ou nada, até com várias pessoas disputando o mesmo livro.
- **Pagamento:** só vale depois de consulta ao Mercado Pago. Um aviso falso não muda nada, e um repetido não estraga.
- **Privacidade:** visitante não lê os pedidos, o cadastro de contas está fechado, e a página do pedido exige link secreto.
- **Senhas e chaves:** nenhuma no código nem no histórico.
- **Checkout:** endereço preenchido pelo CEP, CEP inexistente recusado com clareza, total no botão e opção mais barata marcada.
- **Busca:** tolera erro de digitação ("harry poter" acha os 4) e sugere o autor certo.
- **Filtros:** as 30 opções ativas batem com o resultado. O Voltar fecha a ficha e mantém a posição.
- **Painel:** Acervo, Conteúdo e Procuram-se funcionam com dados reais. O que uma pessoa muda aparece na hora para a outra, e o Conteúdo
  guarda a edição sem internet e envia depois.
- **Celular:** sem rolagem lateral, alvos de toque de 44 px (só os atalhos do acervo têm 42) e nenhum erro inesperado no console.
- **Acessibilidade:** contraste aprovado, foco visível, "Pular para o conteúdo" e animação reduzida respeitada.
- **Código:** tipos, lint e dependências sem nenhum problema. As páginas quase não "pulam" ao carregar.

## 10. Ordem sugerida (pacote 1 aprovado pelo Thiago em 21/12/2026; os outros aguardam)

1. **Parar de informar errado e fechar a segurança** (consertos pequenos): itens 3, 8 a 10, 13 a 16, 23 a 26 e a faixa "dados de
   exemplo" do 28.
2. **Venda de ponta a ponta:** itens 1, 2, 4 a 7, 12, 18, 22, 27, 30 e 35. É a Fase 4 do pagamento, já aprovada, somada a estes
   consertos. Precisa de proposta antes do código (Regra 1).
3. **Painel confiável para duas pessoas:** itens 29, 31 a 34 e 36 a 38.
4. **Preparar a abertura** (vocês, em paralelo): preços, fotos, uma frase de estado por livro (item 17), cadastro (seção 4), textos
   legais (item 11), planos da Vercel e do Supabase, domínio, credenciais de produção e uma compra real, com estorno.
5. **Ser encontrado e vender mais:** itens 19 a 21, 39 a 45 e a seção 8.
6. **Arrumar a casa:** itens 46 a 50. Não mexem no que o cliente vê.

Sem código, já dá para fazer hoje: não divulgar o link, voltar o repositório a privado (instruções no arquivo de segurança) e
começar os preços e as fotos.

## 11. Não testado

- Compra real por Pix, cartão e boleto, estorno e vencimento de verdade. Nenhum pedido chegou a "Pago" em produção.
- Melhor Envio de produção, iPhone, aparelho físico e leitor de tela de verdade.
- Cartão de compartilhamento dentro do WhatsApp e do Instagram, e a situação do site no Google.
- Regras reais das tabelas criadas fora do repositório.
