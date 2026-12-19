# Storyboard e imagens: "Adivinha a saga"

**Status:** frames de teste prontos, **aguardando a aprovação do Thiago**. Nada de vídeo ou voz foi gerado.
Folha com todos os frames: `midia/storyboard.jpg`.

## Como as imagens foram geradas
- **Motor:** ComfyUI local, SDXL base 1.0 (`sd_xl_base_1.0.safetensors`, licença CreativeML Open RAIL++-M), na RTX 4050 (uso de 99 a 100% durante a geração).
- **Parâmetros:** `768×1344` (9:16), 30 passos, CFG 6, dpmpp_2m/karras.
- **Estilo comum** (o prompt-mestre do roteiro, adaptado ao SDXL):
  > cinematic mystery-thriller mood, light and family-friendly, not horror, moody teal and amber color palette, soft fog, practical lighting, shallow depth of field, subtle film grain, contemporary American setting, vertical 9:16 composition, photographic film still, highly detailed
- **Negativo** (as proibições do roteiro e as de qualidade):
  > text, letters, words, typography, caption, watermark, logo, signature, greek temple, columns, pillars, ancient ruins, lightning, lightning bolt, trident, monster, creature, fantasy creature, dragon, demon, horror, gore, blood, scary face, visible face, detailed face, eyes looking at camera, cartoon, anime, 3d render, lowres, blurry, deformed, extra limbs, oversaturated
- **Script de geração:** os prompts de cada cena estão na tabela abaixo. Os originais em PNG ficam em `midia/frames/_bruto/`, que não vai para o git.

## Cena a cena
| Cena | Frame | Seed | Situação | Movimento no vídeo |
|---|---|---|---|---|
| 1 · Gancho | `cena-01.jpg` | 111 | **Provisória:** o SDXL insiste em livro aberto, e o roteiro pede fechado. Melhor filmar o livro real (veja abaixo). | Escuro total → a luz da lanterna acende e varre o livro. |
| 2 · Garoto problema | `cena-02.jpg` | 202 | Aprovável. As cartas no chão não apareceram e podem entrar como sobreposição. | Avanço lento da câmera pelo corredor. |
| 3 · Professora | `cena-03.jpg` | 303 | Aprovável. | A silhueta do fundo some num corte seco, no "pisca". |
| 4 · Tempestade | `cena-04.jpg` | 404 | Aprovável. Chuva e névoa entram como camada animada. A placa do carro tem letras borradas: desfocar. | Avanço lento, com chuva por cima. |
| 5 · Amigo | `cena-05.jpg` | 505 | Aprovável. | Leve zoom para dentro. |
| 6 · Acusação | `cena-06.jpg` | 616 | **Fraca:** o SDXL escreve números e letras falsos. Proposta: fazer como animação (calendário sendo riscado e rota vermelha se desenhando no mapa). | Animação. |
| 7 · Paradas | `cena-07a.jpg` (loja de jardim), `cena-07b.jpg` (loja de camas), `cena-07c.jpg` (parque) | 711 / 702 / 703 | Aprovável. Para a montagem rápida pedida, cerca de 3 s por lugar. | Corte rápido, leve distorção de lente e sombras. |
| 8 · Virada | `cena-08.jpg` | 818 | **Fraca:** livro aberto. Proposta: usar a capa real de *O Ladrão de Raios* (`L122`) desfocada, entrando em foco aos poucos. | Desfoque → quase foco. |
| 9 · Revelação | — | — | O roteiro pede foto real, mas os exemplares ainda não têm (`tem_foto: false`). **Provisório:** as 5 capas da biblioteca (`L122` a `L126`) num cartão da marca. | Capas entrando uma a uma. |

### Prompts por cena (antes do estilo comum)
| Cena | Prompt |
|---|---|
| 01 | a single thick closed hardcover book lying flat, front cover shut, plain blank dark cloth cover without any design, on a black table, a small metal flashlight lying next to it switched on, its warm amber beam grazing the closed book, dark room, dust particles in the beam |
| 02 | silhouette of a lonely twelve-year-old boy seen from behind walking down an empty school hallway at dusk, rows of metal lockers, several white envelopes and letters scattered on the floor, long shadows, cold teal light from windows |
| 03 | modern art museum gallery at night, dim teal light, glass display cases and framed paintings, at the far end of the room a faint dark silhouette of a woman standing in the shadows, foreground a boy seen from behind in silhouette, mysterious, fog |
| 04 | vintage station wagon car driving on a dark coastal road at night beside beach dunes, heavy rain, headlights cutting through thick fog, storm clouds, wet asphalt reflections, amber headlight glow |
| 05 | teenage boy wearing a knit beanie and baggy pants looking back over his shoulder nervously, face hidden in shadow, backlit by a street lamp on a rainy night street, anxious posture, silhouette |
| 06 | a simple paper desk calendar page showing a month grid, ten day squares crossed out with bold red X marks, beside it a folded road map with a hand-drawn red line route, warm desk lamp light, shallow depth of field, close-up |
| 07a | roadside shop yard at dusk crowded with many small concrete garden gnome statues and stone birdbaths standing on gravel, old wooden shop sign without words, long eerie shadows, empty road, teal sky and amber window light |
| 07b | empty mattress store at night seen through the front window, rows of neatly made beds in dim light, one flickering ceiling light, unsettling stillness, long shadows |
| 07c | empty amusement park at night, silent ferris wheel and carousel in fog, a few warm amber bulbs glowing, wet ground, deserted, mysterious |
| 08 | a closed hardcover book standing upright on a dark table, the front cover completely blurred and out of focus, a flashlight beam opening wide and lighting it from the front, warm amber glow against deep teal darkness, strong bokeh |

## Sugestão: filmar o livro real (cenas 1, 8 e 9)
Uma sessão de uns 5 minutos com o celular, de pé (9:16), mesa escura, luz apagada e uma lanterna:
1. **Cena 1:** um livro fechado virado de capa para baixo (só a contracapa lisa aparece), a lanterna acendendo de lado. 6 s.
2. **Cena 8:** o mesmo livro de pé, com o foco do celular fora do livro e a lanterna abrindo em cima dele. 7 s.
3. **Cena 9:** os 5 volumes juntos na estante, em ordem (L122 a L126), com um movimento lento de lado. 8 s.

Só mãos e livros, sem rosto. Isso também resolve a foto real que o roteiro pede no fechamento.

## Próximas etapas (depois do ok)
1. **Voz:** narrador ElevenLabs "Maven" (regra oficial). Precisa da chave no `.env.local` ou o Thiago gera e salva em `midia/voz.mp3`. Como alternativa, o VoiceStudio local.
2. **Legendas** palavra por palavra com Whisper (`--device cuda`).
3. **Montagem** no HyperFrames (render na RTX):
   - avanços de câmera lentos;
   - chuva e névoa por cima;
   - batida de coração a partir da cena 3;
   - trilha livre de direitos.
4. **Mixagem** a -14 LUFS e entrega pela skill `entregar-video`.
