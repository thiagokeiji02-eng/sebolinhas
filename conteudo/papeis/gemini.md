# Papel: Thiago no Gemini — gerar as imagens

Quando o `npm run post:status` mostrar **"Thiago (Gemini)"**, faça assim:

1. Abra `conteudo/producoes/<post>/02-prompts-gemini.md`.
2. Para cada bloco **Imagem N**:
   1. Abra o Gemini (app ou gemini.google.com) e peça para **criar uma imagem**.
   2. Copie o texto do bloco `text`, inteiro, e cole.
   3. Confira a imagem com a lista abaixo. Se falhar em algum item, peça de novo, por exemplo: "same image, but remove the text".
   4. Baixe a imagem e salve **na pasta do post**, com o **nome exato** do campo **Arquivo** (ex.: `imagens/fundo-capa.png`).
3. No terminal, rode `npm run post:conferir -- <post>`. Se faltar alguma imagem, ele diz qual. Se estiver tudo certo, ele
   passa o post para o Antigravity.

## Confira antes de salvar
- [ ] Sem nenhum texto, letra ou número (o Gemini às vezes inventa)
- [ ] Sem marca d'água visível (se vier, peça outra ou recorte, sem cortar a área livre)
- [ ] Sem pessoas, rostos ou mãos
- [ ] Sem livro com título legível (a capa real entra depois, no layout)
- [ ] O espaço livre para o texto está onde o bloco pediu
- [ ] Proporção certa: em pé, 4:5 para o feed ou 9:16 para o Reels
- [ ] Cores calmas: verde-sálvia, gelo, verde-escuro e um pouco de cobre. Nada de neon, laranja forte ou sépia.

Não gostou do resultado? Gere de novo. Se depois de 3 tentativas ainda não sair, anote em `ficha.json` → `notas`
o que deu errado e chame o Claude para reescrever o prompt.
