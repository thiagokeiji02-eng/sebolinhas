# Proposta: sacola de verdade com fechamento pelo WhatsApp

Situação: **aprovada pelo Thiago em 17/12/2026** (implementação autorizada). Nenhuma linha de código foi alterada nesta versão de registro.

---

## 1. Objetivo

Transformar o contador estático **"Sacola"** do cabeçalho do site (`/` e `/acervo`) em uma sacola interativa ligada aos livros reais do Supabase (`L001`–`L126`), permitindo ao visitante revisar os exemplares escolhidos, remover itens, ver o subtotal e concluir o pedido enviando a lista pronta para o WhatsApp do **sebolinhas** (ou copiando o resumo para colar no Instagram `@sebolinhas_`).

---

## 2. Como abrir e navegar (Desktop e Celular)

- **No cabeçalho (`Cabecalho.tsx`):** o item "Sacola" passa a ser um botão real (`min-height: 44px`, foco visível, `aria-expanded` e `aria-haspopup="dialog"`), mantendo o ícone e o contador em cobre `#8E4F26` com texto branco. Funciona igualmente na página inicial (`/`) e em `/acervo`.
- **Na ficha do livro (`BotaoSacola.tsx`):** quando o livro já estiver na sacola, ao lado do selo *"Na sua sacola"* aparecem os atalhos discretos **"Ver sacola"** (abre a gaveta) e **"Tirar"** (remove direto com 1 toque).
- **Desktop (`>= 768 px`):** gaveta lateral à direita com largura `min(440px, 100%)`, fundo branco, borda esquerda suave e véu escuro translúcido sobre a loja.
- **Celular (`< 768 px`):** folha inferior (*bottom sheet*) ocupando `100%` da largura e até `90dvh` de altura, com cantos superiores arredondados (`16px`) e rodapé fixo ao alcance do polegar.
- **Sem teclado automático no celular:** ao abrir a sacola, o foco inicial vai para o contêiner do diálogo (`role="dialog"` / botão de fechar), nunca para caixas de texto — respeitando a regra de só abrir o teclado virtual quando o usuário tocar deliberadamente num campo.
- **Acessibilidade e movimento:** usa `useModal` (trava rolagem e pausa o Lenis, aplica `inert` no fundo e prende `Tab`/`Shift+Tab`), fecha com `Esc`, clique no véu ou botão `X`, e devolve o foco ao botão que abriu a sacola. Transições na curva `cubic-bezier(0.2, 0, 0, 1)` sem quique; com `prefers-reduced-motion: reduce`, apenas fades curtos.

---

## 3. Conteúdo e comportamento da sacola

### Topo fixo
- Título **"Sua sacola"** (em Fraunces) + contador discreto em `tabular-nums` (ex.: `2 livros`) + botão **"Fechar"** (`44×44 px`).

### Lista rolável de exemplares
- Como todo exemplar de sebo é único, **não há seletor de quantidade**.
- Cada item mostra:
  1. **Miniatura da capa** (foto real ou capa genérica `/api/capa`).
  2. **Título** (clicável: fecha a sacola suavemente e abre a ficha daquele livro, sem empilhar dois modais) e **autor**.
  3. **Código e conservação:** ex. `L111 · Bom`.
  4. **Preço:** formatado (`R$ 28,00`) ou **`A combinar`** quando o livro estiver com preço `0`.
  5. **Botão "Remover"** (`>= 44×44 px` de área de toque), exibindo um aviso temporário discreto (*"Removido da sacola"* com botão **"Desfazer"** por 5 segundos).

### Exemplar vendido ou indisponível
- A sacola guarda apenas os IDs no `localStorage` (`sebolinhas:sacola`) e cruza com os livros disponíveis recebidos do Supabase.
- Se algum exemplar salvo antes tiver sido marcado como `Vendido` ou removido do estoque, ele não entra no pedido e aparece um aviso calmo no topo da gaveta: *"Um livro que estava na sua sacola não está mais disponível e foi retirado."*

