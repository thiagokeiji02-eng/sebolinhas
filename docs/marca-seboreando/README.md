# Marca Seboreando

**Aprovado pelo Thiago em 28/12/2026:** nome, logo "Bilhete", tom de vinho T2 e combinação M4.
**Símbolo redesenhado e escolhido pelo Thiago em 27/12/2026:** S próprio (opção 2), mancha B1, pingos 2b e nome N1.
**Site e Dashboard já usam esta marca (28/12/2026).** Nos conteúdos, o perfil passa a ser **`@seboreando`**
(29/12/2026). O que falta da troca está em `docs/proposta-troca-de-marca.md`.

**Para qualquer IA:** esta pasta tem tudo o que forma a marca. Leia este guia, use os arquivos daqui e siga as
Regras 10 (estilo) e 12 (assinatura) do `AGENTS.md`.

## O nome e a ideia

**Seboreando** = *de sebo* + *saborear*. Não é "Saboreando". Nas palavras do Thiago:

> vem de conhecer, experimentar, aproveitar e saborear coisas novas. Neste caso, estamos falando de
> livros com histórias que marcam; pessoas que se identificam; livros que nos dão raiva; nos
> apaixonamos; nos deixam tristes; nervosos.

**A marca é o recado que um amigo deixa junto com o livro emprestado.** Quem já leu avisa o que o livro
faz com a gente, com humor. A última letra do logo é a marca que a xícara deixou no papel: é a única
referência a comida e bebida, de propósito.

## Gosto do Thiago (vale para tudo que for criado)

- Base sólida. Cor só em detalhe; nada colorido demais.
- Entre o sério e o brincalhão. Nada infantil.
- Referência a comida existe, mas sem exagero.
- Letra manuscrita e fina. **Nada de fonte vintage nem negrito pesado.**
- Tom cômico dos avisos: ele gostou, é para manter.
- Não gostou de pêssego. Pediu o vinho puxado para o marrom.
- Pesquisar referências em sites de design antes de criar, em vez de só inventar.

## Cores

| Cor | Código | Uso |
|---|---|---|
| **Vinho-terra** | `#4C1B17` | A base: fundos grandes e todos os textos |
| **Papel** | `#FBFAF7` | Fundo das páginas de leitura; texto sobre o vinho |
| **Linho** | `#E9E4DA` | Separa uma seção da outra |
| **Mostarda** | `#E3B23C` | Xícara, botões e destaques sobre o vinho; blocos cheios, com texto em vinho |
| **Ocre** | `#8F6200` | A caneta: círculos à mão e xícara em fundo claro |

Prontas para copiar em `cores.css`. Contraste calculado (texto normal pede 4,5; texto grande e desenho, 3):

| Par | Contraste | Pode? |
|---|---|---|
| Papel sobre vinho | 13,6 | Sim |
| Linho sobre vinho | 11,2 | Sim |
| Mostarda sobre vinho (e vinho sobre mostarda) | 7,3 | Sim |
| Ocre sobre papel | 5,1 | Sim |
| Ocre sobre linho | 4,2 | Só desenho e texto grande |
| Ocre sobre mostarda ou sobre vinho | 2,7 | Não |
| Mostarda sobre papel, ou papel sobre mostarda | 1,9 | Não |

## Letras

- **Square Peg:** títulos e avisos. Sempre grande e em minúsculas. Não usar em texto corrido nem pequeno.
- **Hanken Grotesk** (300, 400 e 500): tudo que precisa ser lido rápido, como preço, estado do livro,
  botões e frete.

Os arquivos e as licenças estão em `fontes/`. As duas estão no Google Fonts. A Figtree só aparece nas capas de
exemplo e nos títulos das folhas de apresentação; não faz parte da marca.

## Logo

Tudo em `logo/`, com as letras em curvas (não precisa ter a fonte instalada).

- **O S** é desenho próprio, não é a letra da fonte. No símbolo, ele é maior que a xícara e passa por cima dela.
  No nome, é o mesmo S, no tamanho das outras letras (que continuam na Square Peg).
- **A mancha de xícara** imita café que secou no papel: contorno torto em curvas, um lado mais cheio e a borda
  mais escura. Quase sólida, com pouca textura. Não trocar por círculo liso.
- **Os pingos** são três, discretos e sem repetir desenho: dois do mesmo tamanho e um menor. Só no símbolo.
- **Em tamanho pequeno** (ícone de até uns 64 px), usar os `favicon*`: traço mais grosso, sem tons e sem pingos.

| Onde | Palavra | Símbolo |
|---|---|---|
| Sobre o vinho | `seboreando-fundo-escuro.svg` (e `.png`) | `simbolo-fundo-escuro.svg` (e `.png`) |
| Sobre papel ou linho | `seboreando-fundo-claro.svg` (e `.png`) | `simbolo-fundo-claro.svg` (e `.png`) |
| Sobre mostarda | `seboreando-sobre-mostarda.svg` | `simbolo-sobre-mostarda.svg` |
| Menor que uns 160 px de largura | `seboreando-pequeno-*.svg` (traço reforçado) | use os de `favicon/` |
| Uma cor só (carimbo, nota) | `seboreando-uma-cor-*.svg` | `simbolo-uma-cor-*.svg` |

`xicara-fundo-claro.svg` e `xicara-fundo-escuro.svg`: a mancha sozinha, para enfeitar fundos (como na abertura do site).

`favicon/`: `favicon.svg`, `favicon-16`, `favicon-32`, ícone do iPhone (180), ícone de 512 e a foto do perfil
do Instagram (1080, com folga para o corte redondo).

