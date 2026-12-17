# Conteúdo e redes sociais — sebolinhas

Pasta oficial de produção de vídeos e postagens das redes sociais da **sebolinhas** no formato **canal dark (sem mostrar o rosto)**.

Este espaço foi criado para ser compartilhado entre **Thiago**, **Antigravity** e **Claude Code** no mesmo repositório do site e do dashboard.

---

## Mapa da pasta

| Caminho | Para quê |
|---|---|
| `conteudo/acervo/` | Espelho atualizado dos livros disponíveis, reservados e vendidos, cruzando site e dashboard (`DISPONIVEIS.md` e `disponiveis.json`). |
| `conteudo/PIPELINE.md` | Divisão oficial de papéis (Roteiro, Vídeo, Animações, Voz e Texto da publicação) e protocolo de passagem de bastão. |
| `conteudo/CALENDARIO.md` | Calendário editorial semanal/mensal ligado às pastas de `producoes/` e ao dashboard. |
| `conteudo/biblioteca/` | Guia visual e sonoro do canal dark (`identidade-dark.md`) e referências compartilhadas. |
| `conteudo/modelos/` | Modelos prontos para copiar ao iniciar qualquer vídeo novo. |
| `conteudo/producoes/` | Uma subpasta por vídeo/postagem, no formato `AAAA-MM-DD_slug-do-livro_formato/`. |

---

## Integração direta com o site e o dashboard

Esta pasta lê diretamente os dados reais do projeto (sem duplicar cadastros na mão):

- **Catálogo do site:** `src/data/livros.ts`, `src/data/categorias.ts` e capas em `public/livros/`
- **Acervo e postagens do dashboard:** `src/data/dashboard.ts` e `src/data/conteudo.ts`

Sempre que entrar livro novo, mudar status (`Disponível` → `Reservado` / `Vendido`) ou antes de abrir uma nova produção, execute na raiz do projeto:

```bash
npm run conteudo:sincronizar
```

O comando regenera:
- `conteudo/acervo/DISPONIVEIS.md` (tabela rápida para leitura humana e revisão de pauta)
- `conteudo/acervo/disponiveis.json` (dados estruturados para agentes e automações)

---

## Como iniciar uma nova produção

1. Rode `npm run conteudo:sincronizar` e escolha um livro em `conteudo/acervo/DISPONIVEIS.md` (priorize livros **Chegaram agora** e confirmados em **site + dashboard**).
2. Copie os arquivos de `conteudo/modelos/` para `conteudo/producoes/AAAA-MM-DD_slug-do-livro_formato/` (incluindo uma subpasta `midia/`).
3. Preencha `ficha.json` com os IDs do livro (`idSite`, `idDashboard`), a etapa inicial e os responsáveis definidos em `PIPELINE.md`.
4. Registre a nova linha em `conteudo/CALENDARIO.md`.
5. Execute as etapas em ordem (`01-roteiro.md` → `02-video-e-animacoes.md` → `03-voz.md` → `04-publicacao.md`), atualizando `statusEtapas` na `ficha.json` a cada entrega.

---

## Regras de ouro

1. **Estoque vivo antes de gravar:** nunca produzir roteiro ou vídeo para livro marcado como `Reservado` ou `Vendido` em `acervo/DISPONIVEIS.md`.
2. **100% canal dark (sem rosto):** usar narração em off, planos atmosféricos (B-roll/IA), POV de mãos folheando o exemplar ou zoom na página real, encerrando com a capa física do sebo.
3. **Gancho sem spoiler:** em vídeos de sinopse, curiosidade ou trecho de plot, abrir com o conflito e cortar no auge da tensão (loop aberto) sem entregar o final do livro.
4. **Identidade da marca:** seguir `biblioteca/identidade-dark.md` — nome sempre `sebolinhas` em minúsculas, tom acolhedor e simples, paleta gelo/tinta/verde/cobre e movimento fluido sem quique.
5. **Arquivos pesados ficam locais:** renderizações finais (`.mp4`), áudios (`.mp3`, `.wav`) e arquivos de projeto de edição vão dentro da subpasta `midia/` de cada produção (ignorados pelo `.gitignore` de `conteudo/` para não pesar o Git).
