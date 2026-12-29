# Modelo de post e carrossel em recortes de papel

Estilo dos posts do Seboreando, decidido pelo Thiago em 29/12/2026 (Regras 10 e 12 do `AGENTS.md`). A `cena.js` traz as 7 lâminas do carrossel de apresentação, como exemplo, e a lâmina 8, um final simples com a xícara. O que faz o estilo e o que evitar está em `conteudo/biblioteca/identidade-dark.md`, seção 6.

## Como começar um post

1. Copiar esta pasta para `conteudo/producoes/<data>_<nome>/cena/`. Os caminhos se ajustam sozinhos.
2. Trocar frases, personagens e cenas em `L[1]`, `L[2]`... **Não repetir as cenas da apresentação:** cada post tem as suas.
3. Frase nova: `python gera-letras.py "todas as frases do post"`.
4. Gerar, abrir cada lâmina e conferir a lista abaixo.
5. Mandar ao Thiago e esperar o ok (Regra 11).

## Comandos

Precisa do Node com o Playwright (Chromium).

    npm i --no-save three@0.188.0 esbuild@0.28.2
    npx esbuild cena.js --bundle --format=iife --outfile=pacote.js
    node render.cjs laminas 1,2,3

No rascunho, `AM=16` antes do `node` deixa mais rápido (no PowerShell: `$env:AM=16`, em outra linha). As lâminas saem em PNG, 1080×1350.

## Assinatura (Regra 12)

- **Arroba:** o `render.cjs` coloca `@seboreando` no canto inferior esquerdo de toda lâmina e escolhe a letra clara ou vinho conforme o fundo. Deixar esse canto livre.
- **Xícara:** `mancha(svg, x, y, z, tamanho)` recorta a marca da xícara em papel. Usar na primeira ou na última lâmina (exemplo em `L[8]`). O símbolo ou o logo também valem.
- `SEM_ARROBA=1` tira o arroba. **Só com ordem do Thiago**; a única exceção até agora é o carrossel de apresentação.

## O que tem dentro da cena

| Parte | O que faz |
|---|---|
| `parede(claro, meio, escuro)` | Fundo da lâmina, sem moldura |
| `frase([linhas], {y, fs, cor, z, fios})` | Frase recortada com a letra da marca |
| `boneco(...)`, `livroCapa(...)` | Personagem articulado e livro |
| `gata(...)`, `cachorra(...)` | As duas bichinhas da casa |
| `peca`, `ret`, `circ`, `galho` | Peças de papel e formas prontas |
| `mancha(...)` | Marca da xícara |
| `luz(...)` | Luz e sombra da lâmina |

## Gato e cachorro (Regra 10)

Todo gato é a **gata tricolor** e todo cachorro é a **cachorra Lhasa Apso branca**, sem lacinho. Estão prontas em `bichos.js` (veja `bichos-previa.jpg`, que é a lâmina `L[9]`):

    gata(cena, x, y, z, tamanho, {pose:'sentada'})        // 'sentada', 'dormindo' ou 'cabeca'
    cachorra(cena, x, y, z, tamanho, {pose:'sentada'})    // 'sentada', 'deitada' ou 'cabeca'

- `x, y` é o ponto em que o bicho apoia no chão. Opções: `olho:'fechado'`, `px`/`py` (para onde olha), `inc` (inclina a cabeça), `lingua:false`.
- **O que não pode mudar na gata:** faixa branca no meio do rosto, preto sobre o olho direito de quem vê, alaranjado rajado do outro lado (nunca marrom), mancha preta no focinho, olhos verdes, faixa preta e laranja numa pata da frente.
- **Na cachorra (desenho 6, escolhido pelo usuário em 29/12/2026; poses em `cachorra-poses.jpg`):** olhar para cima com um fio branco embaixo do olho; testa lisa em arco redondo; cabelo repartido no meio; orelhas em mechas largas; focinho redondo em duas folhas, com nariz grande e boca fechada. Corpo com pouco pelo. Opções: `olho:'fechado'`, `lingua:true` (boca aberta), `py:0` (olhar para a frente), `px` (olhar para o lado).
- As fotos e os vídeos delas são da família e **não vão para o GitHub**.

## Conferir antes de mandar

- [ ] `@seboreando` legível no canto inferior esquerdo, sem nada por trás
- [ ] Xícara na primeira ou na última lâmina
- [ ] Em fundo claro, frase com `z:RENTE` e `fios:false`: sombra curta, para não atrapalhar a leitura
- [ ] Nenhuma letra encostando na outra e nada cobrindo personagem
- [ ] Texto a pelo menos 72 px das laterais
