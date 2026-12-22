# Proposta: pagamento online com Mercado Pago

**Status:** **aprovada pelo Thiago em 20/12/2026**, que mandou as informações pedidas e vai criar as contas. Em execução por Claude Code, em fases (seção 9).
**Depende de:** pedidos reais no Supabase (item 4 dos "Próximos passos aprovados"). Esta proposta já inclui essa parte, porque sem pedido gravado não há o que pagar.

## 1. Por que Mercado Pago e não Stripe

Pesquisa feita em 20/12/2026. Os números vêm de blogs e calculadoras de dezembro de 2026, não da página oficial, que não se deixa ler automaticamente. **Confira em mercadopago.com.br/costs-section antes de fechar.**

| | Mercado Pago (Checkout Pro) | Stripe Brasil |
|---|---|---|
| Pix | **0,99%**, dinheiro na hora | 1,19%; em várias fontes, só por convite para contas brasileiras |
| Cartão de crédito | 4,98% recebendo na hora; cai para cerca de 3% a 4% recebendo em 14 ou 30 dias | 3,99% + R$ 0,39, recebendo em 30 dias |
| Boleto | cerca de R$ 3,49 a R$ 3,99 | R$ 3,45 |
| Mensalidade | não tem | não tem |
| Clientes já conhecem | sim, muita gente já tem conta e cartão salvos | pouco conhecido no Brasil |

**Exemplo com um livro de R$ 30:**
- no Pix, o Mercado Pago cobra R$ 0,30 e o Stripe, R$ 0,36;
- no cartão recebendo na hora, o Mercado Pago cobra R$ 1,49;
- no Stripe, o cartão custa R$ 1,59 e o dinheiro só chega depois de 30 dias.

Para um sebo, com tíquete baixo e muito Pix, o Mercado Pago sai mais barato e é mais conhecido.

## 2. Como vai funcionar para quem compra

Usaremos o **Checkout Pro**: a pessoa termina o pagamento numa página segura do próprio Mercado Pago e volta para o site. Assim:
- o site nunca recebe número de cartão;
- já vêm prontos o Pix com QR Code, o cartão com parcelamento, o boleto e o saldo Mercado Pago.

**Passo a passo na sacola:**
1. A sacola ganha um botão principal **"Pagar agora"**. O botão "Pedir pelo WhatsApp" sai da sacola. Ele só aparece quando a pessoa escolhe **"Retirar com a gente"** (veja o item 2).
2. Ao tocar em "Pagar agora", abre uma etapa curta na própria gaveta:
   - **nome** e **WhatsApp**, que são obrigatórios;
   - **e-mail**, que é opcional e serve para o recibo do Mercado Pago;
   - **entrega**, em duas opções:
     - **"Receber em casa"**: a pessoa digita o CEP e o site mostra na hora as opções de frete com preço e prazo, por exemplo "PAC: R$ 18,40, 6 a 9 dias úteis" e "SEDEX: R$ 31,90, 2 a 3 dias úteis". Ela escolhe uma e completa o endereço; o número e o complemento são digitados, o resto vem do CEP. O frete escolhido entra no total e vai junto para o checkout do Mercado Pago;
     - **"Retirar com a gente"**: sem frete. Aparecem o endereço e o horário de retirada, com duas saídas: "Pagar agora", pelo Mercado Pago, e "Combinar pelo WhatsApp", que é o único lugar onde o WhatsApp continua.
3. O botão "Ir para o pagamento (R$ X)" grava o pedido e leva a pessoa à página do Mercado Pago.
4. Na volta, aparece uma página **/pedido/[código]**:
   - **"Pagamento aprovado!"**, com o resumo do pedido e o botão "Falar com a gente no WhatsApp";
   - **"Pagamento em análise"**, quando é boleto ou o cartão está em revisão: o livro fica guardado por 3 dias;
   - **"Pagamento não concluído"**, com o botão "Tentar de novo", enquanto a reserva ainda vale (veja os prazos abaixo);
   - **"Pagamento recebido"**, com aviso, quando o pagamento chegou mas um livro já tinha sido vendido: a página pede que a pessoa fale com a gente para receber o dinheiro de volta.

