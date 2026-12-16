# SAC: protótipo do chat e da caixa de atendimento

Documento técnico do protótipo da seção 7 de `proposta-acervo-categorias-sac.md`.
Estado: **protótipo** (decidido em 15/12/2026). Funciona de verdade, mas a conversa só passa do
site para o dashboard **no mesmo navegador**, em duas abas.

## Como testar

1. Abra o site (`/`) numa aba e `/dashboard/atendimento` em outra, no mesmo navegador.
2. No site, clique no botão verde do canto e converse. Quando o robô passa a conversa para a equipe,
   ela aparece em "Aguardando vocês", o contador vermelho do menu sobe e toca um som discreto
   (a notificação do navegador aparece se você clicar em "Ligar avisos do navegador").
3. No dashboard: Assumir, responder (com `/` para respostas prontas), nota interna, Devolver ao robô
   e Encerrar (o site pede a nota de 1 a 5).
4. **Fora do horário sem mexer no relógio:** abra qualquer página com `?sac-horario=fora`
   (ou `=dentro`; `=auto` volta ao relógio). A escolha fica salva no navegador.
5. "Recomeçar exemplos (protótipo)", no dashboard, apaga tudo e volta às 5 conversas de exemplo.

Números de pedido úteis (de `src/data/dashboard.ts`): 1053 (enviado), 1054 (pago há 2 dias e não
postado = atrasado), 1050 (entregue), 9999 (não existe). CEP sem entrega de exemplo: 53990-000.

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
| `src/lib/sac/config.ts` | **Horário de atendimento** (um lugar só), fuso, nome da atendente, parâmetro de teste. |
| `src/lib/sac/intencoes.ts` | **Assuntos, gatilhos e todas as respostas do robô** (tabela 7.3 e mensagens 7.2/7.4/7.6). |
| `src/lib/sac/robo.ts` | Lógica do robô: detectar assunto, desambiguar, "Isso resolveu?" e as regras de passagem 7.4. |
| `src/lib/sac/texto.ts` | Normalização (acentos, maiúsculas, letras esticadas), tolerância a erros, máscara de cartão/CPF. |
| `src/lib/sac/consultas.ts` | Consulta de pedido, estimativa de frete (fictícia) e busca no acervo (só leitura). |
| `src/lib/sac/canal.ts` | Interface `CanalAtendimento` e a implementação local do protótipo. |
| `src/lib/sac/acoes.ts` | Ações: enviar, responder com o robô, recado, nota, assumir, devolver, encerrar. |
| `src/lib/sac/exemplos.ts` | Conversas de exemplo (criadas na primeira abertura do canal). |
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
- **Listas de regra humana:** `PROBLEMA_PAGAMENTO`, `NAO_RECEBI`, `LIVRO_RARO`, `EXCECAO_RESERVA`.
- **Quando passa para a equipe:** chamadas a `passar(...)` em `robo.ts`, cada uma com o motivo que
  aparece no dashboard.
- **Respostas prontas do dashboard:** `src/components/dashboard/atendimento/respostasProntas.ts`
  (marcadores `{nome}`, `{pedido}`, `{rastreio}`, `{atendente}`).
- **Frete fictício e CEPs sem entrega:** `estimarFrete` e `SEM_ENTREGA` em `consultas.ts`.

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
- A regra de 12 meses de guarda (7.6) e o "apagar a pedido" não estão automatizados.
- Frete e endereço de retirada são **fictícios**; prazo de postagem usado para "atrasado": pago há
  2 dias ou mais sem envio; PAC enviado há mais de 10 dias, SEDEX há mais de 5.
- Fotos (troca, venda de livros) não são enviadas pelo chat: o robô pede que sigam com a equipe.
- O "me avise quando chegar" só guarda o WhatsApp na conversa; não dispara aviso nenhum.
- O link de cada livro encontrado abre a ficha no acervo (`/acervo?livro=<id>`); o link da prateleira
  leva ao `/acervo` filtrado por gênero ou idade. Ainda não há busca por texto na URL do acervo.
- Avisos (som e notificação) só tocam com alguma tela do dashboard aberta.
- Os números de acompanhamento da seção 7.8 ainda não têm tela.