### Estado vazio
- Texto acolhedor: *"Sua sacola está vazia."* + linha de apoio *"Cada exemplar aqui é único — quando encontrar um livro, adicione para reservar pelo WhatsApp."* + botão verde **"Explorar o acervo"** (em `/`, navega para `/acervo`; em `/acervo`, fecha a sacola com foco na busca).

### Rodapé fixo
- **Subtotal:**
  - Todos com preço definido: `Subtotal · R$ 84,00`.
  - Mistura de livros com preço e sem preço: `Subtotal parcial · R$ 56,00 (+ 1 a combinar)`.
  - Todos com preço `0`: `Valor total · A combinar`.
- **Nota de frete:** texto discreto *"Frete e entrega combinados no WhatsApp."*
- **Campo opcional de CEP (a confirmar):** campo leve com máscara `00000-000` (opcional, nunca obrigatório) para já ir na mensagem e agilizar o cálculo do envio por vocês.
- **Ação principal:** botão verde `#2F6B2B` (`hover #24521F`) **"Pedir pelo WhatsApp"**, ocupando a largura total.
- **Ações secundárias:**
  - **"Copiar lista do pedido"** (útil no computador sem WhatsApp Web ou para mandar no Direct do Instagram `@sebolinhas_`, mudando para *"Lista copiada"* por 3 segundos).
  - **"Limpar sacola"** (pede confirmação em um segundo toque para evitar apagar por engano).

---

## 4. Mensagem enviada para o WhatsApp

Ao clicar em **"Pedir pelo WhatsApp"**, abre `https://wa.me/<NEXT_PUBLIC_WHATSAPP_LOJA>?text=...` em nova aba (ou no app do WhatsApp no celular) com texto limpo e sem emojis:

```text
Oi, sebolinhas! Gostaria de reservar estes livros da minha sacola:

- Sussurro (L111) · Bom · A combinar
- Diário de uma Paixão (L014) · Bom · R$ 28,00

Subtotal parcial: R$ 28,00 (+ 1 a combinar)
CEP para calcular o frete: 01310-100
```

*(A linha de CEP só aparece se o visitante preencher o campo.)*

---

## 5. Erros, casos de borda e arquitetura

- **`NEXT_PUBLIC_WHATSAPP_LOJA` ainda não configurado:** o botão copia a lista automaticamente para a área de transferência e mostra a mensagem *"Número do WhatsApp da loja ainda não configurado — a lista foi copiada para você colar no @sebolinhas_."* (nenhum erro silencioso nem link quebrado).
- **`localStorage` bloqueado ou modo privado restrito:** o `useSacola()` já mantém estado em memória durante a navegação e sincroniza entre abas via `window.addEventListener("storage", ...)` quando disponível.
- **Compatibilidade com `cacheComponents` em `/acervo`:** hoje `CascaAcervo.tsx` fica fora do `<Suspense>` enquanto a lista de livros é carregada dentro de `<GradeAcervoServidor />`. Na implementação, um provedor leve de catálogo no cliente (ou hidratação compartilhada dentro da página) garante que o cabeçalho em `/acervo` também conheça os detalhes completos (`titulo`, `codigo`, `preco`, `capa`) dos IDs salvos na sacola sem quebrar o streaming do Next.js 16.
- **Variável de ambiente pública:** `NEXT_PUBLIC_WHATSAPP_LOJA` (formato `5511999999999`) entra em `.env.example`, `.env.local` e na Vercel (nunca no código-fonte fixo nem em arquivo versionado).

---

## 6. Decisões aprovadas pelo Thiago (17/12/2026)

1. **WhatsApp da loja (`NEXT_PUBLIC_WHATSAPP_LOJA`):** deixar pronto com variável opcional e fallback automático de copiar a lista; número será adicionado depois.
2. **Campo de CEP opcional dentro da sacola:** incluído como opcional (sem abrir o teclado automaticamente ao abrir a gaveta).
3. **Depois de clicar em "Pedir pelo WhatsApp":** **manter** os livros na sacola.
