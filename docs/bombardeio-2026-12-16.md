# Bombardeio de testes: acervo, categorias e SAC (16/12/2026)

Sete agentes testaram no navegador, cada um no papel de uma pessoa, em 1440, 768 e 375 px:
1. **Dona Lúcia:** primeira visita, idosa, no celular.
2. **Rafael:** busca direta no computador.
3. **Camila:** presente para criança, no celular.
4. **Marcos:** só teclado e leitor de tela.
5. **Jorge:** cliente irritado no chat.
6. **Ana:** atendente no dashboard.
7. **Bia:** com pressa, tentando quebrar o site.

Nenhum erro de JavaScript no console. Nada de XSS: HTML digitado aparece como texto.

Legenda: **[A]** ficha e modais · **[B]** acervo, busca e categorias · **[C]** chat do site e robô ·
**[D]** caixa de atendimento do dashboard. Entre parênteses, quantos testadores viram o problema.

## Bugs (corrigir)

### Graves
1. **[B]** Filtros marcados em sequência rápida aplicam o estado errado: um filtro some ou outro
   volta. O próximo filtro é calculado a partir de um `useSearchParams` ainda velho. (2)
2. **[A]** O voltar do celular com a ficha aberta sai da página. O livro aberto deve ir para a URL
   (`?livro=slug`), assim o voltar fecha a ficha e o link pode ser compartilhado. (4)
3. **[A]** A ficha não prende o foco: o Tab sai para a página de trás, que está coberta. Falta trap de
   foco e `inert` no fundo. (1)
4. **[C]** No celular, o painel do chat rola sozinho e esconde o topo e o X de fechar. Spans `.sac-sr`
   absolutos vazam para fora do painel, e o formulário de recado dispara a rolagem. (2)
5. **[C]** O chat sugeriu "Cem Anos de Solidão" para "criança de 8 anos": "anos" casa com o título e
   os resultados não são filtrados pela idade reconhecida. (2)
6. **[B]** "Você também pode gostar" sugere livro adulto para livro infantil e o contrário. A faixa
   de idade deve vir antes do gênero e nunca ser misturada. (3)
7. **[A/B]** Trava de rolagem presa: com a folha de filtros aberta, passar de 375 para 1440 deixa a
   folha invisível e o `body` travado; abrir e fechar a ficha muito rápido também. Use uma trava com
   contador global. (1)
8. **[A]** Em 768 px, a capa da ficha cobre o título e as informações. (1)
9. **[A]** A prévia não cabe em 375 px: "Anterior" fica fora da tela e a ficha rola para o lado. (1)

### Médios
10. **[B]** A busca não tolera erro de digitação ("harry poter", "dom casmuro", "jk rowling") nem
    pontuação (aspas, vírgula). A tela vazia oferece "me avise" de um livro que está à venda.
    Faltam aproximação e "Você quis dizer…?". (2)
11. **[B]** Buscar o nome de uma categoria ("culinaria") mostra 0 livros, embora a sugestão mostre a
    categoria. Incluir os livros da categoria no resultado. (1)
12. **[A/B]** O foco vai para o `<body>` ao remover um chip, ao clicar em "Limpar tudo", "Carregar
    mais" (com mouse também), "Adicionar à sacola", "Folhear" ou "Ver detalhes", ao fechar o menu
    do celular com Esc e ao fechar uma ficha aberta pela busca. (3)
13. **[B]** A folha de filtros do celular deixa o foco escapar com Shift+Tab (`FolhaFiltros.tsx:50`). (1)
14. **[B]** "Ver todos os 14 gêneros" deixa o foco fora da tela e os gêneros novos antes do botão. (1)
15. **[B/C]** O WhatsApp aceita telefone fixo e DDD 00. Use `src/lib/whatsapp.ts`
    (`validarWhatsapp`), igual no acervo e no SAC. (2)
16. **[C]** Na fila de espera o robô para de ler: reclamação não sobe a prioridade, números de
    pedido não entram e o cliente não recebe confirmação (18 mensagens sem resposta). (2)
