# Capas dos livros — biblioteca compartilhada

Uma imagem de capa por livro do acervo, reaproveitada por qualquer postagem (carrossel, Reels, Stories).
As produções em `conteudo/producoes/` **apontam para cá**, sem copiar a imagem.

## Como adicionar capas novas (Thiago ou esposa)
1. Solte a imagem em `_entrada/` com qualquer nome (ex.: `o pequeno príncipe.jpeg`).
2. O próximo agente que pegar conteúdo renomeia e move para esta pasta, seguindo a regra abaixo, e
   atualiza a tabela.

## Regra de nome
`<idDashboard>-<titulo-sem-acento>.jpg`, tudo em minúsculas, exceto o ID. Exemplo: `L048-extraordinario.jpg`.
- O ID vem de `conteudo/acervo/disponiveis.json` (o mesmo do Dashboard e do link `/?livro=ID`).
- Livro que ainda não está no acervo: `SEM-ID-<titulo>.jpg`. Troque pelo ID quando ele for cadastrado.
- Foto real do exemplar do sebo (quando houver): `<id>-<titulo>-foto.jpg`. Ela tem prioridade sobre a capa
  de divulgação.

## Ordem de preferência nas artes
1. **Foto real do exemplar** (`-foto.jpg`): mostra o livro que a pessoa vai receber.
2. **Capa de divulgação da editora** (esta pasta), desde que a **editora bata com a do acervo**.
3. **Ilustração gerada pelo Gemini**, sem texto, só quando não houver nenhuma das duas.

## Capas cadastradas
| Arquivo | Livro | Editora da capa | Editora no acervo | Tamanho | Observação |
|---|---|---|---|---|---|
| `L018-as-cronicas-de-narnia.jpg` | As Crônicas de Nárnia (volume único) | WMF Martins Fontes | WMF Martins Fontes | 584×900 | ok |
| `L026-o-pequeno-principe.jpg` | O Pequeno Príncipe | HarperKids | A confirmar | 447×447 | Foto de produto com fundo branco e baixa resolução. Confirmar se é a edição do exemplar. |
| `L048-extraordinario.jpg` | Extraordinário | Intrínseca | Intrínseca | 696×1000 | ok |
| `L049-a-menina-que-roubava-livros.jpg` | A Menina que Roubava Livros | Intrínseca | Intrínseca | 698×1000 | ok |
| `L052-a-invencao-de-hugo-cabret.jpg` | A Invenção de Hugo Cabret | SM | SM | 999×1600 | ok |
| `SEM-ID-mulherzinhas.jpg` | Mulherzinhas | Via Leitura | não cadastrado | 462×664 | Cadastrar no acervo. Resolução baixa: nas lâminas, usar em até ~420 px de largura. |

Adicionadas em 17/12/2026 por Thiago; organizadas por Claude Code (PC Thiago).
