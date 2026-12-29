# Vídeo e animações (`9:16` · `1080×1920`)

- **Estilo visual:** `<Ex.: Storytelling atmosférico + POV de mãos no final>`
- **Identidade:** seguir `conteudo/biblioteca/identidade-dark.md`, seção 6: recortes de papel em camadas, cores e letras do Seboreando. Começar pelo modelo `conteudo/modelos/video-papel/`.

---

## Decupagem cena a cena

| Cena | Tempo | Fala / Trecho correspondente | Visual (POV real ou B-roll/IA) | Prompt visual (se gerar por IA/buscar B-roll) | Animação / Legenda na tela | Transição |
|---|---|---|---|---|---|---|
| **01** | `00:00–00:03` | *(Gancho)* | *Ex.: boneco de papel lendo no ônibus* | *Não se usa IA nas cenas; descrever as camadas, do fundo para a frente* | Palavras recortadas em papel descendo por fios (Square Peg) | Corte seco suave |
| **02** | `00:03–00:12` | *(Contexto)* | *...* | *...* | Legenda dinâmica 2–4 palavras em Hanken Grotesk, destaque em mostarda `#E3B23C` | Dissolve calmo (`250 ms`) |
| **03** | `00:12–00:22` | *(Virada / Cena)* | *...* | *...* | Destaque de frase-chave ou zoom lento (`scale 1.0 → 1.06`) | Corte no ritmo da voz |
| **04** | `00:22–00:30` | *(Loop aberto)* | *...* | *...* | Pausa visual curta antes da revelação | Escurecimento rápido (`150 ms`) |
| **05** | `00:30–00:38` | *(Revelação + CTA)* | POV/foto real do exemplar (`tem_foto: true`) ou capa ilustrada provisória (`tem_foto: false`) | *Se houver foto real, usar foto/filmagem do exemplar; se ainda não houver, gerar capa ilustrada provisória simples/leve/aesthetic (`biblioteca/referencias-capas/`)* | Placa de papel com o logo Seboreando | Fade final limpo |

---

## Checklist técnico (vídeo + animações)

- [ ] Resolução `1080×1920` (9:16), `30 fps` ou `60 fps`.
- [ ] `@seboreando` discreto o vídeo todo e, no final, logo com o arroba (Regra 12; peças em `docs/marca-seboreando/assinatura/`).
- [ ] Textos dentro da margem segura do Reels/TikTok/Shorts.
- [ ] Fechamento usa foto real do exemplar (ou, provisoriamente enquanto `tem_foto: false`, capa ilustrada simples/leve/*aesthetic* seguindo `conteudo/biblioteca/referencias-capas/`).
- [ ] Arquivo renderizado salvo localmente em `midia/video-final.mp4` (e versão sem legenda em `midia/video-limpo.mp4`, se necessário).
