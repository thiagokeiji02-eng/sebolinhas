# Marcador de página · sebolinhas

Criado em 21/12/2026 por Claude Code (PC Esposa), a pedido do Thiago.

## Arquivos
| Arquivo | Para quê |
|---|---|
| `marcador-5x15-grafica.pdf` | **Mandar para a gráfica.** 2 páginas: frente e verso, com sangria. |
| `marcador-frente.png` / `marcador-verso.png` | Os mesmos lados em PNG, 300 dpi, com sangria (663 × 1844 px). |
| `marcador-previa-guias.png` | Só para conferir: frente e verso com a linha de corte (tracejado cobre) e a área segura (pontilhado verde). |
| `marcador.html` | A arte em si (SVG em milímetros). Edite aqui e gere de novo. |
| `gerar.mjs` | Gera o PDF e os PNGs: `node conteudo/impressos/2026-12-21_marcador-de-pagina/gerar.mjs` (precisa do Chrome e de internet para as fontes). |
| `filosofia-visual.md` | A ideia visual da peça ("Crescimento Silencioso"). |

## Especificação para a gráfica
- **Tamanho final:** 5 × 15 cm.
- **Sangria:** 3 mm de cada lado (arquivo com 5,6 × 15,6 cm).
- **Área segura:** nada importante a menos de 5 mm do corte.
- **Impressão:** frente e verso colorido (4 × 4).
- **Papel sugerido:** couché fosco 300 g. O verso tem campos para escrever à mão ("livro" e "parei na página"): **evite laminação ou verniz no verso**, porque caneta comum não pega bem. Se quiser laminação, só na frente.
- **Cores:** o arquivo está em RGB, nas cores da marca. Peça uma **prova impressa** antes da tiragem: o verde-escuro do verso (`#1C2B22`) e o verde-broto (`#7DBA5E`) podem mudar um pouco na conversão para CMYK.

## O que tem em cada lado
- **Frente (fundo gelo):** as três folhas de cebolinha saindo do livro aberto, esticadas no comprimento do marcador; uma régua fina do lado direito, com um único traço em cobre ("onde você parou"); o nome e "SEBO ONLINE" embaixo.
- **Verso (fundo tinta):** o slogan "onde a realidade e a imaginação se encontram", campos para anotar o livro e a página, e o símbolo em negativo com o nome e `@sebolinhas_`.

## Atenção: nome provisório
O guia de marca não permite escrever o nome "sebolinhas" digitado na fonte no lugar do logo. Os arquivos oficiais do logo (pasta `sebolinhas-logo`) ainda não estão no projeto, então o nome aqui é **provisório**, igual ao do site. Quando o logo oficial chegar, troque o nome da frente e do verso pelo SVG oficial em `marcador.html` e gere de novo.
