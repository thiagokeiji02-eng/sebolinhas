# Terceiro lote de fotos: as 45 HQs que faltavam, e a marca das HQs (01/01/2027)

Preparado por Claude Code (PC Thiago). **Ainda não publicado: espera o ok do Thiago.** Com este lote, todas as HQs têm foto.

## Ordem
1. Publicar o código (fotos, sinopses, filtro "Marca" e ajustes de saga).
2. Rodar `01-marcas-e-fotos.sql` no Supabase. Deve responder 321 itens, 300 com foto, 21 sem foto, 0 HQs sem foto,
   marvel 135, dc 29, vertigo 4, image 3, dark_horse 5 e 0 HQs sem marca.
   Ele já inclui a migration `supabase/migrations/20270101120000_marcas_das_hqs.sql`: não precisa rodar as duas.
3. Se o Thiago aprovar os estados, rodar `02-estados-opcional.sql` (5 HQs passam de Bom para Regular).
4. Atualizar o espelho `conteudo/acervo/DISPONIVEIS.md` com `scripts/sincronizar-dashboard-conteudo.mjs`.

O SQL foi conferido sem um Postgres de verdade (estrutura, contas e efeito simulados com os cadastros reais, rodando duas vezes).
Ele roda inteiro ou não muda nada.

## Balanço
| | Cadastrados | Com foto antes | Entram agora | Com foto | Falta fotografar |
| --- | --- | --- | --- | --- | --- |
| Livros | 158 | 137 | 0 | 137 | 21 |
| HQs | 163 | 118 | 45 | 163 | 0 |
| **Total** | **321** | **255** | **45** | **300** | **21** |

- **HQs deste lote:** HQ003, HQ004, HQ009, HQ010, HQ011, HQ017, HQ020 a HQ039, HQ041, HQ042, HQ048 a HQ060, HQ071, HQ086,
  HQ087 e HQ088. Cada uma com capa, recorte, fotos de detalhe (47 ao todo, quando há marca de uso), imagem de compartilhar,
  sinopse com gancho e condição anotada.
- **Livros sem foto:** L002, L003, L008, L015, L018, L022, L023, L025, L026, L041, L042, L048, L066, L068, L084, L085,
  L086, L091, L133, L144, L146.
- **Originais:** 17 fotos em `Documents\Sebolinha\fotos-livros\originais\2027-01-01\`.
- As fotos novas de HQ014, HQ072 e HQ090 não entraram: as que já estão no site têm menos reflexo.

## Marca das HQs
Marvel 132, DC 16, DC (Vertigo) 4, DC e Dark Horse 5, Marvel e DC 3, Image 2, DC e Image 1 (163 ao todo).
Regra e decisões em `docs/proposta-autores-hqs.md`.

## A conferir
- **Autores:** continuam sem cadastro até haver foto da página de créditos (ou o nome aparecer na capa).
- **Estados (opcional):** HQ025, HQ027, HQ056, HQ059 e HQ060 mostram mais desgaste do que "Bom".
- **HQ022:** tem etiqueta de segurança do Carrefour colada na capa.
- **HQ035:** o círculo branco na capa pode ser adesivo ou parte da impressão.
- **Refazer a foto, se der:** IMG_4545 (HQ091, HQ092, HQ093, HQ095, HQ096 e HQ166, tremida) e HQ112 (reflexo).
- Sinopse só pela capa, sem enredo confirmado (lotes anteriores): HQ079, HQ089, HQ093, HQ119 e HQ144. Neste lote, nenhuma.
