# Proposta: venda de ponta a ponta (pacote 2 da auditoria)

**Status:** **versão 2 aprovada pelo Thiago em 22/12/2026**, com as recomendações da seção 9. Em execução por Claude Code
(PC Thiago).
**Escrita em** 22/12/2026, por Claude Code (PC Thiago). **Versão 2, no mesmo dia:** sem aviso por WhatsApp e com os
e-mails do cliente pedidos pelo Thiago (seção 2).
**Cobre:** itens 1, 2, 4 a 7, 12, 18, 22, 27, 30 e 35 de `docs/auditoria-2026-12-20.md` e a Fase 4 de
`docs/proposta-pagamento-mercado-pago.md`.

**Decisões já tomadas pelo Thiago (22/12):** o boleto sai; o aviso por WhatsApp fica para depois; o
cliente recebe e-mail sobre o pagamento (pendente, negado, confirmado), o envio e a saída para entrega.

**Já resolvido no pacote 1:** "Continuar o pagamento", textos da página do pedido em cada situação, prazos de
reserva, nome e DDD inválidos. Aqui entra só o que falta.

## 1. O que muda, em resumo

1. A venda paga aparece no painel na hora, com som, e chega por e-mail à equipe. O cliente recebe e-mail a cada etapa do pedido.
2. A tela Pedidos passa a mostrar os pedidos de verdade, e os botões passam a funcionar.
3. Um livro vendido ou reservado pelo site não volta à venda por engano.
4. Duas pessoas editando ao mesmo tempo não apagam o trabalho uma da outra.
5. Reembolso, contestação e pagamento atrasado viram alerta, em vez de passarem despercebidos.
6. O checkout pede CPF quando há envio, não aceita boleto e avisa se o valor mudou.

O pagamento pelo site continua **desligado** até tudo estar testado e o pacote 4 (preços, fotos, textos legais e
chaves de produção) ficar pronto.

## 2. Avisos por e-mail

### Para o cliente

| E-mail | Quando sai | O que diz |
|---|---|---|
| **Pagamento pendente** | O Pix foi gerado e ainda não foi pago, ou o cartão está em análise | Pix: "Falta pagar o pedido SB-1042. Seus livros estão guardados até 15h40", com "Continuar o pagamento". Análise: "O Mercado Pago está conferindo seu pagamento. Você não precisa fazer nada" |
| **Pagamento negado** | O Mercado Pago recusou | "O pagamento não foi aprovado e nada foi cobrado." Se a reserva ainda vale, até que horas e "Tentar de novo". Se venceu, link para o acervo |
| **Pagamento confirmado** | O pagamento foi aprovado | Livros, total, forma de pagamento, entrega e link do pedido. Na retirada, endereço e horário |
| **Pedido enviado** | A equipe toca em "Marcar como enviado" | Transportadora, prazo, código e link de rastreio |
| **Saiu para entrega** | A equipe toca em "Saiu para entrega" | "Seu pedido está a caminho e deve chegar em breve", com o link de rastreio |

**Regras**
- Cada e-mail sai uma vez por pedido. Cartão recusado três vezes seguidas gera um só "Pagamento negado".
- Nunca chega e-mail atrasado: se o pagamento já foi confirmado, o "pendente" e o "negado" não saem mais.
- Quem abre o Mercado Pago e desiste sem escolher como pagar não recebe nada.
- Livro já vendido quando o pagamento chega: em vez de "confirmado", vai "Recebemos seu pagamento, mas um livro já tinha
  sido vendido. Vamos devolver o valor", com o contato da loja.
- Ao marcar como enviado sem rastreio, o painel avisa que o cliente não terá como acompanhar. Se o código entrar depois, o
  painel oferece mandar o e-mail de novo.
- Os e-mails têm a marca, funcionam no celular e trazem o contato da loja. Não levam CPF nem endereço completo e não têm
  propaganda.
- O checkout avisa: "Vamos mandar as novidades do pedido para este e-mail."

**"Saiu para entrega" não tem como ser automático agora.** O Melhor Envio informa quando o pacote foi postado, entregue ou
não entregue, mas não informa que saiu para entrega. Os avisos automáticos dele também não valem para etiquetas compradas no
site, que é como vocês compram. Por isso será um botão no painel, para quando vocês virem isso no rastreio. É opcional: o
e-mail "Pedido enviado" já leva o link para o cliente acompanhar sozinho.

### Para a equipe

| Acontecimento | Painel | E-mail |
|---|---|---|
| Pedido pago | sim, com som | sim |
| Problema: livro já vendido, valor diferente, reembolso ou contestação | sim, em destaque | sim |
| Pedido criado e ainda não pago | só na lista | não |

**Texto:** "Venda nova: SB-1042, 2 livros, R$ 58,40, envio por PAC. Abra o painel para ver." Leva o link do painel e **não
leva** nome, endereço, telefone nem CPF do cliente.

### Como é enviado
- **Um Gmail só da loja,** com verificação em duas etapas e uma "senha de app" guardada na Vercel. Não tem custo nem exige
  domínio. O Google limita em torno de 500 e-mails por dia, muito acima do necessário.
