# SAC: chat da loja e caixa de atendimento

Documento técnico do chat da seção 7 de `proposta-acervo-categorias-sac.md`.

## Estado atual (21/12/2026, pacote 1 da auditoria)

> Código pronto e testado, ainda não publicado: espera o ok do Thiago (veja `docs/STATUS.md`).

O chat da loja é **só atendimento automático**: a chave `EQUIPE_NO_CHAT` (`src/lib/sac/config.ts`) está
desligada, porque as conversas ficam no navegador de quem escreve e nunca chegam à equipe.
- O robô responde o que sabe, sem inventar: nada de situação de pedido, frete calculado, prazo, horário
  de atendimento ou endereço fictício. Pagamento, frete e reserva mudam conforme `PAGAMENTO_ONLINE`.
- Quando o assunto precisa de gente (pedido, troca, cobrança, reclamação, venda de livros, "quero falar
  com alguém", duas mensagens não entendidas, dois "não" ao "Isso resolveu?"), aparece o botão "Chamar no
  WhatsApp" com a mensagem já escrita, levando o texto da pessoa e o código do pedido. Sem
  `NEXT_PUBLIC_WHATSAPP_LOJA`, o botão leva ao Instagram (`CONTATO`).
- Busca no acervo (`buscarLivros` em `consultas.ts`, com `src/lib/busca.ts`): saga, autor, gênero, idade,
  erros de digitação; mostra "Reservado" e "A combinar". Com o acervo fora do ar, avisa e não mostra
  livros de exemplo.
- **"Avise quando chegar" grava de verdade** na tabela `procuram_se` (`adicionarProcuraSe`) e só confirma
  depois de gravar. Sem conexão, o pedido fica na fila do navegador e é reenviado na próxima visita. O mesmo
  livro e WhatsApp não são enviados duas vezes na mesma página; se demorar mais de 12 s, o robô avisa que a
  conexão está lenta e confirma quando terminar. O nome gravado sai sem artigo/preposição em minúscula no
  começo ("do Monteiro Lobato" vira "livros de Monteiro Lobato").
- **Código do pedido acompanha a conversa** (`pedidosCitados` em `robo.ts`): depois que a pessoa cita um
  pedido, toda mensagem pronta para o WhatsApp leva o código e um resumo curto do que ela já disse.
- Respostas próprias para "A combinar" (assunto `preco`), "a capa é essa mesmo?" (`PERGUNTA_FOTO`), "o livro
  é usado?" (`PERGUNTA_USADO`), defeito ("veio rasgado", "molhado", "faltando página", "veio outro livro") e
  cliente bravo (insultos, "kd", "esperando", "faz N dias"): estes dois últimos vão direto ao WhatsApp, sem
  botões de assunto.
- A conversa do visitante usa as chaves `sebolinhas:sac:*:v2`; as antigas são apagadas na primeira carga.
- A tela `/dashboard/atendimento` mostra só **conversas de exemplo** (canal à parte,
  `sebolinhas:sac:exemplos:v1`, criado só por ela), com a faixa "Dados de exemplo". O menu não mostra
  contador nem toca aviso.

**Antes de ligar `EQUIPE_NO_CHAT`:** (1) trocar a implementação de `canal.ts` por um servidor que a equipe
leia (veja "Trocar o canal por um backend real"); (2) pôr o horário real em `HORARIO`/`HORARIO_TEXTO`;
(3) rever os textos de privacidade em `intencoes.ts`. Ligada, voltam a fila "Aguardando vocês", o recado
fora do horário, a nota, o contador e os avisos do painel. O resto deste documento descreve esse modo.

## Como testar o modo com a equipe (só com `EQUIPE_NO_CHAT = true`, num ambiente de teste)

1. Abra o site (`/`) numa aba e `/dashboard/atendimento` em outra, no mesmo navegador.
2. No site, clique no botão verde do canto e converse. Quando o robô passa a conversa para a equipe,
   ela aparece em "Aguardando vocês", o contador vermelho do menu sobe e toca um som discreto
   (a notificação do navegador aparece se você clicar em "Ligar avisos do navegador").
3. No dashboard: Assumir, responder (com `/` para respostas prontas), nota interna, Devolver ao robô
   e Encerrar (o site pede a nota de 1 a 5).
4. **Fora do horário sem mexer no relógio:** abra qualquer página com `?sac-horario=fora`
   (ou `=dentro`; `=auto` volta ao relógio). A escolha fica salva no navegador.
5. "Recomeçar exemplos (protótipo)", no dashboard, volta às conversas de exemplo.

## Arquitetura

```
site (qualquer página menos /dashboard)        dashboard (/dashboard/**)
  AtendimentoSite  ──┐                      ┌──  ContadorAtendimento (menu: contador + avisos)
   └ robô (roda aqui)│                      │    CaixaAtendimento (/dashboard/atendimento)
                     ▼                      ▼
                 acoes.ts  ──►  canalAtendimento (interface)  ◄── useConversas()
                                     │
                     protótipo: localStorage + BroadcastChannel
```

| Arquivo | O que tem |
|---|---|
| `src/lib/sac/tipos.ts` | Formato de `Conversa` e `Mensagem` (o contrato com um backend futuro). |
| `src/lib/sac/config.ts` | **`EQUIPE_NO_CHAT`**, `CONTATO` (WhatsApp ou Instagram), horário de atendimento (só vale com a equipe no chat), fuso, nome da atendente, parâmetro de teste. |
| `src/lib/sac/intencoes.ts` | **Assuntos, gatilhos e todas as respostas do robô** (tabela 7.3 e mensagens 7.2/7.4/7.6). |
| `src/lib/sac/robo.ts` | Lógica do robô: detectar assunto, desambiguar, "Isso resolveu?" e as regras de passagem 7.4. |
| `src/lib/sac/texto.ts` | Normalização (acentos, maiúsculas, letras esticadas), tolerância a erros, máscara de cartão/CPF. |
| `src/lib/sac/consultas.ts` | Leitura do texto (código de pedido, CEP, idade, nome do livro) e busca no acervo (`buscarLivros`). Não consulta pedidos nem calcula frete. |
| `src/lib/sac/canal.ts` | Interface `CanalAtendimento` e a implementação local do protótipo. |
| `src/lib/sac/acoes.ts` | Ações: enviar, responder com o robô, recado, nota, assumir, devolver, encerrar. |
| `src/lib/sac/exemplos.ts` | Conversas de exemplo do painel, criadas só pela tela Atendimento num canal à parte. Os pedidos citados nelas ficam em `src/components/dashboard/atendimento/pedidosDeExemplo.ts`. |
| `src/components/sac/*` | Widget do site (botão, painel, mensagens, formulário de recado, nota) e `sac.css` (prefixo `.sac-`). |
| `src/components/dashboard/atendimento/*` | Caixa, contador do menu, respostas prontas e `atendimento.css` (prefixo `.atd-`, dentro de `.painel`). |
| `src/app/dashboard/atendimento/page.tsx` | A rota da caixa. |

O widget é montado em `src/app/layout.tsx` e se esconde sozinho em `/dashboard`, quando há um
diálogo `aria-modal` aberto que não é dele (ficha do livro, filtros) ou quando outro componente
travou a rolagem pela trava com contador (`rolagemTravada()`/`ouvirTrava()` de
`src/lib/travaRolagem.ts`). No celular, o chat em tela cheia usa `travarRolagem()` e não se esconde
da própria trava. Não precisa mexer no `LivroAberto.tsx`: o título da ficha (`#titulo-livro`) é lido
do DOM para preencher "livros que viu", que é **da conversa** (livros abertos antes de existir uma
conversa ficam só nesta visita, em `sessionStorage`, e entram na conversa criada).

### Comportamentos combinados (bombardeio de 16/12/2026)

- **Fila e atendimento humano:** o robô não responde, mas lê cada mensagem (`lerNaFila` em
  `robo.ts`): reclamação sobe a prioridade e põe "Reclamação" no motivo; números de pedido entram em
  `pedidos` (existentes) ou `pedidosCitados` (não encontrados) e o e-mail em `email`. Só na fila, o
  cliente recebe "Recebi, já está com a equipe." no máximo a cada 3 minutos (`CONFIRMAR_A_CADA_MS`).
- **Notas:** cada nota vai para `avaliacoes` (histórico) e `avaliacao` guarda a mais recente; nada
  disso se apaga ao reabrir. A pergunta da nota continua respondível se a pessoa escrever antes.
- **Reabrir:** uma conversa encerrada com prioridade alta (reclamação) volta direto para a fila.
- **Troca:** só passa para a equipe com número do pedido ou uma descrição; outro assunto desvia.
- **Horário que acaba com a pessoa na fila:** some a promessa "até 10 minutos" e aparece o recado.
- **Limite:** `LIMITE_MENSAGEM` (config.ts) vale para o campo e para o envio; o campo mostra quanto
  falta a partir de 150 caracteres do fim.
- **Links de livro** do robô abrem a ficha (`/acervo?livro=<id>`); o da prateleira usa `linkAcervo()`.

**Barras fixas no pé da tela** (ex.: uma barra da sacola no celular): marque o elemento com o
atributo `data-sac-desviar` e o botão do chat sobe a altura dela.

## Onde editar

- **Horário:** `HORARIO` e `HORARIO_TEXTO` em `src/lib/sac/config.ts`.
- **Respostas do robô:** objeto `R` em `src/lib/sac/intencoes.ts`.
- **Gatilhos de um assunto:** `INTENCOES` no mesmo arquivo. Sem acento e em minúsculas; `*` no fim é
  radical (`rastre*`); expressões com espaço valem como frase e pesam mais. Erros de 1 letra já são
  aceitos a partir de 5 letras (2 a partir de 9); palavras parecidas demais que não devem disparar
  ficam em `PARECIDAS_DEMAIS` (`texto.ts`).
- **Listas de regra humana:** `PROBLEMA_PAGAMENTO`, `NAO_RECEBI`, `PEDE_CONTATO`.
- **Mensagens prontas para o WhatsApp:** `PRONTA` em `intencoes.ts`; o botão sai de `comContato` e
  `levar` em `robo.ts`.
- **Quando passa para a equipe** (só com `EQUIPE_NO_CHAT`): chamadas a `passar(...)` em `robo.ts`, cada uma
  com o motivo que aparece no dashboard.
- **Respostas prontas do dashboard:** `src/components/dashboard/atendimento/respostasProntas.ts`
  (marcadores `{nome}`, `{pedido}`, `{rastreio}`, `{atendente}`). Campos entre colchetes, como `[prazo]`,
  ficam em `CAMPOS_A_COMPLETAR`: o envio só sai depois que a atendente os completa. As respostas não
  prometem prazos que a loja não definiu.

## Trocar o canal por um backend real

Tudo passa pela interface `CanalAtendimento` (`src/lib/sac/canal.ts`):

```ts
listar(): Conversa[]                       // dashboard
obter(id): Conversa | undefined
criar(conversa): void
atualizar(id, mudar: (c) => Conversa): Conversa | undefined
assinar(ouvinte): () => void               // "mudou" e "digitando"
avisarDigitando(id, quem): void            // sinal passageiro, não grava
```

Para produção (ex.: Supabase, a opção da proposta):

1. Crie as tabelas `conversas` e `mensagens` com os campos de `tipos.ts`.
2. Escreva `criarCanalSupabase()` que mantém um cache local, assina o Realtime das duas tabelas
   (`assinar`) e usa um canal de *presence/broadcast* para o "digitando".
3. `atualizar` deve virar uma operação no servidor (inserir mensagem, mudar estado) em vez de
   regravar a conversa inteira, para não perder mensagens quando duas pessoas escrevem juntas.
4. Troque a linha `export const canalAtendimento = criarCanalLocal()`. Widget e dashboard não mudam.
5. O robô pode continuar no navegador (simples) ou ir para o servidor (mais seguro, uma fonte só).
   As consultas de `consultas.ts` passam a chamar a API de pedidos, acervo e frete.
6. O site só deve poder ler e escrever a própria conversa (token anônimo por visitante); a equipe
   precisa de login. Avisos fora da aba aberta pedem Web Push.

## Limitações do protótipo

- Site e dashboard só se falam no **mesmo navegador**; não há servidor, login nem multiusuário.
  "Ana" é fixa (`ATENDENTE`).
- Todas as conversas ficam no `localStorage` do navegador, inclusive no site (qualquer visitante
  daquele navegador poderia lê-las). Não use com dados reais.
- O chat não consulta pedidos nem calcula frete: esses assuntos vão para o WhatsApp.
- Fotos (troca, venda de livros) não são enviadas pelo chat: o robô leva ao WhatsApp.
- O "me avise quando chegar" grava em `procuram_se`; o aviso em si é mandado pela equipe, à mão, pela
  tela Procuram-se.
- O link de cada livro encontrado abre a ficha no acervo (`/acervo?livro=<id>`); o link da prateleira
  leva ao `/acervo` filtrado (busca, gênero ou idade).
- Avisos (som e notificação) só tocam com alguma tela do dashboard aberta.
- Os números de acompanhamento da seção 7.8 ainda não têm tela.
