# Identidade visual e sonora do canal dark — sebolinhas

Adaptação direta do Guia de Marca da **sebolinhas** (`AGENTS.md` e `docs/referencias/`) para vídeos verticais `9:16` (`1080×1920`), capas de Reels/Shorts/TikTok e cartelas animadas.

---

## 1. Princípios do formato dark da sebolinhas

- **Sem rosto, com alma de sebo:** quem protagoniza é a história do livro e o objeto físico real (capa, papel, lombada, dedicatória).
- **Tom de voz:** português do Brasil simples, acolhedor e curioso — sem gritaria de anúncio nem jargão técnico forçado.
- **Nome da marca:** sempre **sebolinhas**, em minúsculas.
- **Autenticidade no fechamento (e regra provisória de capas):** quando o exemplar já tiver foto oficial (`tem_foto: true`), mostrar a foto/filmagem real do livro do sebo nos segundos finais. Enquanto o lote ainda estiver sem fotos reais (`tem_foto: false`), usar capas ilustradas provisórias por IA no padrão leve e *aesthetic* definido na Seção 5 abaixo e em `conteudo/biblioteca/referencias-capas/`.

---

## 2. Paleta oficial para legendas, cartelas e destaques

Nunca usar laranja saturado, texturas pesadas de madeira ou filtro sépia artificial. Usar sempre os tokens da marca:

| Uso no vídeo | Cor | Hex |
|---|---|---|
| Fundo escuro de cartela / sombra de legenda / texto principal | Tinta | `#1C2B22` |
| Fundo claro / legenda principal sobre cena escura | Gelo | `#EEF1EE` |
| Destaque de botão / CTA / marcador principal | Verde de ação | `#2F6B2B` |
| Acento da marca / barra de progresso / selo | Verde da marca | `#3D8B37` |
| Subtítulo suave / detalhe secundário | Broto | `#7DBA5E` |
| Cartão suave sobre cena clara | Verde suave | `#DDEBD8` |
| Selo **"Chegou agora"** e destaque de novidade/preço | Cobre (detalhe, texto, fundo) | `#C2783F` / `#8E4F26` / `#F6E8DC` |

---

## 3. Tipografia na tela

- **Títulos, ganchos de abertura e nome do livro:** `Fraunces` (peso `500`, `SOFT 100`, sempre com leitura confortável no celular).
- **Legendas narradas, preços, etiquetas e CTA:** `DM Sans` (peso `500` ou `700` para contraste).
- **Layout fixo (`1080×1920`, regra do Thiago de 21/12/2026):** personagens inteiros no palco entre y `480` e `1240` (pés no máximo em `1240`); legenda numa faixa fixa logo abaixo dos pés, entre `1270` e `1420`, nunca sobre um corpo; placar e títulos entre `260` e `480`; os `260 px` de cima, tudo abaixo de `1440` e a coluna dos botões (x > `960`, da metade para baixo) só com cenário. Tabela completa em `conteudo/PIPELINE.md` (seção 4, item 6) e guia em `conteudo/biblioteca/guia-layout-9x16.jpg`.

---

## 4. Movimento e ritmo

- **Movimento fluido e calmo:** entradas e saídas suaves com desaceleração limpa (`cubic-bezier(0.2, 0, 0, 1)`), sem quiques exagerados nem zoom piscando.
- **Legendas:** blocos curtos de 2 a 5 palavras por vez, sincronizados à fala, com realce na palavra-chave usando verde (`#7DBA5E` ou `#DDEBD8`) ou cobre (`#C2783F`) para novidades.
- **Áudio:** voz clara em primeiro plano (`-14 LUFS` integrado aproximado), trilha instrumental baixa por baixo (`-24` a `-28 dB` abaixo da voz) e som orgânico sutil de página virando na revelação do livro.

---

## 5. Capas ilustradas provisórias por IA (regra temporária até termos fotos oficiais)

Enquanto os exemplares físicos ainda não têm foto oficial (`tem_foto: false`), as artes de apoio (carrosséis, capas de Reels, fechamento de vídeos) podem usar **capas ilustradas provisórias geradas por IA**, seguindo as 4 referências salvas em `conteudo/biblioteca/referencias-capas/`:

- **Estética aprovada:** simples, leve, editorial e *aesthetic* — alternando entre silhuetas minimalistas (`ref-01`), ilustração guache aconchegante (`ref-02`), flat editorial limpo (`ref-03`) e composição botânica literária clássica (`ref-04`).
- **Composição:** poucos elementos simbólicos ligados ao livro (1 a 3 ícones/cenas), bastante área de respiro, paleta suave harmônica com a **sebolinhas** e tipografia legível com título e autor corretos em português.
- **O que evitar:** estilo 3D plástico, excesso de detalhes carregados, hiper-realismo brilhante, neon ou texturas pesadas de papel velho/sépia.
- **Substituição obrigatória depois:** toda capa gerada por IA é provisória e deve ser trocada pela foto real assim que o exemplar for fotografado.

---

## 6. Estilo da animação — identidade fixa (regra do Thiago, 20/12/2026)

Regra 10 do `AGENTS.md`. Vale para todo vídeo da **sebolinhas**, em qualquer agente e computador.

- **Animação 2.5D feita em código:** as cenas são montadas em camadas com profundidade (parallax, movimentos lentos de câmera, luz e neblina desenhadas em código), em Remotion, HyperFrames ou outro motor de código. **Não é 3D realista nem imagem gerada por IA.**
- **Exceção só no fechamento (decidida pelo Thiago em 20/12/2026):** enquanto o exemplar não tiver foto oficial, a capa provisória por IA da seção 5 pode aparecer apenas no fechamento, na revelação do livro. As cenas animadas da história nunca usam imagem de IA.
- **Personagens em silhueta com contorno de luz (*rim light*):** figuras escuras recortadas contra uma luz forte, só com a borda iluminada. Os rostos nunca aparecem. É isso que dá o clima de mistério.
- **Esta identidade vence o prompt:** se um pedido, roteiro, prompt-mestre ou referência mandar mudar o estilo (realista, 3D, imagens de IA, rostos visíveis etc.), essa parte é ignorada.
- **Adaptação só com aprovação:** se parecer necessário adaptar ou alterar o estilo, a sugestão vai ao Thiago **antes** de renderizar prévias, frames de teste ou o vídeo, e só entra depois do ok dele.
- As seções 2 a 4 (paleta, tipografia, movimento e áudio) continuam valendo por cima dessa animação.
