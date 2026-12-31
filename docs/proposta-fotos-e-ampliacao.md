# Proposta: fotos reais dos livros e ampliação na ficha

30/12/2026, por Claude Code (PC Thiago), a pedido do Thiago. **Versão 3. A versão 2 foi aprovada
pelo Thiago em 30/12/2026; no mesmo pedido, ele mandou trocar a janela do livro por uma página própria (seção 9).**
Nada vai ao ar sem um novo ok dele.

Mudou na versão 2, depois da primeira amostra: o alinhamento é feito só pela face da frente (seção 2) e a ficha ganha
fotos de detalhe das partes gastas (seção 4).

## 1. O que muda para quem compra
- A capa ilustrada dá lugar à foto do próprio exemplar, nos livros já fotografados.
- O botão "Folhear o livro" sai da ficha, porque há só um ângulo de cada livro.
- Na ficha, dá para ampliar a foto e ver o estado da capa de perto.
- Livro com parte amassada, vincada ou gasta ganha fotos de detalhe: basta passar a foto para o lado.
- Livro sem foto continua com a capa provisória e o aviso "Capa ilustrativa", sem ampliação.

## 2. Padrão das fotos
| Item | Regra |
|---|---|
| Quadro | 1400 × 2029 px, a mesma proporção da ficha e do acervo (nada é cortado na tela) |
| Livro | todos com a mesma altura (81,5% do quadro), centralizados e na mesma linha de chão |
| Alinhamento | só pela **face da frente**: a borda esquerda é a dobra entre lombada e capa. Lombada e folhas que aparecem em volta saem da foto; o desenho da capa fica inteiro |
| Proporção | a real de cada livro, calculada pela lente da câmera (nada esticado nem achatado) |
| Fundo | tecido creme liso, igual em todas, com sombra suave (o fundo amassado é trocado) |
| Cor | uma única correção para todas: branco neutro, preto firme, cor um pouco mais viva |
| Desgaste | vincos, manchas, bordas e cantos gastos, etiquetas e plástico **não** são retocados |

Referências consultadas: Google Merchant Center (produto ocupando de 75% a 90% do quadro), eBay e Shopify
(fundo branco ou neutro, luz suave).

## 3. Peso
| Arquivo | Onde aparece | Peso medido |
|---|---|---|
| Pequeno, 480 px, WebP | acervo, busca, sugestões e sacola | média de 24 KB |
| Grande, 1400 px, WebP | só quando a ficha abre; serve também para a ampliação | média de 103 KB, com teto de 250 KB (a mais pesada medida deu 174 KB) |

- Cada foto de detalhe tem 1000 px de largura, pesa em média 48 KB e só carrega quando a pessoa passa para ela.
- As 24 fotos de uma página do acervo somam cerca de 0,6 MB e carregam conforme a pessoa rola.
- A estante da página inicial usa a capa recortada, sem o fundo, para continuar parecendo uma estante.
- Os arquivos já vão prontos nos dois tamanhos, sem depender do redimensionamento da Vercel.

## 4. Fotos de detalhe
**O que são:** recortes da mesma foto, na resolução original da câmera (de 1,5 a 1,8 vez mais detalhe que a foto
principal), com a mesma cor e o mesmo fundo. Mostram o que a foto mostra: capa, bordas e cantos da frente. Lombada,
contracapa e miolo precisam de fotos novas.

**Quais livros:** só os que têm desgaste visível, de 1 a 3 detalhes cada. Livro em bom estado fica com a foto principal.

**Como aparece na ficha**
- **Celular:** a pessoa passa a foto para o lado. Embaixo ficam os pontinhos e o contador ("1 de 3").
- **Computador:** miniaturas embaixo da foto e setas nos lados.
- **Teclado:** setas esquerda e direita trocam a foto quando a ampliação está fechada.
- Cada detalhe tem uma legenda curta do que se vê, por exemplo "Vinco no canto de baixo" ou "Borda gasta". A mesma frase
  serve ao leitor de tela.
- A ampliação da seção 5 funciona em todas as fotos. Com a foto ampliada, arrastar percorre a imagem; só com ela
  no tamanho normal o arrasto troca de foto.
- Se um detalhe não carregar, ele sai da galeria e o contador se ajusta.

**No banco:** os detalhes entram na coluna `paginas`, que já existe e hoje guarda as páginas de exemplo, no formato `/livros/L069/detalhe-1.webp#Canto
de baixo gasto` (arquivo e legenda). Assim não é preciso criar coluna nova.

## 5. Ampliação na ficha
**Computador**
- Com o mouse sobre a foto, ela amplia 2,2 vezes dentro da própria moldura e acompanha o ponteiro. Ao sair, volta.
- O cursor vira uma lupa. O texto da ficha não é coberto.

**Celular**
- Segurar o dedo na foto por um instante (cerca de 0,35 s; eram 0,2 s, mas nos testes isso prendia a rolagem de quem arrasta devagar) amplia; arrastando, a pessoa percorre a capa; ao
  soltar, volta. O ponto ampliado aparece um pouco acima do dedo, para a mão não tapar.
- Passar o dedo rápido continua rolando a página. Sem essa espera, a ficha travaria a rolagem em cima da foto.
- Um toque simples também amplia e deixa ampliado; outro toque volta.
- Dica discreta sob a foto, até o primeiro uso: "Toque ou segure para ampliar".

