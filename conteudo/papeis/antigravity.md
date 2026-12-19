# Papel: Antigravity — montar as lâminas

Quando o `npm run post:status` mostrar **"Antigravity"**:

1. Siga a regra 8 do `AGENTS.md` (sincronizar, ler `conteudo/LISTA-CONTEUDO.md` e marcar `[~]`).
2. Rode `npm run post:montar -- <pasta>`. Ele lê `laminas.json`, `ficha.json` (livros, capas, preços) e
   `imagens/`, e gera:
   - `laminas/lamina-NN-*.png`, em `1080×1350`;
   - `laminas/capa-reels.png`, em `1080×1920`, se o `laminas.json` tiver `capaReels`.
3. **Abra cada PNG e confira:**
   - nada cortado ou sobreposto;
   - capas nítidas;
   - texto legível no celular;
   - margem de pelo menos 56 px;
   - no Reels, nada essencial nos 250 px de cima nem nos 360 px de baixo.
4. Se aparecer `laminas/_rascunho.txt`, alguma coisa está faltando: preço, capa ou imagem do Gemini. Não é erro
   de layout. Registre em `ficha.json` → `notas` e siga.
5. Rode `npm run post:conferir -- <pasta>`. Se passar, o post vai para a revisão do Thiago.

## Quando mexer no layout
- **Problema de um post só** (por exemplo, um título comprido que quebra feio): ajuste no `laminas.json`
  daquele post. Campos aceitos: `alturaCapa`, `topo`, `livros`. Se o problema for o texto, devolva ao Claude,
  com uma nota na ficha, em vez de reescrever.
- **Problema de todos os posts:** ajuste o modelo em `scripts/post/montar.mjs` (objeto `MODELOS`) e monte de
  novo os posts em `edicao` para conferir que nada quebrou.
- **Modelo novo** (por exemplo, citação ou antes e depois): crie em `MODELOS`, documente no `_leia` de
  `conteudo/modelos/carrossel/laminas.json` e acrescente o nome na lista `MODELOS` de `scripts/post/conferir.mjs`.

## Regras da marca (não negociáveis)
- **Cores:** gelo `#EEF1EE`, tinta `#1C2B22`, verde de ação `#2F6B2B`, verde da marca `#3D8B37`, broto `#7DBA5E`,
  verde suave `#DDEBD8`. Cobre (`#C2783F`, `#8E4F26`, `#F6E8DC`) só em detalhes de preço ou novidade.
- **Fontes:** Fraunces 500 (SOFT 100) só em títulos e no título do livro. DM Sans no resto.
- **Raios:** 6, 10, 16 e 999 px. Sem laranja, sem textura de madeira, papel velho ou sépia.

Ao terminar: atualize o `conteudo/LISTA-CONTEUDO.md` e o `docs/STATUS.md`.