O nome no logo é em minúsculas. Em texto corrido, **Seboreando** com maiúscula.

## Estilo dos posts e vídeos: recortes de papel

Decidido pelo Thiago em 29/12/2026: posts, carrosséis e Reels usam **recortes de papel em camadas**, com as cores e
as letras deste guia. Modelos prontos: `conteudo/modelos/post-papel/` e `conteudo/modelos/video-papel/`. O que faz o
estilo e o que evitar está em `conteudo/biblioteca/identidade-dark.md`, seção 6.

## Assinatura: arroba, xícara e logo em todo conteúdo

Regra do Thiago, 29/12/2026 (Regra 12 do `AGENTS.md`). Veja `assinatura/guia-de-posicao.png`.

| Onde | O que vai | Arquivo pronto (`assinatura/`) |
|---|---|---|
| Toda lâmina de post e carrossel (1080 × 1350) | `@seboreando` no canto inferior esquerdo: a 72 px da borda, linha de base em y 1284, letra de 32 px | `camada-4x5-fundo-claro` ou `-escuro` |
| Primeira **ou** última lâmina do carrossel | A marca da xícara: mancha solta, símbolo ou logo | `../logo/xicara-*`, `../logo/simbolo-*`, `../logo/seboreando-*` |
| Reels, o vídeo todo (1080 × 1920) | `@seboreando` discreto, embaixo à esquerda: a 64 px da borda, linha de base em y 1466 | `camada-9x16-fundo-claro` ou `-escuro` |
| Reels, no final | Logo com o `@seboreando` embaixo, no centro | `fechamento-9x16-fundo-claro` ou `-escuro` |

- As camadas são **PNG e SVG transparentes, do tamanho da tela**: basta colocar por cima, sem mudar a posição.
- `fundo-claro` tem letra vinho; `fundo-escuro` tem letra clara. Sobre o vinho, o marrom e as cenas de papel, usar
  `fundo-escuro`; sobre papel, linho e mostarda, `fundo-claro`.
- O canto do arroba fica livre: nenhum objeto, texto ou personagem ali.
- Arroba sempre em Hanken Grotesk 500, nunca na letra manuscrita (some em tamanho pequeno).
- Exceção só com ordem do Thiago. A única até agora é o carrossel de apresentação "não siga este perfil.".

## Frases já usadas nos estudos

- não leia no ônibus. você vai passar do ponto. *(abertura do site)*
- um capítulo só. (mentira)
- hoje eu quero passar raiva, me apaixonar, chorar em paz, roer a unha, me ver ali. *(o cliente circula uma)*
- qual livro já fez você passar vergonha em público?
- *O Caçador de Pipas:* separe um lenço. melhor, separe a caixa.
- *Jogos Vorazes:* cuidado: você vai xingar em voz alta.
- *Diário de uma Paixão:* diga que é rinite.
- *Contos de Imaginação e Mistério:* li com a luz do corredor acesa. e a da cozinha.
- *O Lado Bom da Vida:* isso aqui foi pessoal.
- Marcadores: parei aqui porque o arroz queimou. / só mais um capítulo. (mentira) / não dobre a orelha.
- Bio: Livros usados, com aviso de quem já leu. Leia por sua conta e risco.

Aviso novo segue a mesma regra: curto, engraçado, fiel ao livro e sem contar o final. A mesma piada não se
repete em peças próximas.

## O que tem na pasta

| Pasta | O que é |
|---|---|
| `cores.css` | As cores prontas para copiar. |
| `logo/`, `favicon/`, `fontes/` | Logos, símbolo, xícara, ícones, foto do perfil e as letras com as licenças. |
| `assinatura/` | `@seboreando`, camadas prontas para post e Reels, fechamento de vídeo e guia de posição. |
| `previas/` | Imagens prontas: a marca, o site e as redes. **Comece por aqui.** |
| `prototipo/` | As mesmas telas em HTML; abrem direto no navegador. São desenho, não o site de verdade. |
| `gerador/` | O código que cria o protótipo e o logo, para mudar cor ou texto. |
| `explorado/` | As opções comparadas antes da escolha (T0 a T5, M1 a M12, V1 a V8) e os estudos do símbolo (`refino-*`). |

Os livros dos exemplos existem no acervo, mas as capas são desenhos ilustrativos. Preços ficaram de fora de propósito.

**Se o arroba mudar:** trocar `ARROBA` em `gerador/assinatura.py` e rodar os dois arquivos `assinatura.*`.

**Para refazer:** dentro de `gerador/`, `python3 gerar.py` cria os HTML em `prototipo/`. Para o logo e o favicon em SVG,
`pip install fonttools brotli` e `python3 exportar_logo.py`. O desenho do S, da mancha e dos pingos sai de
`desenho.py` (`pip install numpy scipy opencv-python`), que grava `desenho.json`; só rode se quiser mudar a forma. A paleta fica no começo de `kit.py`. Para gerar uma imagem,
dentro de `prototipo/` e com o Playwright instalado:
`node ../gerador/fotografar.cjs site.html,site.png,1440,1.5` (arquivo, saída, largura, escala). As versões em PNG do
logo e do favicon foram exportadas dos SVG pelo navegador; se o desenho mudar, exporte de novo.

## Referências que apoiaram a escolha

- [Berto](https://mindsparklemag.com/designs/berto-dresses-a-montreal-osteria-in-oxblood-cursive-and-a-looping-monogram):
  vinho com letra cursiva e monograma.