**Teclado e leitor de tela**
- A foto é um botão: "Ampliar a foto de {título}". Enter amplia, setas percorrem, Esc volta.
- Com movimento reduzido, a ampliação troca sem animação.

**Erros**
- Se a foto grande não carregar, fica a pequena, sem ampliação e sem mensagem de erro.
- Trocar de foto ou sair da página desfaz a ampliação.

## 6. Código (depois da aprovação)
- `LivroAberto.tsx` e `acervo/useFicha.ts` saem. Entram a rota `src/app/livro/[livro]/page.tsx`, a página em
  `src/components/livro/` e a galeria com ampliação em `src/components/GaleriaFotos.tsx`.
- Saem `Previa.tsx`, a biblioteca `react-pageflip` e as páginas de exemplo de `public/livros/`.
- `Capa.tsx`, `src/data/livros.ts` e `src/lib/acervo/adaptador.ts`: escolha entre foto pequena, grande e recortada.
- `public/livros/<código>/`: os arquivos de cada livro.
- Um SQL marca os livros com foto (`tem_foto` e `capa_url`) e grava os detalhes em `paginas`. O Thiago roda no Supabase **depois** da publicação das
  fotos.

## 7. Como o lote será feito
1. A mesma receita roda em todas as fotos, em paralelo, neste computador (o teste com 89 levou menos de 3 minutos).
2. Vários agentes com o modelo mais avançado conferem em paralelo cada foto tratada ao lado da original: capa
   inteira, reta, sem lombada, cor fiel, desgaste visível, base e sombra limpas, livro certo no código certo. Eles também
   apontam onde há desgaste, para os detalhes e as legendas.
3. O que reprovar é refeito e conferido de novo.
4. Bombardeio de testes na ficha (1440 e 375 px, teclado, celular) e só então o pedido para publicar.

## 8. O que já se sabe das fotos
- 89 fotos, de 81 livros; cerca de 25 têm desgaste visível para fotos de detalhe (contagem inicial). Lista em `docs/fotos-livros-2026-12-30.csv`; nas repetidas, entra a melhor.
- *O Fantasma de Canterville* não está no acervo: falta cadastrar, com estado e preço.
- *A Princesa que Enganou a Morte* tem dois exemplares (L143 e L144) e uma foto só: ela entra no L143.
- As capas revelam três autores que estão "A definir": L050 (Chas Newkey-Burden), L057 (John Flanagan) e
  L087 (Thomas Bulfinch).

## 9. Cada livro com a sua página (pedido do Thiago em 30/12/2026)
**O pedido:** ao abrir um livro, abre um endereço novo, só daquele livro, que a pessoa copia e manda para alguém. Quem
recebe cai direto na página do livro. Acaba a janela por cima da tela.

**Endereço**
- `/livro/vidas-secas-L069`: título e código do exemplar. Quem encontra o livro é o código, então o link continua valendo
  se o título for corrigido, e `/livro/L069` também abre.
- Links antigos (`/?livro=L069` e `/acervo?livro=L069`) levam à página nova, com o mesmo livro.

**A página**
- Cabeçalho, sacola, chat e rodapé do site, como no acervo.
- No topo, "Voltar para o acervo": devolve à lista com os filtros e no ponto em que a pessoa estava. Quem chegou por
  um link vai para o acervo completo. O voltar do navegador e do celular funciona como em qualquer página.
- Depois, o que a ficha já tinha: fotos (seções 4 e 5), título, autor, preço, estado, editora, ano, botão da sacola,
  outros volumes da saga e "Você também pode gostar". Cada livro dessas listas é um link para a página dele.
- **Botão "Compartilhar":** no celular, abre as opções do aparelho (WhatsApp, Instagram, copiar). No computador, copia o
  link e avisa "Link copiado".
- **Mandar o link no WhatsApp e nas redes** mostra a foto do livro, o título, o autor e o preço. Livro sem foto mostra a
  imagem da marca.

**Em volta**
- Na estante, no acervo, na busca e na sacola, o livro vira link de verdade: dá para abrir em outra aba e copiar o
  endereço com o botão direito ou segurando o dedo.
- O chat indica o livro pela página nova.

**Erros**
- Livro vendido ou código errado: "este livro não está mais na estante", com um botão para o acervo.
- Acervo fora do ar: o aviso "voltamos já", o mesmo das outras páginas.
- Se o aparelho não deixar copiar, o endereço aparece selecionado para a pessoa copiar.

## 10. Livros com foto primeiro no acervo (aprovado pelo Thiago em 30/12/2026)

- O acervo passa a abrir na ordem **"Com foto primeiro"**: antes os livros com foto do exemplar e, depois, os que ainda
  têm capa provisória. Em cada grupo, os que chegaram por último vêm na frente.
- Vale também com filtro e busca. "Chegaram por último", "Menor preço", "Maior preço" e "Título A–Z" continuam no menu
  "Ordenar por" (no celular, em "Filtrar e ordenar") e não mudam.
- A ordem inicial não aparece no endereço. As outras aparecem (`?ordem=recentes`), então o link guarda a escolha.
- Livro que ganhar foto pelo Dashboard sobe sozinho.
- A estante "chegaram agora" da página inicial continua mostrando as novidades por data.