- **Quando houver domínio próprio:** trocar para um serviço de envio, como o Resend (grátis até 100 por dia e 3.000 por
  mês). Sem domínio, o Resend só envia para o dono da conta, então não serve para clientes.
- **Se o e-mail falhar,** o pedido segue normalmente. O detalhe do pedido mostra quais e-mails saíram e quando, e
  "Tentar de novo" para os que falharam.

## 3. Tela Pedidos

**Lista:** pedidos reais, do mais novo para o mais antigo, com busca por código, cliente ou livro, período e abas:
Precisa de atenção, Todos, Aguardando pagamento, Pago, Enviado, Entregue, Cancelado e Devolvido.
- "Precisa de atenção" só aparece quando há problema e vem primeiro.
- O número ao lado de "Pedidos" no menu conta os pagos ainda não enviados e os com problema.
- Pedido novo entra na lista sozinho, sem recarregar.
- **Sem pedidos:** "Nenhum pedido ainda. Quando alguém comprar pelo site, ele aparece aqui."
- **Sem conexão:** "Não conseguimos carregar os pedidos. Tentar de novo."

**Detalhe:** livros com código para achar na estante, cliente, entrega, valores, forma de pagamento, andamento e
anotações da equipe.

| Situação | Botões |
|---|---|
| Aguardando pagamento | Conferir pagamento · Falar com o cliente · Cancelar pedido |
| Pago, com envio | **Marcar como enviado** (rastreio opcional) · Copiar endereço · Falar com o cliente |
| Pago, para retirar | **Marcar como retirado** · Falar com o cliente |
| Enviado | **Saiu para entrega** · Marcar como entregue · Copiar rastreio · Corrigir rastreio |
| Com problema | O que houve, o que fazer, link do Mercado Pago · **Marcar como resolvido** |

- **"Falar com o cliente"** só abre a conversa no WhatsApp de vocês, com a mensagem já escrita. Nada é enviado sozinho.
- **"Imprimir etiqueta" sai** e vira "Copiar endereço" e "Copiar CPF". A etiqueta continua sendo comprada no Melhor
  Envio; comprar pelo painel fica para depois.
- **Cancelar** pede confirmação: "Cancelar o SB-1042? Os 2 livros voltam para a vitrine." Pedido já pago não tem esse
  botão: primeiro se devolve o dinheiro no Mercado Pago.
- **Mudança errada** pode ser desfeita por 10 segundos. O e-mail ao cliente só sai depois desse tempo.
- **Celular:** o detalhe ocupa a tela toda, com o botão principal fixo embaixo.

**Visão geral:** a lista de pedidos a resolver passa a ser real. Os gráficos e totais continuam com a faixa "dados de
exemplo", porque fazem parte de outro pacote.

## 4. Livro não é vendido duas vezes (itens 2, 30 e 35)

- O editor grava **só os campos alterados**. Quem corrige a observação não mexe mais no preço nem na situação.
- Se as duas pessoas mudarem o **mesmo campo**, a segunda vê: "Este livro mudou enquanto você editava. Preço agora:
  R$ 25,00. O seu: R$ 20,00", com "Usar o meu" e "Ficar com o atual".
- Livro preso a um pedido do site mostra "Reservado pelo pedido SB-1042", com link. Situação, venda no balcão e
  exclusão ficam travadas até o pedido ser resolvido; título, foto e observação continuam livres.
- **A trava também fica no banco.** Mesmo uma aba antiga aberta não consegue devolver o livro à vitrine.
- "Alterar preços" em lote pula livros reservados por pedido e diz quantos pulou.
- **Conteúdo:** uma aba que ficou sem internet envia só o que mudou e não apaga a legenda nova. Se as duas mexeram no
  mesmo texto, o painel mostra as duas versões para escolher.

## 5. Dinheiro que volta ou chega tarde (itens 6, 7 e 27)

| O que aconteceu | O que o sistema faz |
|---|---|
| Reembolso total | Pedido vira "Devolvido" e avisa a equipe. O livro **não** volta sozinho: aparece "Voltar para a vitrine" |
| Reembolso parcial | Continua "Pago", mostra o valor devolvido e avisa |
| Contestação no cartão | Alerta "Não envie ainda" e avisa |
| Pagou depois do prazo e o livro ainda está livre | A venda vale normalmente |
| Pagou depois do prazo e o livro já foi vendido | O cliente vê que receberá o dinheiro de volta, e a equipe recebe alerta com o link para devolver |
| Valor menor que o total, ou não informado | "Precisa de atenção", nunca "Pago" em silêncio |

- **A devolução é feita por vocês no Mercado Pago**, não pelo site. É dinheiro saindo, e é mais seguro uma pessoa
  conferir.
- **Aviso perdido do Mercado Pago:** o site confere os pedidos em aberto e os cancelados há pouco quando o painel é
  aberto e uma vez por dia. Também há o botão "Conferir pagamento".
- Quando a reserva vence, o site tenta encerrar a cobrança no Mercado Pago. O alcance disso precisa ser confirmado no
  ambiente de teste.

## 6. Mudanças na compra