**Livro único:** cada exemplar só existe uma vez, então ninguém pode pagar um livro que outra pessoa acabou de comprar.
- Quando o pedido é criado, os livros ficam reservados. **Prazos (pacote 1 da auditoria, 21/12):** contam da criação do pedido e não renovam com visitas: **30 min** para começar a pagar; **60 min** com Pix gerado ou forma desconhecida; **3 dias** com boleto ou pagamento em análise. Pagamento recusado volta ao prazo de 30 ou 60 min.
- Se alguém tentar pagar um livro reservado, aparece que ele não está mais disponível e ele fica fora do pedido.
- Pagamento aprovado: o livro vira **Vendido** e some da vitrine.
- Prazo vencido, cobrança vencida ou cancelada: o pedido é cancelado e os livros voltam para a vitrine.
- **Limites (pacote 1):** no máximo 12 livros por pedido (acima disso, o pedido segue pelo WhatsApp) e 3 pedidos em aberto por WhatsApp. Na Vercel também há limites por origem do acesso; o banco guarda só um resumo dela, apagado depois que o pedido fecha.
- **Chave `PAGAMENTO_ONLINE` (pacote 1):** o pagamento pelo site só aparece com `NEXT_PUBLIC_PAGAMENTO_ONLINE=ligado` na Vercel. Desligado, a sacola leva o pedido para o WhatsApp.
- **Ordem para ativar (pacote 1):** publicar o código primeiro e depois rodar `supabase/migrations/20261221120000_pedidos_prazo_e_limites.sql` no SQL Editor. A migration de 20/12 não deve ser rodada de novo depois dela. **Decisão pendente do Thiago:** manter ou tirar o boleto (a compensação pode passar dos 3 dias de reserva), antes de ligar a chave.

**Celular (375 px):** a etapa de dados ocupa a gaveta inteira, com campos grandes e o teclado numérico no WhatsApp e no CEP. O botão de pagar fica fixo no rodapé, com 48 px.

## 2a. Frete automático (Melhor Envio)

- **Por que o Melhor Envio:** o frete do próprio Mercado Pago (Mercado Envios) depende de liberação da conta e há sinais de que está desativado para lojas próprias. O Melhor Envio aceita cadastro com **CPF**, cota Correios (PAC e SEDEX) e transportadoras como Jadlog **sem contrato**, costuma sair mais barato que o balcão dos Correios e tem ambiente de testes.
- **Como o preço é calculado:** o servidor do site chama a cotação do Melhor Envio (`POST /api/v2/me/shipment/calculate`) com:
  - o CEP de origem da loja;
  - o CEP da pessoa;
  - o pacote: livros não têm peso cadastrado, então começamos com um **pacote padrão por livro** (por exemplo 400 g e 23 × 16 × 3 cm), somando a altura e o peso de cada livro da sacola. Se o Thiago quiser mais precisão, depois dá para incluir peso e tamanho no cadastro do livro;
  - o valor dos livros, para o seguro.
- O site mostra só as opções baratas e confiáveis: PAC, SEDEX e, se vier, Jadlog. A mais barata vem marcada.
- **No pagamento:** o servidor **calcula de novo** o frete escolhido antes de criar o pagamento, para ninguém alterar o preço pelo navegador. O valor vai para o Mercado Pago como custo de envio do pedido (`shipments.cost`). A pessoa vê "Frete: R$ 18,40" no checkout e paga tudo de uma vez.
- **Se a cotação falhar** (CEP inexistente ou Melhor Envio fora do ar): aparece "Não conseguimos calcular o frete para esse CEP agora. Confira o CEP ou escolha retirar com a gente." O pagamento só libera com um frete válido ou com retirada.
- **Etiqueta:** nesta primeira versão, a equipe compra a etiqueta no painel do Melhor Envio com o valor que o cliente já pagou. O dashboard mostra o serviço escolhido (por exemplo "PAC") e o endereço completo para copiar. Comprar a etiqueta pelo dashboard fica para depois.

## 3. Como vai funcionar no dashboard

- A tela **Pedidos** deixa de usar dados fictícios e passa a ler os pedidos reais. As situações são as que já existem: Aguardando pagamento, Pago, Enviado, Entregue e Cancelado.
- **Pedido pago** faz o contador do menu subir, toca o mesmo som do Atendimento e mostra uma notificação "Pedido pago: R$ X".
- Cada pedido mostra:
  - os livros, o cliente e a entrega;
  - como pagou (Pix, cartão ou boleto) e o código do Mercado Pago;
  - as ações "Marcar como enviado", com o código de rastreio opcional, e "Marcar como entregue";
  - o botão "Chamar no WhatsApp".
- **Cancelar ou devolver dinheiro** fica no painel do Mercado Pago nesta primeira versão. O dashboard só mostra um link para lá.

## 4. Como funciona por dentro (técnico)

- **Tabelas novas no Supabase:**
  - `pedidos`: código curto (ex.: `SB-1042`), cliente, contato, entrega, frete, total, situação e dados do Mercado Pago;
  - `pedido_itens`: livro, título e preço no momento da compra.
