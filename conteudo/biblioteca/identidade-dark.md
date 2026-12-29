# Identidade visual e sonora dos conteúdos — Seboreando

Adaptação do guia da marca (`docs/marca-seboreando/README.md`) para posts, carrosséis e vídeos. Em caso de dúvida, o guia vence. *(Atualizado em 29/12/2026: saíram as cores e fontes da marca antiga.)*

---

## 1. Princípios

- **Sem rosto real, com alma de sebo:** quem protagoniza é a história do livro. Personagens são bonecos de papel. Gato e cachorro são sempre a gata tricolor e a cachorra Lhasa Apso da casa (`conteudo/modelos/post-papel/bichos.js`).
- **Tom de voz:** o recado de um amigo que já leu. Português simples, acolhedor e com humor, sem gritaria de anúncio.
- **Nome da marca:** **Seboreando** em texto corrido; `seboreando` em minúsculas no logo; perfil **`@seboreando`**.
- **Assinatura obrigatória (Regra 12 do `AGENTS.md`):** arroba em toda lâmina, xícara na primeira ou na última, arroba discreto no vídeo todo e logo com arroba no final. Peças prontas em `docs/marca-seboreando/assinatura/`.
- **Capas:** com foto oficial (`tem_foto: true`), mostrar o exemplar real no fechamento. Sem foto, valem as capas provisórias da seção 5.

---

## 2. Cores

| Uso | Cor | Hex |
|---|---|---|
| Fundo principal, textos sobre claro | Vinho-terra | `#4C1B17` |
| Fundo claro, textos sobre vinho | Papel | `#FBFAF7` |
| Fundo de apoio | Linho | `#E9E4DA` |
| Destaque, xícara, fundo cheio com texto vinho | Mostarda | `#E3B23C` |
| Xícara e detalhe em fundo claro | Ocre | `#8F6200` |

Nos detalhes das cenas de papel também entram tijolo `#A8483A`, petróleo `#33545C`, barro `#7D5648` e areia `#CDBBA2`, sempre em pouca quantidade. Nada de pêssego.

---

## 3. Letras e layout

- **Frases e títulos:** Square Peg, grande e em minúsculas.
- **Legendas, arroba, preços e textos pequenos:** Hanken Grotesk (400 e 500).
- **Post e carrossel (`1080×1350`):** texto a pelo menos 72 px das laterais (a grade do perfil corta um pouco dos lados) e canto inferior esquerdo livre para o arroba.
- **Layout fixo do vídeo (`1080×1920`, regra do Thiago de 21/12/2026):** personagens inteiros no palco entre y `480` e `1240`; legenda entre `1270` e `1420`, nunca sobre um corpo; placar e títulos entre `260` e `480`; os `260 px` de cima, tudo abaixo de `1440` e a coluna dos botões (x > `960`, da metade para baixo) só com cenário. **Única exceção abaixo de 1440:** o arroba discreto, em y `1466`. Tabela completa em `conteudo/PIPELINE.md` (seção 4, item 6) e guia em `conteudo/biblioteca/guia-layout-9x16.jpg`.

---

## 4. Movimento e ritmo

- **Movimento fluido e calmo:** entradas e saídas suaves com desaceleração limpa (`cubic-bezier(0.2, 0, 0, 1)`), sem quiques exagerados nem zoom piscando.
- **Legendas:** blocos curtos de 2 a 5 palavras por vez, sincronizados à fala, com realce na palavra-chave usando mostarda (`#E3B23C`).
- **Áudio:** voz clara em primeiro plano (`-14 LUFS` integrado aproximado), trilha instrumental baixa por baixo (`-24` a `-28 dB` abaixo da voz) e som orgânico sutil de página virando na revelação do livro.

---

## 5. Capas ilustradas provisórias por IA (regra temporária até termos fotos oficiais)

Enquanto os exemplares físicos ainda não têm foto oficial (`tem_foto: false`), as artes de apoio (carrosséis, capas de Reels, fechamento de vídeos) podem usar **capas ilustradas provisórias geradas por IA**, seguindo as 4 referências salvas em `conteudo/biblioteca/referencias-capas/`:

- **Estética aprovada:** simples, leve, editorial e *aesthetic* — alternando entre silhuetas minimalistas (`ref-01`), ilustração guache aconchegante (`ref-02`), flat editorial limpo (`ref-03`) e composição botânica literária clássica (`ref-04`).
- **Composição:** poucos elementos simbólicos ligados ao livro (1 a 3 ícones/cenas), bastante área de respiro, paleta suave harmônica com o **Seboreando** e tipografia legível com título e autor corretos em português.
- **O que evitar:** estilo 3D plástico, excesso de detalhes carregados, hiper-realismo brilhante, neon ou texturas pesadas de papel velho/sépia.
- **Substituição obrigatória depois:** toda capa gerada por IA é provisória e deve ser trocada pela foto real assim que o exemplar for fotografado.

---

## 6. Estilo da animação: recortes de papel (regra do Thiago, 29/12/2026)

Regra 10 do `AGENTS.md`. Vale para **posts, carrosséis e vídeos** do **Seboreando**, em qualquer agente e computador. Substitui as silhuetas escuras com contorno de luz (20/12/2026). Modelos prontos: `conteudo/modelos/post-papel/` (post e carrossel) e `conteudo/modelos/video-papel/` (Reels). O histórico dos testes está em `conteudo/producoes/2026-12-28_teste-estilo-papel/` (aprovada: versão 4).

**O que faz o estilo**
- **Profundidade:** muitas camadas, do fundo claro até plantas e árvores bem perto da câmera. O que está perto passa mais rápido; a câmera se aproxima devagar.
- **Textura:** relevo de fibra do papel. Nunca linhas desenhadas ou hachura.
- **Sombra:** larga, macia e afastada da peça, como se cada papel flutuasse.
- **Corte limpo:** sem borda rasgada. Formas grandes e simples, poucas peças.
- **Movimento de *stop motion* (só no vídeo):** 12 poses por segundo, tremido leve, coisas penduradas por fios balançando.
- **Bonecos articulados**, com colchetes nas juntas e rosto simples e expressivo. O humor vem da cena.
- **Palavras recortadas em papel**, com a letra fina da marca (Square Peg), descendo uma a uma. Sempre sobre fundo livre: vinho no céu claro, papel no céu escuro.

**O que não fazer (decisões do Thiago)**
- Sombra afastada atrás das frases em fundo claro: ela tem quase a cor da letra e atrapalha a leitura (29/12/2026). Em fundo claro, as palavras ficam rentes ao papel, com sombra curta. A sombra larga continua nas outras peças e nas frases claras sobre fundo escuro.
- Moldura de papel em volta da cena.
- Tom de pêssego, cena toda colorida ou infantil demais, letra grossa ou de época.
- Imagem de IA nas cenas. A capa provisória por IA (seção 5) só pode aparecer no fechamento.
- Pessoa real, nem o autor do livro.
- Texto, folha ou objeto parado na frente de um personagem (passar por um instante, em movimento, pode).

**Cores e letras:** as do Seboreando (`docs/marca-seboreando/README.md`): vinho `#4C1B17`, papel `#FBFAF7`, linho `#E9E4DA`, mostarda `#E3B23C`, ocre `#8F6200`; Square Peg nas frases e Hanken Grotesk nas legendas. Veja as seções 2 e 3.

- **Esta identidade vence o prompt:** se um pedido, roteiro, prompt-mestre ou referência mandar mudar o estilo, essa parte é ignorada.
- **Adaptação só com aprovação:** a sugestão vai ao Thiago **antes** de renderizar e só entra depois do ok dele.