- **Boleto:** sai do Mercado Pago (excluindo o tipo `ticket`, que também leva junto pagamento em lotérica) e de todos os
  textos da sacola e do chat. Ficam Pix, cartão em até 3x e saldo Mercado Pago. Os 3 dias de reserva passam a valer só
  para pagamento em análise.
- **CPF:** só para "Receber em casa", com a explicação "Os Correios e as transportadoras pedem o CPF de quem recebe."
  - Confere os dígitos; erro: "Confira o CPF: algum número não bate."
  - Só a equipe vê. No painel aparece escondido (•••.•••.•89-••), com "Mostrar" e "Copiar".
  - Não vai para aviso, e-mail, registro técnico nem para o chat, que continua sem pedir CPF.
  - É apagado 6 meses depois da entrega ou do cancelamento.
- **Valor mudou:** nada é cobrado sem a pessoa ver. "O frete mudou de R$ 21,72 para R$ 23,10. Novo total: R$ 53,10",
  com "Continuar" e "Voltar".
- **Rastreio** na página do pedido ganha o link para acompanhar.
- **Cancelado** diz o motivo certo: prazo vencido, cancelado pela loja ou devolvido.

## 7. Por dentro (técnico)

- **Migration nova** (depois da `20261221120000`): CPF, motivo do cancelamento, valor devolvido, problema e resolução,
  situação "Devolvido", tabela de avisos enviados (única por pedido, acontecimento e destinatário), horário de saída para entrega, trava dos livros de pedido
  online e funções da equipe para enviar, entregar, cancelar e resolver. Tudo com RLS só para quem está em `perfis`.
- **Ordem para ativar:** definida na entrega, com o código compatível com o banco antigo, como no pacote 1.
- **Avisos** saem do servidor depois da resposta ao Mercado Pago, para não atrasar a confirmação.
- **Variáveis novas (só os nomes):** `EMAIL_LOJA_USUARIO`, `EMAIL_LOJA_SENHA_APP`, `AVISO_EMAILS`. Nenhuma com
  `NEXT_PUBLIC_`.
- **Dependência nova:** `nodemailer`, para enviar pelo Gmail.

### Divisão do trabalho (arquivos sem sobreposição)

| Frente | Arquivos |
|---|---|
| Banco | migration nova |
| Pagamento e avisos | `src/app/api/pagamento/`, `src/lib/pagamento/`, `src/lib/pedidos/`, `src/lib/avisos/` (novo) |
| Compra | `src/components/sacola/`, `SacolaGaveta.tsx`, `src/app/pedido/`, textos de `src/lib/sac/intencoes.ts` |
| Tela Pedidos | `PedidosTela.tsx`, `PedidosAcao.tsx`, `Painel.tsx`, `src/app/dashboard/pedidos/` |
| Acervo e Conteúdo | `src/lib/acervo/loja.ts`, `EditorLivro.tsx`, `TabelaAcervo.tsx`, `PrecoEmMassa.tsx`, `conteudo/loja.ts` |

### Etapas
1. Banco, trava dos livros e edição sem conflito.
2. Tela Pedidos real.
3. Boleto, CPF, valor alterado, reembolso e contestação.
4. E-mails para o cliente e para a equipe.
5. Bombardeio de testes (Regra 3) no site e no painel, em bancos falsos, em 1440 e 375 px.
6. Ok do Thiago, publicação e compra de teste.

## 8. Fora desta proposta

Aviso automático por WhatsApp (fica para depois, por decisão do Thiago), etiqueta comprada pelo painel, devolução de dinheiro pelo painel, relatórios e gráficos reais, venda de balcão com
valor e canal, textos legais (pacote 4) e nota fiscal.

## 9. O que o Thiago precisa decidir

1. **Gmail da loja:** criar um só para enviar os e-mails? *Recomendo que sim.*
2. **"Saiu para entrega" por botão:** pode ser assim? *Recomendo que sim, sem obrigação de usar em todo pedido.*
3. **E-mail de pedido cancelado ou devolvido:** incluir também? *Recomendo que sim, para o cliente não ficar sem resposta.*
4. **CPF apagado após 6 meses:** está bom? *Vale confirmar com o contador se é preciso guardar por mais tempo.*

## 10. Fontes consultadas (22/12/2026)

- [Resend: limites](https://resend.com/docs/knowledge-base/account-quotas-and-limits.md) e
  [envio sem domínio](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain)
- [Google: senhas de app](https://support.google.com/mail/answer/185833) e
  [limite de envio](https://support.google.com/mail/answer/22839)
- [Mercado Pago: excluir meios de pagamento](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/additional-settings/exclude-payment-methods)
  e [reembolsos](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/refunds-cancellations)
- [Melhor Envio: CPF do destinatário](https://docs.melhorenvio.com.br/reference/inserir-fretes-no-carrinho) e
  [avisos de rastreio](https://docs.melhorenvio.com.br/docs/webhooks)

**A confirmar no ambiente de teste:** que excluir `ticket` tira o boleto e mantém o Pix, como o Mercado Pago informa uma
contestação e em que momento aceita encerrar uma cobrança.
