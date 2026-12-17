# Vídeo e animações (`9:16` · `1080×1920`)

- **Estilo visual:** Atmosfera literária escura + fechamento POV real com o exemplar na mesa
- **Identidade:** `conteudo/biblioteca/identidade-dark.md` (`#1C2B22`, `#EEF1EE`, `#2F6B2B`, `#7DBA5E`, `#C2783F`, `Fraunces` + `DM Sans`)

---

## Decupagem cena a cena

| Cena | Tempo | Fala / Trecho correspondente | Visual (POV real ou B-roll/IA) | Prompt visual (se gerar por IA/buscar B-roll) | Animação / Legenda na tela | Transição |
|---|---|---|---|---|---|---|
| **01** | `00:00–00:03` | "Em 1881, um escritor brasileiro abriu um romance dedicando o livro inteiro… ao primeiro verme..." | Close escuro em página antiga amarelada sob luz lateral suave (sem mostrar capa) | `Vertical 9:16 macro shot of an old open book page on a dark slate desk, warm directional lamp light, subtle dust motes, shallow depth of field, moody literary atmosphere, no text overlay` | Cartela superior suave com título em `Fraunces`: `A dedicatória mais estranha da literatura` (`#EEF1EE` em caixa `#1C2B22`) | Corte seco no ponto |
| **02** | `00:03–00:13` | "...que roeu as carnes do próprio corpo. Parece história de terror, mas é assim que o narrador começa..." | Pena/tinta ou sombra de relógio antigo passando devagar num escritório do século XIX | `Vertical 9:16 atmospheric scene of a 19th-century Brazilian study at dusk, antique pocket watch and wooden desk in dim moody light, cinematic slow push-in, no people, no text` | Legenda dinâmica em `DM Sans` (`2–4` palavras), destaque em `#7DBA5E` na palavra `depois de morto` | Dissolve calmo (`250 ms`) |
| **03** | `00:13–00:22` | "...depois de morto. Sem precisar agradar ninguém... amores interessados, vaidades, favores políticos..." | Folhas sendo viradas em câmera lenta (mãos sem rosto) com marcações suaves no texto | `Filmagem POV real de mãos virando páginas de um livro antigo sobre mesa clara ou neutra, luz lateral suave, sem mostrar rosto` | Zoom lento (`scale 1.0 → 1.05`) + realce verde suave (`#DDEBD8`) nas palavras `vaidades` e `favores` | Corte limpo no ritmo da pausa |
| **04** | `00:22–00:29` | "E o pior? Quanto mais ele tenta justificar... o verdadeiro alvo da ironia não é ele. É quem lê." | Plano fechado em silhueta de cadeira vazia e livro fechado de costas (suspense leve) | `Vertical 9:16 moody close-up of a closed hardcover classic book lying face down in soft shadow, calm camera drift, dark emerald-tinted background, no text` | Pausa de legenda de `0.4 s` na palavra `É quem lê.` para criar impacto | Escurecimento curto (`150 ms`) |
| **05** | `00:29–00:35` | "Esse livro é Memórias Póstumas de Brás Cubas... temos só este exemplar..." | POV real das mãos virando o livro e revelando a capa real (`public/livros/exemplo-01/capa.webp` / exemplar físico) | *Usar foto ou vídeo real do exemplar físico do sebo — nunca gerar capa por IA* | Card final limpo: título em `Fraunces`, selo cobre discreto (`#F6E8DC` / `#8E4F26`) com `Exemplar único · sebolinhas` | Fade final suave |

---

## Checklist técnico (vídeo + animações)

- [ ] Resolução `1080×1920` (9:16), `30 fps`.
- [ ] Legendas dentro da zona segura central.
- [ ] Fechamento com o exemplar físico real (`b02` / `memorias-postumas`).
- [ ] Exportar em `midia/video-final.mp4`.
