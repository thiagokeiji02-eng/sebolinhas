# Vídeo e animações (`9:16` · `1080×1920`)

- **Estilo visual:** `<Ex.: Storytelling atmosférico + POV de mãos no final>`
- **Identidade:** seguir `conteudo/biblioteca/identidade-dark.md` (`#1C2B22`, `#EEF1EE`, `#2F6B2B`, `#7DBA5E`, `#C2783F`, `Fraunces` + `DM Sans`, movimento calmo sem quique).

---

## Decupagem cena a cena

| Cena | Tempo | Fala / Trecho correspondente | Visual (POV real ou B-roll/IA) | Prompt visual (se gerar por IA/buscar B-roll) | Animação / Legenda na tela | Transição |
|---|---|---|---|---|---|---|
| **01** | `00:00–00:03` | *(Gancho)* | *Ex.: Cena atmosférica escura / mãos segurando folha* | *Prompt em inglês ou PT-BR para cena vertical 9:16, sem texto* | Título de abertura em `Fraunces` (`#EEF1EE` sobre `#1C2B22`) | Corte seco suave |
| **02** | `00:03–00:12` | *(Contexto)* | *...* | *...* | Legenda dinâmica 2–4 palavras em `DM Sans`, destaque em `#7DBA5E` | Dissolve calmo (`250 ms`) |
| **03** | `00:12–00:22` | *(Virada / Cena)* | *...* | *...* | Destaque de frase-chave ou zoom lento (`scale 1.0 → 1.06`) | Corte no ritmo da voz |
| **04** | `00:22–00:30` | *(Loop aberto)* | *...* | *...* | Pausa visual curta antes da revelação | Escurecimento rápido (`150 ms`) |
| **05** | `00:30–00:38` | *(Revelação + CTA)* | POV/foto real do exemplar (`tem_foto: true`) ou capa ilustrada provisória (`tem_foto: false`) | *Se houver foto real, usar foto/filmagem do exemplar; se ainda não houver, gerar capa ilustrada provisória simples/leve/aesthetic (`biblioteca/referencias-capas/`)* | Selo discreto em cobre (`#F6E8DC` / `#8E4F26`) com preço e `sebolinhas` | Fade final limpo |

---

## Checklist técnico (vídeo + animações)

- [ ] Resolução `1080×1920` (9:16), `30 fps` ou `60 fps`.
- [ ] Textos dentro da margem segura do Reels/TikTok/Shorts.
- [ ] Fechamento usa foto real do exemplar (ou, provisoriamente enquanto `tem_foto: false`, capa ilustrada simples/leve/*aesthetic* seguindo `conteudo/biblioteca/referencias-capas/`).
- [ ] Arquivo renderizado salvo localmente em `midia/video-final.mp4` (e versão sem legenda em `midia/video-limpo.mp4`, se necessário).
