# Apresentação do Seboreando: "não siga este perfil."

Carrossel de 7 lâminas, 1080 × 1350 (4:5). Imagens em `laminas/`. **Estado: aguardando a aprovação do Thiago (29/12/2026).**

## Legenda (pronta para colar)

```text
Não siga este perfil. A gente avisou. 📚

Aqui você vai:
• dizer "só mais um capítulo" às três da manhã
• chorar e colocar a culpa na rinite
• brigar com gente que nem existe

Se mesmo assim quiser ficar: prazer, somos o Seboreando. De sebo + saborear.

Um sebo online de livros usados, guardados há mais de 15 anos e escolhidos um a um, com o aviso que a gente queria ter recebido antes de ler.

Agora é com você: qual livro já fez você passar vergonha em público? 👇

#Seboreando #SeboOnline #LivrosUsados #Leitura #BookstagramBrasil
```

**Se for publicar no perfil que já existe**, colocar esta linha logo depois da primeira:

```text
(E sim, a sebolinhas mudou de nome. O vício continua o mesmo.)
```

## Perfil

**Nome** (é o campo que aparece na busca):

```text
Seboreando | Sebo online
```

**Bio** (cabe no limite de 150 caracteres):

```text
Livros usados, com aviso de quem já leu.
Leia por sua conta e risco.
Escolha o seu aqui ↓
```

**Foto:** `docs/marca-seboreando/favicon/perfil-instagram-1080.png`. **Link:** o endereço do site.

## Lâminas e texto alternativo

| Nº | Texto na imagem | Texto alternativo |
|---|---|---|
| 1 | não siga este perfil. | Duas pernas para fora de um livro gigante aberto, como se alguém tivesse mergulhado nele. |
| 2 | você vai dizer: só mais um capítulo. (mentira) | Mulher com olheiras lê na cama às 3h40, com o abajur aceso e um gato dormindo. |
| 3 | vai chorar e dizer que é rinite. | Pessoa chora com um livro nas mãos, ao lado de uma caixa de lenços. |
| 4 | vai brigar com personagem. | Pessoa grita e aponta para um reizinho de braços cruzados que saiu do livro. |
| 5 | ainda aqui? então, prazer. seboreando, de sebo + saborear | Símbolo e nome do Seboreando recortados em papel. |
| 6 | livros usados, com aviso de quem já leu. Guardados há mais de 15 anos e escolhidos um a um. | Estante com três livros e um bilhete para cada: O Caçador de Pipas, "separe um lenço. melhor, separe a caixa."; Jogos Vorazes, "cuidado: você vai xingar em voz alta."; Contos de Imaginação e Mistério, "li com a luz do corredor acesa. e a da cozinha." |
| 7 | qual livro já fez você passar vergonha em público? conta nos comentários. a gente não julga. | Mulher vermelha de vergonha com um livro, entre duas pessoas que olham para ela. |

## De onde vêm os fatos

- "Guardados há mais de 15 anos e escolhidos um a um": seção Sobre do site.
- Avisos dos livros: frases do guia da marca (`docs/marca-seboreando/README.md`).
- Os três livros estão no acervo (`L002`, `L058`, `L106`). As capas são desenhos ilustrativos, não as reais. Não há preço nem promessa de estoque.

## Para refazer

As cenas são de papel, em código, com o mesmo motor de `conteudo/modelos/video-papel/`. Em `cena/`:

    npm i --no-save three@0.188.0 esbuild@0.28.2
    npx esbuild cena.js --bundle --format=iife --outfile=pacote.js
    AM=32 node render.cjs saida 1,2,3,4,5,6,7

Frase nova: rodar antes `python gera-letras.py "todas as frases"`.
