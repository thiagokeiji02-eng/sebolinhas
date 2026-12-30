# "o que é um sebo e como o nosso funciona": guia do Seboreando (carrossel fixado)

- **Data:** 30/12/2026, 19h · **Estado:** aguardando aprovação do Thiago · **Formato:** 7 lâminas, 1080×1350
- **Uso:** publicar e **fixar no topo do perfil** (no post: três pontinhos > Fixar no seu perfil).
- **Feito por:** Claude Code (nuvem), com `conteudo/modelos/post-papel/`

| Lâmina | Frase | Texto alternativo |
|---|---|---|
| 1 | o que é um sebo e como o nosso funciona. guia rápido | Quatro livros de papel numa estante, cada um com uma letra, formam a palavra sebo. |
| 2 | é onde o livro ganha outra casa. | Duas mãos passam um livro vermelho de uma para a outra. |
| 3 | aqui no nosso tem de tudo um pouco. | Estante com livros usados, box, HQs, edições de colecionador e clássicos, com etiquetas. |
| 4 | só tem um de cada. | Duas pessoas bravas puxam o mesmo livro. |
| 5 | o livro vai até você. ou você vem até ele. | Uma caixa de envio e uma sacola com livros. |
| 6 | não achou o seu? a gente procura. | Formulário "procurando um livro?" num celular, com o aviso "seu livro chegou!", e uma pessoa comemorando. |
| 7 | qual livro você está procurando? | Pessoa de óculos espia por trás de uma fileira de livros, ao lado da marca de xícara. |

**Ajustes pedidos em 30/12/2026:** capa mais chamativa pela forma da escrita (três opções em `capas/`: A pilha, B estante, C dicionário; em `cena.js`, lâminas 1, 11 e 12; **escolhida a B**), bichos pequenos e dentro do contexto, nenhuma sombra nas legendas e frases.

**Retirada (pedido de 30/12/2026):** só dizer que existe a opção e que é preciso combinar. **Não citar cidade.**

**De onde vêm as informações:** estado, preço, conferência, embalagem, frete pelo CEP e o texto do pedido de livro
estão no site. Box e edições de colecionador foram informados no pedido; no site ainda não há título marcado assim.

**Refazer:** em `cena/`, `npx esbuild cena.js --bundle --format=iife --outfile=pacote.js` e
`AM=32 node render.cjs ../laminas 11,2,3,4,5,6,7` (a 11 é a capa B: renomear para `01.png`).
