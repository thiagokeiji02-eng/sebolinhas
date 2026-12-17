# Identidade visual e sonora do canal dark — sebolinhas

Adaptação direta do Guia de Marca da **sebolinhas** (`AGENTS.md` e `docs/referencias/`) para vídeos verticais `9:16` (`1080×1920`), capas de Reels/Shorts/TikTok e cartelas animadas.

---

## 1. Princípios do formato dark da sebolinhas

- **Sem rosto, com alma de sebo:** quem protagoniza é a história do livro e o objeto físico real (capa, papel, lombada, dedicatória).
- **Tom de voz:** português do Brasil simples, acolhedor e curioso — sem gritaria de anúncio nem jargão técnico forçado.
- **Nome da marca:** sempre **sebolinhas**, em minúsculas.
- **Autenticidade no fechamento:** mesmo quando o miolo do vídeo usar cenas atmosféricas (B-roll ou IA), os segundos finais devem mostrar o exemplar real do sebo (foto real tratada em `public/livros/` ou filmagem POV das mãos na mesa).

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
- **Margem de segurança (`1080×1920`):** manter textos essenciais e legendas dentro da área central segura (evitar os `250 px` superiores e os `360 px` inferiores ocupados pela interface do Reels/TikTok/Shorts).

---

## 4. Movimento e ritmo

- **Movimento fluido e calmo:** entradas e saídas suaves com desaceleração limpa (`cubic-bezier(0.2, 0, 0, 1)`), sem quiques exagerados nem zoom piscando.
- **Legendas:** blocos curtos de 2 a 5 palavras por vez, sincronizados à fala, com realce na palavra-chave usando verde (`#7DBA5E` ou `#DDEBD8`) ou cobre (`#C2783F`) para novidades.
- **Áudio:** voz clara em primeiro plano (`-14 LUFS` integrado aproximado), trilha instrumental baixa por baixo (`-24` a `-28 dB` abaixo da voz) e som orgânico sutil de página virando na revelação do livro.
