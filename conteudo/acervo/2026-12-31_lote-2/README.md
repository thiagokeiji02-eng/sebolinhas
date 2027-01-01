# Segundo lote de fotos: livros e HQs (31/12/2026)

Preparado por Claude Code (PC Thiago). **Código publicado em 31/12/2026 com o ok do Thiago. Os dois SQL foram rodados pelo Thiago no mesmo dia e conferidos no site no ar.**

## Ordem
1. Publicar o código (fotos, sinopses e script do espelho). **Feito.**
2. Rodar `01-cadastros-e-fotos.sql` no Supabase. Deve responder 321 itens, 255 com foto, 66 sem foto e 0 a R$ 2,00.
3. Se o Thiago aprovar os estados, rodar `02-estados-opcional.sql` (22 exemplares).
4. Atualizar o espelho `conteudo/acervo/DISPONIVEIS.md` com `scripts/sincronizar-dashboard-conteudo.mjs`.

O SQL foi conferido sem um Postgres de verdade: comandos no SQLite e limpeza das observações simulada com os textos reais.
Ele roda inteiro ou não muda nada.

## Balanço
| | Cadastrados hoje | Entram agora | Total | Com foto | Falta fotografar |
| --- | --- | --- | --- | --- | --- |
| Livros | 155 | 3 | 158 | 137 | 21 |
| HQs | 119 | 44 | 163 | 118 | 45 |
| **Total** | **274** | **47** | **321** | **255** | **66** |

- **Livros novos:** L157 O Capitão de Longo Curso, L158 Rapunzel, L159 O Fantasma de Canterville.
- **HQs novas:** HQ096, HQ104, HQ105, HQ124 a HQ131, HQ134 a HQ166.
- **Livros sem foto:** L002, L003, L008, L015, L018, L022, L023, L025, L026, L041, L042, L048, L066, L068, L084, L085,
  L086, L091, L133, L144, L146.
- **HQs sem foto:** HQ003, HQ004, HQ009, HQ010, HQ011, HQ017, HQ020 a HQ039, HQ041, HQ042, HQ048 a HQ060, HQ071, HQ086,
  HQ087, HQ088.
- **Números que não apareceram:** Homem-Aranha 2099 nº 10 e 11 (HQ132 e HQ133 guardados), X-Men 2099 nº 3 (HQ097 guardado).

## A conferir
- Selo **"Venda proibida"** na capa: L049, L052, L077, L148 e L156. Selo "Distribuição gratuita": L055, L056, L072, L078,
  L134, L137, L140, L149, L153 e L159.
- HQ105: sem capa; o nº 11 é suposição pela sequência.
- HQ143 (nº 21) aparece em duas fotos com os mesmos rasgos: cadastrada uma vez só.
- Refazer a foto, se der: IMG_4545 (HQ091, HQ092, HQ093, HQ095, HQ096 e HQ166, tremida) e HQ112 (reflexo).
- Sinopse só pela capa, sem enredo confirmado: HQ079, HQ089, HQ093, HQ119 e HQ144.
