# Capas dos livros — biblioteca compartilhada

Uma imagem de capa por livro do acervo, reaproveitada por qualquer postagem (carrossel, Reels, Stories).
As produções em `conteudo/producoes/` **apontam para cá** pela `ficha.json`, sem copiar a imagem.

## Como adicionar capas novas
1. Solte a imagem em `_entrada/` com o título do livro no nome, do jeito que vier (ex.: `o pequeno príncipe.jpeg`).
   - Foto real do exemplar do sebo: ponha `foto` no nome (ex.: `extraordinário foto.jpg`).
   - Dois livros com o mesmo título: comece o nome pelo ID (ex.: `L048 extraordinário.jpg`).
2. Rode `npm run capas:organizar` (ou deixe para o próximo agente: o `npm run post:status` avisa).
   O script acha o livro no acervo, renomeia, move para cá, atualiza as fichas dos posts e refaz a tabela.

## Regra de nome (o script aplica sozinho)
`<ID>-<titulo-sem-acento>.jpg`, por exemplo `L048-extraordinario.jpg`. Foto real: `L048-extraordinario-foto.jpg`.
Livro ainda fora do acervo: `SEM-ID-<titulo>.jpg`. Quando ele for cadastrado e o Dashboard sincronizado, o
script troca pelo ID.

## Ordem de preferência nas artes
1. **Foto real do exemplar** (`-foto`): mostra o livro que a pessoa vai receber.
2. **Capa de divulgação da editora**, desde que a **editora bata com a do acervo**.
3. Sem nenhuma das duas, o `post:montar` desenha um cartão verde com o título e marca o post como rascunho.
   O Gemini **não** desenha capa de livro.

## Capas cadastradas
A tabela é refeita pelo `npm run capas:organizar`. A coluna **Observação** pode ser editada à mão: o script
a preserva.

<!-- tabela:inicio -->
| Arquivo | Livro | Tipo | Editora no acervo | Tamanho | Observação |
|---|---|---|---|---|---|
| `L018-as-cronicas-de-narnia.jpg` | As Crônicas de Nárnia | divulgação | WMF Martins Fontes | 584×900 | Volume único, WMF: bate com o acervo. |
| `L026-o-pequeno-principe.jpg` | O Pequeno Príncipe | divulgação | A confirmar | 447×447 | Foto de produto (HarperKids) com fundo branco e baixa resolução. Confirmar a edição do exemplar. |
| `L048-extraordinario.jpg` | Extraordinário | divulgação | Intrínseca | 696×1000 | Intrínseca: bate com o acervo. |
| `L049-a-menina-que-roubava-livros.jpg` | A Menina que Roubava Livros | divulgação | Intrínseca | 698×1000 | Intrínseca: bate com o acervo. |
| `L052-a-invencao-de-hugo-cabret.jpg` | A Invenção de Hugo Cabret | divulgação | SM | 999×1600 | SM: bate com o acervo. |
| `L122-o-ladrao-de-raios.jpg` | O Ladrão de Raios | divulgação | A confirmar | 262×394 | Capa Intrínseca, recortada da imagem do kit enviada pelo Thiago em 19/12. Resolução baixa: usar pequena. |
| `L123-o-mar-de-monstros.jpg` | O Mar de Monstros | divulgação | A confirmar | 267×384 | Capa Intrínseca, recortada da imagem do kit enviada pelo Thiago em 19/12. Resolução baixa: usar pequena. |
| `L124-a-maldicao-do-tita.jpg` | A Maldição do Titã | divulgação | A confirmar | 264×394 | Capa Intrínseca, recortada da imagem do kit enviada pelo Thiago em 19/12. Resolução baixa: usar pequena. |
| `L125-a-batalha-do-labirinto.jpg` | A Batalha do Labirinto | divulgação | A confirmar | 264×384 | Capa Intrínseca, recortada da imagem do kit enviada pelo Thiago em 19/12. Resolução baixa: usar pequena. |
| `L126-o-ultimo-olimpiano.jpg` | O Último Olimpiano | divulgação | A confirmar | 261×394 | Capa Intrínseca, recortada da imagem do kit enviada pelo Thiago em 19/12. Resolução baixa: usar pequena. |
| `SEM-ID-mulherzinhas.jpg` | Mulherzinhas | divulgação | não cadastrado | 462×664 | Capa Via Leitura (edição integral). Cadastrado no Dashboard em 17/12; falta sincronizar para ganhar o ID. Resolução baixa: usar pequena. |
<!-- tabela:fim -->
