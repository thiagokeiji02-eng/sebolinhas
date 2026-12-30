# Proposta: fotos reais dos livros e ampliação na ficha

30/12/2026, por Claude Code (PC Thiago), a pedido do Thiago. **Aguardando aprovação. Nada foi alterado no site.**

## 1. O que muda para quem compra
- A capa ilustrada dá lugar à foto do próprio exemplar, nos livros já fotografados.
- O botão "Folhear o livro" sai da ficha, porque há só um ângulo de cada livro.
- Na ficha, dá para ampliar a foto e ver o estado da capa de perto.
- Livro sem foto continua com a capa provisória e o aviso "Capa ilustrativa", sem ampliação.

## 2. Padrão das fotos
| Item | Regra |
|---|---|
| Quadro | 1400 × 2029 px, a mesma proporção da ficha e do acervo (nada é cortado na tela) |
| Livro | todos com a mesma altura (81,5% do quadro), centralizados e na mesma linha de chão |
| Alinhamento | cantos levados ao esquadro e curva da capa desfeita, sem cortar o desenho |
| Fundo | tecido creme liso, igual em todas, com sombra suave (o fundo amassado é trocado) |
| Cor | uma única correção para todas: branco neutro, preto firme, cor um pouco mais viva |
| Desgaste | vincos, manchas, cantos gastos, etiquetas e plástico **não** são retocados |

Referências consultadas: Google Merchant Center (produto ocupando de 75% a 90% do quadro), eBay e Shopify
(fundo branco ou neutro, luz suave).

## 3. Peso
| Arquivo | Onde aparece | Peso medido (30 fotos) |
|---|---|---|
| Pequeno, 480 px, WebP | acervo, busca, sugestões e sacola | média de 29 KB |
| Grande, 1400 px, WebP | só quando a ficha abre; serve também para a ampliação | média de 125 KB, com teto de 250 KB |

- As 24 fotos de uma página do acervo somam cerca de 0,7 MB e carregam conforme a pessoa rola.
- A estante da página inicial usa a capa recortada, sem o fundo, para continuar parecendo uma estante.
- Os arquivos já vão prontos nos dois tamanhos, sem depender do redimensionamento da Vercel.

## 4. Ampliação na ficha
**Computador**
- Com o mouse sobre a foto, ela amplia 2,2 vezes dentro da própria moldura e acompanha o ponteiro. Ao sair, volta.
- O cursor vira uma lupa. O texto da ficha não é coberto.

**Celular**
- Segurar o dedo na foto por um instante (cerca de 0,2 s) amplia; arrastando, a pessoa percorre a capa; ao
  soltar, volta. O ponto ampliado aparece um pouco acima do dedo, para a mão não tapar.
- Passar o dedo rápido continua rolando a página. Sem essa espera, a ficha travaria a rolagem em cima da foto.
- Um toque simples também amplia e deixa ampliado; outro toque volta.
- Dica discreta sob a foto, até o primeiro uso: "Toque ou segure para ampliar".

**Teclado e leitor de tela**
- A foto é um botão: "Ampliar a foto de {título}". Enter amplia, setas percorrem, Esc volta (e só depois fecha a ficha).
- Com movimento reduzido, a ampliação troca sem animação.

**Erros**
- Se a foto grande não carregar, fica a pequena, sem ampliação e sem mensagem de erro.
- Trocar de livro ou fechar a ficha desfaz a ampliação.

## 5. Código (depois da aprovação)
- `LivroAberto.tsx`: sai o modo prévia e o botão; entra a foto ampliável em `src/components/FotoAmpliavel.tsx`.
- Saem `Previa.tsx`, a biblioteca `react-pageflip` e as páginas de exemplo de `public/livros/`.
- `Capa.tsx`, `src/data/livros.ts` e `src/lib/acervo/adaptador.ts`: escolha entre foto pequena, grande e recortada.
- `public/livros/<código>/`: os arquivos de cada livro.
- Um SQL marca os livros com foto (`tem_foto` e `capa_url`). O Thiago roda no Supabase **depois** da publicação das
  fotos. A coluna `paginas` do banco fica como está, para futuros ângulos.

## 6. Como o lote será feito
1. A mesma receita roda em todas as fotos, em paralelo, neste computador (o teste com 89 levou menos de 3 minutos).
2. Vários agentes com o modelo mais avançado conferem em paralelo cada foto tratada ao lado da original: capa
   inteira, reta, cor fiel, desgaste visível, base e sombra limpas, livro certo no código certo.
3. O que reprovar é refeito e conferido de novo.
4. Bombardeio de testes na ficha (1440 e 375 px, teclado, celular) e só então o pedido para publicar.

## 7. O que já se sabe das fotos
- 89 fotos, de 81 livros. Lista em `docs/fotos-livros-2026-12-30.csv`; nas repetidas, entra a melhor.
- *O Fantasma de Canterville* não está no acervo: falta cadastrar, com estado e preço.
- *A Princesa que Enganou a Morte* tem dois exemplares (L143 e L144) e uma foto só: ela entra no L143.
- As capas revelam três autores que estão "A definir": L050 (Chas Newkey-Burden), L057 (John Flanagan) e
  L087 (Thomas Bulfinch).
