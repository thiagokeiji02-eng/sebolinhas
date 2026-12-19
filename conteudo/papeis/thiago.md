# Papel: Thiago (e esposa) — escolher, revisar e publicar

Para ver o que está esperando por você: `npm run post:status -- Thiago`.

## 1. Ideia (no Dashboard)
- Crie a postagem em `/dashboard/conteudo` com data, formato e livros.
- Os livros precisam estar `Disponível`. Se tiver a capa, solte em `conteudo/biblioteca/capas/_entrada/`.
- Peça ao Claude: *"faz o post `<idPostagem>`"*. Ele roda `post:novo` e escreve tudo.

## 2. Imagens no Gemini
Siga `conteudo/papeis/gemini.md`.

## 3. Revisão
Abra `conteudo/producoes/<post>/laminas/` e o `01-copy.md` e confira:
- [ ] Os preços estão certos e conferem com o Dashboard
- [ ] O estado de cada livro confere com o exemplar
- [ ] A capa mostrada é a mesma edição do exemplar (se for capa de divulgação)
- [ ] Não há erro de digitação nas lâminas nem na legenda
- [ ] Nenhum spoiler
- [ ] Todos os livros ainda estão `Disponível`

Tudo certo: `npm run post:conferir -- <post> --aprovado`. Para pedir ajuste, escreva em `ficha.json` → `notas` e
chame o agente certo: texto vai para o Claude, layout vai para o Antigravity.

## 4. Agendar e publicar
- Suba as lâminas na ordem (`lamina-01`, `lamina-02`…) e cole a legenda do `01-copy.md`.
- Horário entre 18h e 21h, na data da ficha. Nos Stories, siga o roteiro do `01-copy.md`.
- Mude a etapa no Dashboard para `agendado`.
- Depois que o post sair: `npm run post:conferir -- <post> --publicado`, e mude no Dashboard para `publicado`.
