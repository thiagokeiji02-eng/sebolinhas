# Proposta: quem assina as HQs (Marvel, DC e autores)

31/12/2026, por Claude Code (PC Thiago), a pedido do Thiago. **Aguardando aprovação.** A única parte já pronta, à espera do ok para publicar, é a linha do autor sumir nas HQs sem autor. O resto só começa depois da aprovação.

## 1. O problema
- Das 163 HQs, 145 estavam com o autor "A definir". As outras 18 têm os autores lidos na capa.
- Você pediu que "A definir" não apareça nas HQs.
- Já feito, aguardando o seu ok para publicar: nas HQs sem autor, a linha some.
- Falta decidir o que entra no lugar.

## 2. O que recomendo
Separar duas informações:
- **Marca** (a dona dos personagens ou o selo da capa: Marvel, DC, Image, Vertigo): toda HQ tem, e é o que a maioria das pessoas procura.
- **Autores** (roteiro e arte): só entram quando confirmados.

**Por que não pôr "Marvel" no campo do autor**
- Marvel é a dona dos personagens, não quem escreveu.
- A busca do site passaria a sugerir "Marvel" como se fosse um autor.
- As sugestões "Você também pode gostar" evitam repetir autor. Elas deixariam de indicar outras HQs da Marvel.

**Marca não é o mesmo que editora.** No acervo há HQs da Marvel publicadas no Brasil pela Abril e outras pela Panini. A
editora continua aparecendo como hoje, na página da HQ.

## 3. Como fica na tela
| HQ | No acervo | Na página da HQ |
|---|---|---|
| Homem-Aranha 2099 nº 2 | Marvel | "Marvel" e, depois que os créditos forem conferidos na revista (seção 5), "Roteiro: Peter David · Arte: Rick Leonardi" |
| Um Conto de Batman: Faces, parte 1 de 3 | DC · Matt Wagner | "DC" e "Matt Wagner" (já lido na capa) |
| Batman/Spawn: Guerra Infernal | DC e Image | "DC e Image" e Doug Moench, Chuck Dixon, Alan Grant e Klaus Janson (já lidos na capa) |

- **Filtro novo "Marca":** aparece no acervo ao escolher HQs, com Marvel, DC e outras. Encontros entre marcas aparecem nas duas: Batman/Spawn aparece em DC e também em Image.
- **Busca:** também passa a achar por "marvel" ou "dc".
- **Dashboard** (o painel de gestão): o cadastro da HQ ganha um campo "Marca", com a lista para escolher.

## 4. As marcas das 163 HQs, já separadas
A separação foi feita pelo título e pelos personagens de cada HQ.

| Marca | HQs |
|---|---|
| Marvel | 132 |
| DC | 16 |
| DC, selo Vertigo (uma linha da DC) | 4 |
| DC e Dark Horse (Batman versus Predador) | 5 |
| DC e Marvel (encontros) | 3 |
| Image (Ângela) | 2 |
| DC e Image (Batman/Spawn) | 1 |
| **Total** | **163** |

## 5. Os autores: o que dá para confirmar
Dois catálogos grandes de quadrinhos (Guia dos Quadrinhos e Grand Comics Database) pedem verificação de que é uma
pessoa acessando. Por isso, o Claude parou ali e não tentou contornar.

Na Wikipédia em inglês, foram confirmados os autores de três séries originais. Elas cobrem 71 das 145 HQs sem autor.

| Série | HQs | Roteiro | Arte | Fonte |
|---|---|---|---|---|
| Homem-Aranha 2099 | 39 | Peter David | Rick Leonardi | https://en.wikipedia.org/wiki/Spider-Man_2099 |
| X-Men 2099 | 29 | John Francis Moore | Ron Lim | https://en.wikipedia.org/wiki/X-Men_2099 |
| Marvels | 3 | Kurt Busiek | Alex Ross | https://en.wikipedia.org/wiki/Marvels |

- **Cuidado:** esses créditos são da série americana. Em alguns números, a revista brasileira pode trazer outras histórias e outros artistas.
- **Sobre a arte:** na Wikipédia, o artista citado é o desenhista principal do começo da série. Outros artistas podem ter desenhado números seguintes.
- **Antes de gravar:** você abre uma revista de cada série e confere os créditos na primeira página.
- **As outras 74:** entram aos poucos. Você tira com o celular uma foto da página de créditos e o Claude lê.
  Enquanto isso, elas mostram só a marca, sem "A definir".

## 6. Outros caminhos
| Caminho | Ponto forte | Ponto fraco |
|---|---|---|
| Só "Marvel" ou "DC" no campo do autor | Rápido | Os três problemas da seção 2 |
| Só os autores, sem marca | O mais completo | Deixa 74 HQs sem nada até a conferência |
| **Marca e autores juntos (recomendado)** | Resolve as 163 agora e melhora com o tempo | Precisa de um campo novo no banco de dados (a lista onde ficam os livros) |

## 7. Três dúvidas pequenas
- **Idade sem livro.** Os gêneros sem livro já saíram da página inicial e do filtro. Isso está pronto e também espera o seu ok para publicar. A faixa "Primeiros livros (0 a 6 anos)" também está vazia e ainda aparece, com zero, no filtro de idade do acervo. **Recomendo** esconder do mesmo jeito até chegar o primeiro livro.
- **Ordem dentro da saga.** No acervo, quem escolhe uma saga vê primeiro os volumes com foto (a ordem que você escolheu para o acervo). Com isso, Homem-Aranha 2099 não começa pelo nº 1. **Recomendo** que, só quando a pessoa escolhe uma saga, a lista siga o número do volume. No resto do acervo, continua "Com foto primeiro". Na página da HQ, a lista da saga já segue os números.
- **Exemplares repetidos.** O botão "Adicionar os 39 volumes à sacola" do Homem-Aranha 2099 leva também o segundo exemplar dos nº 3 e 13. Em X-Men 2099, leva o segundo do nº 6. A pessoa pode pagar duas vezes pela mesma revista sem perceber. **Recomendo** que o botão leve um exemplar de cada número. O segundo exemplar continua à venda, para quem quiser escolher.

## 8. O que preciso de você
| Decisão | Recomendação |
|---|---|
| 1. Marca e autores juntos, como na seção 2? | Sim |
| 2. Posso criar o filtro "Marca"? | Sim |
| 3. Esconder a faixa de idade vazia? | Sim |
| 4. Saga na ordem dos números? | Sim |
| 5. Botão da saga com um exemplar de cada número? | Sim |

**Depois do seu ok**
1. O Claude faz o código e um SQL (o comando que você cola no Supabase, onde fica o banco de dados). Ele cria o campo novo
   e grava as 163 marcas.
2. O Claude testa.
3. O Claude mostra para você antes de publicar.

**O que você faz com as próprias mãos:** cola o SQL no Supabase e, quando puder, fotografa a página de créditos de uma revista Homem-Aranha 2099, uma X-Men 2099 e uma Marvels.