17. **[C]** A nota de 1 a 5 se perde quando o cliente volta a escrever. Se ele escreve antes de
    avaliar, a pergunta some. Reabrir apaga a prioridade de reclamação. (1)
18. **[C]** Na troca, o robô passa para a equipe qualquer texto seguinte. "Troca de frete" não pede
    desambiguação. (1)
19. **[C]** O Esc não fecha o chat depois de enviar o recado: o foco vai para o body. (1)
20. **[C]** O nome acessível do botão do chat não inclui "N mensagens novas", e mensagem nova com o
    chat fechado não é anunciada. (1)
21. **[C]** "Livros que viu" mostra os livros de qualquer pessoa no navegador: deve ser por conversa. (1)
22. **[D]** O rascunho da atendente some ao trocar de conversa ou quando outra aba muda a conversa,
    sem aviso. (1)
23. **[D]** "/xyz" (atalho inexistente) é enviado ao cliente. `/rastreio` sai com o pedido vazio
    quando o número foi dito durante o atendimento humano. (1)
24. **[D]** Uma conversa "Com Ana" que recebe mensagem nova não ganha nenhum destaque. Os contadores
    da aba e do menu não batem. (1)
25. **[D]** A conversa aberta não está na URL: o voltar do celular sai do Atendimento e, ao voltar de
    outra tela, abre a primeira da fila. (1)

### Leves
26. **[B]** "Filtrar e ordenar (1 ativos)" deveria ser "(1 ativo)". (1)
27. **[A]** "Passe o mouse…" aparece no celular e na região `aria-live`. Trocar por um texto neutro em
    telas de toque. (4)
28. **[C]** O limite do campo é 1000 caracteres, mas o envio corta em cerca de 2000 sem aviso. (1)
29. **[C]** O texto "Ana devolveu a conversa ao assistente automático" aparece para o cliente. "Chamei
    alguém da equipe" se repete logo depois de "vou chamar alguém". (1)
30. **[C]** Faltam gatilhos para "operador", "suporte", "gerente" e "alguém de verdade". Emoji
    sozinho conta como "não entendi". (1)
31. **[C]** Quando o horário vira "fora" com a conversa esperando, a promessa de "até 10 minutos"
    continua na tela. (1)
32. **[D]** A aba "Nota interna" continua selecionada depois de enviar a nota. (1)
33. **[A]** Endereço inexistente mostra o 404 padrão em inglês, sem a marca: falta `not-found.tsx`. (1)
34. **[A/B]** A sacola do cabeçalho lê o número duas vezes no leitor de tela. (1)
35. **[B]** Opções com (0) ficam clicáveis e "Ver 0 livros" fica ativo. Os chips têm 36 px de altura
    (menos de 44). (2)

## Sugestões (precisam da aprovação do Thiago)
- **Sacola de verdade** (6 de 7 testadores): hoje dá para pôr o livro, mas não dá para ver, remover
  nem fechar a compra. Precisa de proposta: folha com itens, total, frete por CEP e caminho até o
  pagamento.
- Explicar na abertura que são **livros usados** ("conferidos um a um, com preço justo").
- Na folha de filtros do celular, **Idade e Preço primeiro**; faixa "até R$ 30" ou preço mínimo e
  máximo; afastar "Limpar" do X.
- Na ficha, mostrar a **faixa de idade**, uma legenda de Ótimo/Bom/Regular e uma sinopse.
- O título do acervo acompanha o filtro ("Clássicos · 8 livros").
- Link **"Pular para o conteúdo"** e "Pular para os resultados".
- O conteúdo aparece mesmo se a animação atrasar (conexão lenta).
- Botão do chat sem cobrir conteúdo (botões, preços) e visível sobre a faixa verde.
- Confirmar ou permitir desfazer "Encerrar" e "Devolver ao robô" no atendimento.
- Perguntar o nome do cliente no chat dentro do horário ("Como posso te chamar?").
- Botão "Nova conversa" no chat.
- Capas de exemplo com o título escrito (até chegarem as fotos reais).