- **RLS:** visitantes não leem nem alteram pedidos diretamente. Quem cria o pedido é o servidor do site, e só a equipe lê.
- **Rotas no servidor (Next):**
  - `POST /api/pagamento/criar`:
    - confere no banco o preço e a situação de cada livro, porque o preço que vem do navegador não vale;
    - reserva os livros e cria o pedido numa única operação do banco, para que duas pessoas não fiquem com o mesmo livro;
    - cria a "preferência" no Mercado Pago e devolve o link de pagamento.
  - `POST /api/pagamento/aviso`:
    - é o webhook do Mercado Pago;
    - confere a assinatura `x-signature` com a chave secreta;
    - busca o pagamento na API do Mercado Pago, sem confiar no corpo do aviso;
    - atualiza o pedido e marca os livros como Vendido ou devolve a reserva;
    - recebe o mesmo aviso duas vezes sem dar problema.
  - Reservas vencidas são liberadas por uma função agendada no Supabase (`pg_cron`, a cada 5 minutos, se estiver ligado), ao criar um pedido e quando a loja encontra uma reserva vencida.
- **Segredos:** `MERCADO_PAGO_ACCESS_TOKEN`, `MERCADO_PAGO_WEBHOOK_SECRET` e `MELHOR_ENVIO_TOKEN` ficam só nas variáveis de ambiente da Vercel, **nunca** com `NEXT_PUBLIC_`. O servidor grava no banco com uma função `security definer` específica, sem a service role.
- **Testes:**
  - primeiro com as **credenciais de teste** do Mercado Pago (cartões e Pix de mentira), cobrindo pagamento aprovado, recusado, em análise, duas pessoas comprando o mesmo livro, aviso repetido e aviso falso;
  - depois, o bombardeio de testes da Regra 3 no site e no dashboard;
  - só então as credenciais de produção.

## 5. Textos

- Botão: "Pagar agora" · "Ir para o pagamento (R$ 42,90)"
- Aviso de segurança: "Você paga no ambiente seguro do Mercado Pago, com Pix, cartão ou boleto."
- Reserva: "Separamos estes livros para você por 30 minutos."
- Livro reservado por outra pessoa: "Ah, que pena: *Dom Casmurro* acabou de ser reservado por outra pessoa. Tiramos ele da sua sacola."
- Aprovado: "Pagamento aprovado! Já estamos separando seus livros."
- Erro geral: "Não conseguimos abrir o pagamento agora. Seus livros continuam na sacola; tente de novo em instantes ou peça pelo WhatsApp."

## 6. Decisões do Thiago (20/12/2026)

a. **Conta:** Mercado Pago de **pessoa física (CPF)**. O Checkout Pro funciona normalmente com conta CPF.
b. **Cartão:** receber **na hora**, com taxa em torno de 4,98%. Isso é escolhido no painel do Mercado Pago, sem mudar código.
c. **Frete:** **cálculo automático**, já somado no checkout do Mercado Pago, e também a opção de **retirada no local** (seção 2a).
d. **Parcelamento:** **até 3x** (`payment_methods.installments = 3`). Pelo padrão do Mercado Pago, os juros do parcelamento ficam com o comprador; parcelar sem juros seria uma configuração à parte.
e. **WhatsApp:** **sai da sacola**. Continua só na opção "Retirar com a gente".

### Informações do Thiago (20/12/2026)

1. **Origem do frete e retirada:** CEP 79621-040, Rua Joaquim Martins, 1552, Santos Dumont, em horário comercial. Fica em `src/data/loja.ts`.
2. **Pacote:** a estimativa por livro, arredondada para cima, vezes a quantidade de livros. Cada livro conta como **500 g e 24 × 17 × 4 cm**; a embalagem soma 200 g e 2 cm de altura. Exemplos: 1 livro dá 24 × 17 × 6 cm e 0,7 kg; 3 livros dão 24 × 17 × 14 cm e 1,7 kg. Cabem até 24 livros por pacote, pelo limite de 100 cm dos Correios. Fica em `src/lib/frete/pacote.ts`.
3. **Contas (o Thiago vai criar):** criar a conta no **Melhor Envio** (com CPF) e, no Mercado Pago, uma aplicação "Checkout Pro" no painel de desenvolvedor. Quando a proposta for aprovada, eu explico onde fica cada chave de **teste**. Você cola as chaves direto na Vercel, ou me diz onde estão, sem mandar senha para ninguém.

## 7. Fora desta proposta (para depois)

- Pagamento dentro do próprio site (Checkout Transparente / Bricks).
- Comprar a etiqueta do Melhor Envio pelo dashboard e mandar o código de rastreio automaticamente.
- Peso e tamanho reais no cadastro de cada livro.
- Cupom de desconto.
- Devolução de dinheiro pelo dashboard.
- Nota fiscal.

## 8. Arquivos que seriam criados ou alterados

- **Novos:**
  - `supabase/migrations/<data>_pedidos_pagamento.sql`;
  - `src/app/api/pagamento/criar/route.ts` e `src/app/api/pagamento/aviso/route.ts`;
  - `src/lib/pagamento/` (cliente do Mercado Pago e validação da assinatura);
  - `src/lib/frete/` (cotação do Melhor Envio e pacote padrão) e `src/app/api/frete/route.ts`;
  - `src/app/pedido/[codigo]/page.tsx`.
- **Alterados:**
  - `src/components/SacolaGaveta.tsx` e `src/lib/sacola.ts` (etapa "Pagar agora");
  - `src/components/dashboard/PedidosTela.tsx` e `src/data/dashboard.ts` (pedidos reais);
  - `src/components/dashboard/Painel.tsx` (contador de pagos);
  - `src/lib/supabase/proxy.ts`, só se `/pedido/*` precisar de alguma regra.
- **Na Vercel:** variáveis `MERCADO_PAGO_ACCESS_TOKEN`, `MERCADO_PAGO_WEBHOOK_SECRET`, `MELHOR_ENVIO_TOKEN` e `FRETE_CEP_ORIGEM` (as de teste primeiro).

## 9. Fases de execução

1. **Frete** `[x]` (20/12, Claude Code):
   - `src/lib/frete/pacote.ts`, `src/lib/frete/melhorEnvio.ts` e `POST /api/frete`;
   - a rota confere no banco quantos livros existem e quanto valem, guarda a cotação por 10 min e tem limite por IP;
   - testado com um Melhor Envio falso: 9 de 9 cenários passaram.
   - Sem `MELHOR_ENVIO_TOKEN`, a rota responde `frete-indisponivel`.
2. **Pedidos e reserva** `[~]` (migration ampliada na Fase 3 com o link de pagamento, `reserva_valendo` e `pedidos_cancelar_sem_pagamento`; 39 de 39 testes) (20/12, Claude Code):
   - migration `supabase/migrations/20261220120000_pedidos_pagamento.sql`:
     - tabelas `pedidos` e `pedido_itens`;
     - funções `pedidos_criar` (reserva tudo ou nada, por 30 min), `pedidos_liberar_vencidos`, `pedidos_vincular_mp`, `pedidos_registrar_pagamento` e `pedidos_consultar` (pelo token do link);
     - senha do servidor em `privado.segredos`;
     - `pg_cron` a cada 5 min, se estiver ligado;
   - testada num Postgres embutido (PGlite): 30 de 30 cenários passaram;
   - `src/lib/pedidos/servidor.ts` chama as funções;
   - **falta:** o Thiago aplicar a migration e cadastrar `PEDIDOS_SEGREDO` na Vercel.
3. **Sacola e Mercado Pago** `[~]` (20/12, Claude Code): código pronto e publicado, testado num ambiente falso (126 de 126 verificações).
   - Mudanças em relação ao plano, por causa da API de Orders: o **e-mail é obrigatório** (a API exige `payer.email`); o frete vai como **item "Frete (Correios PAC)"** (a API não tem `shipments.cost`); o endereço do aviso é cadastrado no **painel do Mercado Pago**, não no pedido.
   - Segurança: o aviso nunca é tomado como verdade; o site consulta a order na API com o próprio token. A página do pedido faz a mesma consulta, então funciona mesmo sem o aviso configurado.
   - **Falta (Thiago):** aplicar a migration, cadastrar `PEDIDOS_SEGREDO`, conferir se o `MERCADO_PAGO_ACCESS_TOKEN` é o de **teste**, cadastrar o aviso e testar uma compra com cartão de teste.
4. **Dashboard e bombardeio** `[ ]`: Pedidos reais, aviso de pedido pago e os testes da Regra 3.

**Pré-requisito descoberto em 20/12:** os 127 livros do banco estão com **preço R$ 0,00**; o site mostra "A combinar". O pagamento online só aceita livros com preço. Livros "A combinar" ficam fora do "Pagar agora", e a sacola avisa e oferece o WhatsApp. Antes de abrir o pagamento ao público, os preços precisam estar cadastrados; o item 3 aprovado, de edição de preço em lote, ajuda nisso.
