/*
  Sinopses da página do livro, pelo código do exemplar: um gancho de uma frase e um parágrafo curto.
  Texto próprio (nunca copiado da editora), sem spoiler do livro. Em continuação de saga, só o ponto de partida.
*/
export type Sinopse = { gancho: string; texto: string };

const SINOPSES: Record<string, Sinopse> = {
  L001: {
    gancho: "Pat acredita em finais felizes. A vida dele ainda não foi avisada.",
    texto:
      "Depois de um tempo numa clínica psiquiátrica, ele volta para a casa dos pais com um plano: ficar em forma, ser gentil e reconquistar a ex-mulher. Aí aparece Tiffany, tão machucada quanto ele e muito menos educada, com uma proposta que envolve um concurso de dança. Um romance torto, engraçado e cheio de esperança sobre recomeçar sem estar pronto.",
  },
  L004: {
    gancho: "No dia em que a filha nasce, o marido de Claire vai embora.",
    texto:
      "Com um bebê no colo, o coração em pedaços e o corpo que ela compara a uma melancia, Claire volta para a casa dos pais, em Dublin. Entre irmãs sem filtro, noites sem dormir e um homem bonito que surge na pior hora, ela vai descobrindo que sabe se virar. É daqueles livros que fazem rir alto no meio do choro.",
  },
  L006: {
    gancho: "Wilson esqueceu o aniversário de casamento. Agora tem um ano para consertar trinta.",
    texto:
      "Ele nunca foi um marido ruim, só ausente demais. Quando percebe que a esposa, Jane, está se afastando, decide conquistá-la de novo, com a ajuda do sogro, Noah, que viveu um dos grandes amores da literatura romântica. Enquanto a filha organiza o próprio casamento, Wilson reaprende a namorar a mulher com quem já é casado. Para quem gostou de Diário de uma Paixão.",
  },
  L007: {
    gancho: "Vinte e cinco anos depois, eles voltam para a mesma cidade. E para a mesma pergunta.",
    texto:
      "Amanda e Dawson se amaram na adolescência, contra a vontade da família dela, e a vida tratou de separá-los. Um funeral os reúne por um fim de semana na cidadezinha onde tudo começou. Ela tem marido e filhos; ele nunca seguiu em frente. O que se faz com um amor que não acabou? Separe os lencinhos.",
  },
  L009: {
    gancho: "Ele ganha a vida provando que milagres não existem. Até chegar a Boone Creek.",
    texto:
      "Jeremy é um jornalista cético de Nova York que viaja para o interior atrás de luzes misteriosas num cemitério. O mistério ele acha que resolve em poucos dias. O problema é Lexie, a bibliotecária da cidade, que não se impressiona com ele e não cabe em nenhuma explicação lógica. Um romance leve sobre acreditar no que não se consegue provar.",
  },
  L011: {
    gancho: "Ronnie jurou que odiaria aquele verão. Foi o verão que mudou tudo.",
    texto:
      "Aos 17 anos, ela não perdoou o pai por ter saído de casa e largou o piano que os dois dividiam. Obrigada a passar as férias com ele na praia, encontra um ninho de tartarugas para proteger, um garoto que ela não esperava e um pai que talvez não conhecesse de verdade. É um romance de primeiro amor em que a história de pai e filha emociona tanto quanto o namoro.",
  },
  L014: {
    gancho: "Todos os dias, ele lê para ela a mesma história de amor. E espera por um milagre.",
    texto:
      "Num lar para idosos, um homem abre um caderno e conta sobre Noah e Allie: o verão em que se apaixonaram, os anos longe um do outro e o reencontro às vésperas do casamento dela com outro homem. Quem ouve não se lembra de nada, mas ele volta no dia seguinte. É o romance que deu origem ao filme, e um dos mais bonitos sobre amar até o fim.",
  },
  L021: {
    gancho: "Ela só fez um pedido: que ele não se apaixonasse.",
    texto:
      "Em 1958, Landon é o garoto popular da escola e Jamie, a filha do pastor, sempre com a Bíblia na mão. Ele a convida para o baile por falta de opção e acaba na peça de Natal ao lado dela. O que começa como constrangimento vira o amor que ele ainda lembra décadas depois. Curto, delicado e capaz de derrubar até quem jura que não chora.",
  },
  L024: {
    gancho: "Miles procura quem matou a esposa. Sarah só queria ajudar o filho dele na escola.",
    texto:
      "Dois anos depois de um atropelamento que ninguém solucionou, o policial ainda vive em função daquela noite. A nova professora do menino chega à cidade para recomeçar. Juntos, eles voltam a respirar, até que uma verdade ameaça desfazer tudo. Romance e mistério no mesmo livro, com uma pergunta difícil sobre perdão.",
  },
  L028: {
    gancho: "Ele é o garoto mais bonito da escola. E o cheiro dela é a pior tentação da vida dele.",
    texto:
      "Bella se muda para a cidade mais chuvosa dos Estados Unidos esperando tédio. Encontra Edward Cullen, que parece odiá-la à primeira vista, a salva de um acidente de um jeito que ninguém explica e guarda um segredo de quase um século. É o começo da saga que fez uma geração inteira escolher um lado. Se você leu aos 15, vai lembrar de tudo; se nunca leu, prepare-se para virar a noite.",
  },
  L029: {
    gancho: "Edward foi embora. E levou junto tudo o que Bella sabia ser.",
    texto:
      "No segundo livro da saga Crepúsculo, a despedida vem cedo e o silêncio dura meses. Quem traz Bella de volta à superfície é Jacob, o amigo de sorriso fácil, motos velhas e um segredo que corre no sangue da família. É o livro do coração partido e de quem fica por perto para ajudar a juntar os pedaços. Foi aqui que muita gente mudou de time.",
  },
  L030: {
    gancho: "Um vampiro, um lobo e uma escolha que não dá mais para adiar.",
    texto:
      "Seattle vive uma onda de mortes sem explicação, alguém quer vingança e Bella está no centro do alvo. Para protegê-la, dois velhos inimigos precisam lutar do mesmo lado: a família de Edward e a matilha de Jacob. No terceiro livro da saga Crepúsculo, o perigo vem de fora, mas a batalha mais difícil é a que Bella trava com o próprio coração.",
  },
  L031: {
    gancho: "Bella fez sua escolha. Agora vai descobrir o preço dela.",
    texto:
      "O último livro da saga Crepúsculo começa com o dia que os fãs esperaram por três volumes e, a partir dali, nada segue o plano. Uma surpresa que ninguém julgava possível divide famílias, põe Jacob diante de uma decisão enorme e ameaça tudo o que Bella acabou de conquistar. É o mais longo, o mais ousado e o que responde a tudo o que ficou no ar.",
  },
  L032: {
    gancho: "Bree é vampira há três meses. E ninguém contou por que foi criada.",
    texto:
      "Em Eclipse, ela aparece por poucas páginas. Aqui, a história é toda dela: uma recém-criada que vive escondida num porão com outros jovens famintos, cercada de regras que não fazem sentido e mentiras que começam a aparecer. Ao lado de Diego, ela tenta entender a verdade antes que seja tarde. Um livro curto, tenso e que muda o jeito de olhar para a saga.",
  },
  L033: {
    gancho: "Ela tem certeza de que já o conhece. Ele faz de tudo para que ela não descubra de onde.",
    texto:
      "Mandada para um reformatório depois de um incêndio que não consegue explicar, Luce vive cercada por sombras que só ela vê. Lá encontra Daniel, distante e quase grosseiro, e uma atração que parece ter séculos. Quanto mais ele foge, mais ela sente que já viveu aquilo. Anjos caídos, clima gótico e um mistério que prende até a última página.",
  },
  L034: {
    gancho: "Daniel levou Luce para longe para protegê-la. De quem, ele prefere não dizer.",
    texto:
      "No segundo livro da série Fallen, ela vai parar numa escola na costa da Califórnia, entre alunos que têm sangue de anjo e aprendem a usar as sombras a seu favor. É ali que ela começa a espiar as próprias vidas passadas. Quanto mais descobre, menos acredita na história de amor que lhe contaram. E se Daniel não for quem ela pensa?",
  },
  L035: {
    gancho: "Para entender esse amor, Luce vai atravessar todas as vidas em que os dois se perderam.",
    texto:
      "Cansada de meias verdades, ela mergulha nas sombras e viaja pelo próprio passado: Moscou em guerra, a Inglaterra de outros séculos, o Egito antigo. Em cada época, outra Luce, o mesmo Daniel e o mesmo fim. Ele corre atrás dela, com medo do que ela possa mudar. O terceiro livro de Fallen é uma aventura pelo tempo em busca da origem de uma maldição.",
  },
  L036: {
    gancho: "Nove dias para salvar tudo o que já existiu. Inclusive o amor deles.",
    texto:
      "Lúcifer decidiu apagar a história e começar de novo. Para impedi-lo, Luce, Daniel e os anjos precisam encontrar três relíquias espalhadas pelo mundo e descobrir o lugar onde a Queda aconteceu. Só que a peça mais importante do quebra-cabeça está na memória de Luce. O quarto livro de Fallen fecha a história dos dois, com a resposta que os leitores esperavam desde o primeiro encontro.",
  },
  L037: {
    gancho: "Depois do acidente, Ever ouve o pensamento de todo mundo. Menos o dele.",
    texto:
      "Única sobrevivente da família, ela passou a enxergar auras e escutar a mente das pessoas, e se esconde atrás do capuz e do fone de ouvido para aguentar o barulho. Até Damen chegar à escola: lindo, cheio de mistérios e completamente silencioso. Que tipo de pessoa não deixa rastro nenhum? O primeiro livro da série Os Imortais é romance, luto e segredo na mesma dose.",
  },
  L038: {
    gancho: "Ela pode voltar no tempo e ter a família de volta. Ou ficar e salvar Damen.",
    texto:
      "Justo quando Ever começa a dominar seus novos poderes, Damen passa a perder os dele. Ele adoece, esquece, muda, e um aluno novo e encantador demais parece se divertir com isso. Em Summerland, uma terra entre os mundos, Ever descobre uma chance de desfazer o pior dia de sua vida. No segundo livro de Os Imortais, toda escolha custa alguém.",
  },
  L039: {
    gancho: "Eles têm a eternidade inteira. Só não podem se tocar.",
    texto:
      "Um feitiço caiu sobre Damen, e agora um único beijo de Ever pode ser o fim dele. Em busca da cura, ela mergulha na magia e conhece Jude, um surfista de olhos verdes que parece familiar demais para um desconhecido. No terceiro livro da série Os Imortais, Ever tem todo o tempo do mundo e nenhuma certeza sobre com quem quer passá-lo.",
  },
  L040: {
    gancho: "Ever tentou controlar o inimigo com magia. O feitiço voltou contra ela.",
    texto:
      "Decidida a conseguir o antídoto que devolveria Damen aos seus braços, ela recorre à magia sombria e acaba presa justamente a quem mais quer destruí-la. Enquanto isso, a melhor amiga se encanta com um poder que não deveria ter. No quarto livro de Os Imortais, o clima escurece de vez e a história encara a atração perigosa por aquilo que nos faz mal.",
  },
  L043: {
    gancho: "Trinta e cinco garotas, um príncipe, uma coroa. America não queria nem ter se inscrito.",
    texto:
      "Num país dividido em castas, vencer a Seleção muda a vida de uma família inteira. A de America bem que precisa, mas ela já ama alguém em segredo: Aspen, de uma casta abaixo da sua. Ela entra na disputa disposta a não gostar de nada, e aí conhece o príncipe Maxon. Um conto de fadas com cara de reality show, vestido de gala e muita alfinetada.",
  },
  L044: {
    gancho: "Restam seis garotas. E America ainda não sabe se quer a coroa ou o príncipe.",
    texto:
      "A competição afunilou, e agora cada gesto conta. Com Maxon, ela quase acredita num final de conto de fadas. Com Aspen, guarda no palácio, ela lembra quem era. Enquanto o coração dela oscila, os ataques rebeldes aumentam e o rei deixa claro que não a quer ali. No segundo livro de A Seleção, o romance esquenta e o palácio mostra os dentes.",
  },
  L045: {
    gancho: "Ela enfim sabe o que quer. Falta convencer um rei, um país e o próprio Maxon.",
    texto:
      "Quando entrou na Seleção, America só queria voltar para casa. Agora, com poucas concorrentes na disputa, ela está pronta para lutar. Mas os rebeldes estão mais perto, segredos antigos podem estragar tudo e a coroa pesa mais do que parecia na televisão. O terceiro livro da série traz a decisão que todo mundo esperava, com tensão até o fim.",
  },
  L046: {
    gancho: "Ele sonhava com ela havia meses. Então ela entrou na sala de aula.",
    texto:
      "Em Gatlin, cidade do sul dos Estados Unidos onde nada acontece, Ethan conta os dias para ir embora. Até chegar Lena, sobrinha do recluso mais temido do lugar, com um poder que ela mal controla. No aniversário de 16 anos, a luz ou as trevas vão reivindicá-la, e a data está chegando. Romance, maldição de família e clima de tempestade, narrados por ele.",
  },
  L047: {
    gancho: "Rose está aprendendo a proteger vampiros. Quem mais precisa dela é a melhor amiga.",
    texto:
      "Na Academia São Vladimir, Lissa é uma princesa vampira e Rose, meio humana, meio vampira, estuda para ser sua guardiã. Depois de dois anos em fuga, as duas são trazidas de volta para as aulas, as fofocas e uma ameaça que não vem só de fora dos muros. E ainda tem Dimitri, o instrutor proibido. Ação, amizade e uma protagonista de língua afiada.",
  },
  L050: {
    gancho: "Antes do delineado e do coque, havia uma menina de Londres que cantava jazz.",
    texto:
      "Esta biografia acompanha Amy desde a infância no norte de Londres, cercada pelos discos da família, até o estouro mundial de Back to Black. Passa pela escola de teatro, pelas letras escritas com o coração aberto e pelo preço de viver tudo isso diante das câmeras. Para ler ouvindo os discos e entender de onde vinha aquela voz.",
  },
  L053: {
    gancho: "Dois heróis caíram no pior lugar que existe. O único jeito de sair é atravessá-lo.",
    texto:
      "Percy e Annabeth precisam cruzar o Tártaro a pé, com monstros que lembram muito bem de quem os mandou para lá. Do lado de cima, a tripulação do Argo II corre para alcançar a outra saída das Portas da Morte. O quarto livro de Os Heróis do Olimpo desce fundo no escuro e mostra do que esses amigos são feitos.",
  },
  L054: {
    gancho: "Uma mãe tenta entender o filho. E se pergunta quando foi que começou a ter medo dele.",
    texto:
      "Em cartas ao marido, Eva revê tudo: a gravidez que não a deixou feliz, o bebê que recusava o peito, o menino que só ela parecia enxergar. Agora Kevin está preso por um massacre na escola, e ela procura a sua parte na culpa. Um romance adulto, duro e honesto sobre maternidade, que não oferece resposta fácil e fica na cabeça por muito tempo.",
  },
  L057: {
    gancho: "Will queria ser cavaleiro. Foi escolhido por quem ninguém vê chegar.",
    texto:
      "Órfão e pequeno demais para a escola de guerra, ele vira aprendiz de Halt, um arqueiro calado de capa cinzenta, membro da ordem que protege o reino em segredo. Entre lições de arco, silêncio e camuflagem, Will descobre que coragem nem sempre usa armadura. E um velho inimigo do rei está voltando. Aventura medieval ótima para quem está começando a gostar de ler.",
  },
  L058: {
    gancho: "Vinte e quatro jovens entram na arena. A televisão transmite. Só um volta para casa.",
    texto:
      "Quando a irmã mais nova é sorteada para os Jogos Vorazes, Katniss se oferece no lugar dela. Ela sabe caçar, sabe passar fome e não sabe sorrir para as câmeras, o que pode custar sua vida. Ao lado de Peeta, que diz amá-la, precisa decidir até onde vai para sobreviver. Capítulos que terminam sempre na pior hora: você vai dizer 'só mais um' várias vezes.",
  },
  L059: {
    gancho: "Katniss sobreviveu à arena. O governo não perdoou o jeito como ela conseguiu.",
    texto:
      "De volta para casa, ela deveria estar segura. Mas um gesto seu virou faísca nos distritos, e o presidente Snow faz uma visita para avisar que ela precisa apagar o incêndio. Enquanto a revolta cresce, a Capital prepara uma edição especial dos Jogos. O segundo livro da trilogia tem mais política, mais tensão e uma virada que deixa qualquer um sem ar.",
  },
  L060: {
    gancho: "Todo mundo quer que Katniss seja o símbolo da revolução. Ninguém perguntou se ela aguenta.",
    texto:
      "A guerra contra a Capital começou, e a garota que só queria proteger a irmã agora é o rosto de um país inteiro em revolta. Entre câmeras, bombas e aliados que também mentem, ela precisa descobrir quem é o verdadeiro inimigo. O fim da trilogia Jogos Vorazes não enfeita a guerra nem finge que se sai dela inteiro. É por isso que fica com a gente.",
  },
  L061: {
    gancho: "A Terra vai ser demolida em minutos. Pegue sua toalha.",
    texto:
      "Arthur Dent mal acordou e já descobriu que vão derrubar sua casa para abrir uma estrada. Logo depois, que vão fazer o mesmo com o planeta. Salvo por um amigo que não era bem da Terra, ele sai pelo espaço de carona, de roupão, com um robô deprimido e um guia que aconselha: não entre em pânico. Uma das ficções científicas mais engraçadas já escritas.",
  },
  L062: {
    gancho: "Reserve uma mesa para ver o universo acabar. O jantar está incluído.",
    texto:
      "Arthur só queria uma xícara de chá. Em vez disso, ele e a tripulação mais despreparada da galáxia fogem de naves inimigas, procuram quem de fato manda no universo e param para comer num restaurante com vista para o fim de tudo, onde o prato principal vem à mesa se apresentar. O segundo livro do Mochileiro é ainda mais absurdo que o primeiro.",
  },
  L063: {
    gancho: "O universo corre perigo por causa de um jogo de críquete. É sério. Mais ou menos.",
    texto:
      "Depois de anos preso na Terra pré-histórica, Arthur é resgatado por um sofá que passava por ali. Ele e Ford acabam numa corrida contra os robôs do planeta Krikkit, cujo povo, muito gentil, só quer destruir todo o resto. De quebra, você aprende a voar: basta se jogar no chão e errar. Terceira parada do Mochileiro das Galáxias, para quem já perdeu o medo do absurdo.",
  },
  L064: {
    gancho: "A Terra foi destruída. Então por que ela está bem ali?",
    texto:
      "Arthur volta para um planeta que não deveria existir e encontra tudo no lugar, menos os golfinhos. Encontra também Fenchurch, uma garota que uma vez entendeu como consertar o mundo e esqueceu logo em seguida. Quarto livro do Mochileiro, é o mais romântico da série: tem menos explosão, mais encanto e um cara que é seguido pela chuva aonde vai.",
  },
  L065: {
    gancho: "Arthur finalmente achou um lugar tranquilo. O universo não gostou.",
    texto:
      "Ele virou o fazedor de sanduíches mais respeitado de um planetinha perdido, e a vida ia bem. Até chegar uma filha adolescente que ele nem sabia que tinha, uma nova e suspeita edição do Guia e várias Terras paralelas se embaralhando. O quinto livro do Mochileiro das Galáxias é o mais ácido de todos, para quem gosta de rir com um certo frio na barriga.",
  },
  L069: {
    gancho: "Uma família caminha pela seca. Até a cachorra tem sonhos.",
    texto:
      "Fabiano, Sinha Vitória, os dois meninos e Baleia andam pelo sertão atrás de água, trabalho e um pedaço de chão. Falam pouco, porque a vida nunca lhes deu muitas palavras, mas Graciliano Ramos mostra tudo o que eles sentem e não sabem dizer. É um clássico curto, de frases secas, com um dos capítulos mais comoventes da literatura brasileira.",
  },
  L083: {
    gancho: "Ele dormia num armário embaixo da escada. Aí começaram a chegar as cartas.",
    texto:
      "Harry sempre achou que era só o sobrinho indesejado dos Dursley. Aos 11 anos, descobre que é bruxo, que é famoso e que tem vaga garantida na melhor escola de magia que existe. Lá encontra os primeiros amigos de verdade e um segredo guardado por um cachorro de três cabeças. É aqui que tudo começa, na primeira leitura ou na décima.",
  },
  L087: {
    gancho: "Deuses ciumentos, heróis teimosos e monstros com ótimos motivos.",
    texto:
      "Zeus, Medusa, Hércules, Narciso, o cavalo de Troia: você já conhece os nomes, e aqui descobre as histórias inteiras. Thomas Bulfinch reuniu os grandes mitos gregos e romanos, com uma passagem por outras mitologias, numa linguagem feita para leitor comum, não para especialista. Bom para ler em ordem ou abrir numa página qualquer e se perder.",
  },
  L088: {
    gancho: "Anna só quer voltar para Nova York e para o marido. Por que ele não responde?",
    texto:
      "Machucada e de molho no sofá dos pais, em Dublin, ela foge das perguntas da família e sonha com a vida que deixou: o melhor emprego do mundo, numa marca de cosméticos, e Aidan. Quando enfim consegue voltar, ele parece ter sumido. O humor da família Walsh está todo aqui, ao lado de uma das histórias mais emocionantes de Marian Keyes.",
  },
  L089: {
    gancho: "Uma pousada vazia, uma tempestade chegando e dois desconhecidos.",
    texto:
      "Adrienne, deixada pelo marido, aceita cuidar da pousada de uma amiga por alguns dias. O único hóspede é Paul, um médico que perdeu quase tudo por causa do trabalho. Enquanto o vento cresce lá fora, os dois descobrem que ainda dá tempo. É um Nicholas Sparks curto e maduro, sobre o amor que chega quando ninguém mais estava esperando por ele.",
  },
  L090: {
    gancho: "No meio da guerra, Logan achou a foto de uma desconhecida. E começou a escapar de tudo.",
    texto:
      "Ele sobreviveu ao Iraque carregando no bolso o retrato de uma mulher sorridente. De volta para casa, atravessa o país a pé, com seu cachorro, para encontrá-la. Elizabeth existe, tem um filho, um ex-marido perigoso e nenhuma ideia de por que aquele homem apareceu. Ele sabe que precisa contar, e vai deixando para depois. Romance com destino e uma boa dose de suspense.",
  },
  L102: {
    gancho: "Cinco dias para acordar o deus do Sol. Ou o caos engole o mundo.",
    texto:
      "Os irmãos Carter e Sadie Kane descendem de faraós e mal aprenderam a usar a magia que herdaram. Agora precisam reunir as partes do Livro de Rá antes que a serpente Apófis se liberte da prisão. Contra eles há monstros, magos que os consideram traidores e o relógio. No segundo livro das Crônicas dos Kane, os irmãos narram em turnos e discutem o tempo todo.",
  },
  L103: {
    gancho: "Para vencer a serpente do caos, os irmãos Kane precisam capturar a sombra dela.",
    texto:
      "Apófis se libertou e promete engolir o Sol em poucos dias. Os deuses estão divididos, os magos também, e a única chance é um feitiço perdido há milênios. Carter e Sadie vão buscar ajuda com um fantasma nada confiável. O desfecho das Crônicas dos Kane tem batalha, despedida e as piadas de sempre na hora errada.",
  },
  L104: {
    gancho: "O emprego era num circo. O tigre era um príncipe.",
    texto:
      "Kelsey só queria um trabalho temporário, mas acabou se afeiçoando ao tigre branco de olhos azuis. Quando o acompanha até a Índia, descobre que ele é Ren, um príncipe preso há mais de 300 anos numa maldição, e que ela pode ser a única capaz de quebrá-la. Templos, armadilhas, deuses e um romance que cresce no meio da selva. Começo perfeito para uma nova saga.",
  },
  L105: {
    gancho: "Um professor distraído emprestou o livro errado. O universo pode acabar por causa disso.",
    texto:
      "O livro veio do planeta dos Senhores do Tempo e, em mãos erradas, revela o caminho para Shada, um lugar que todos foram obrigados a esquecer. O vilão Skagra quer essas páginas a qualquer custo. Baseada num roteiro de Douglas Adams para Doctor Who cuja gravação foi interrompida por uma greve, a aventura tem o humor do Mochileiro e funciona até para quem nunca viu a série.",
  },
  L106: {
    gancho: "Apague a luz da sala. Deixe só a do abajur.",
    texto:
      "Corações que continuam batendo, gatos que sabem demais, casas que parecem doentes: Edgar Allan Poe entendeu como ninguém que o medo mora dentro da cabeça. Esta edição reúne alguns de seus contos mais famosos com as ilustrações de Harry Clarke, tão belas quanto inquietantes. Dá para ler um por noite. Difícil é parar em um.",
  },
  L107: {
    gancho: "Soraya tinha 15 anos quando o ditador a escolheu. Este livro é a voz dela.",
    texto:
      "Depois da queda de Muamar Kadafi, a jornalista francesa Annick Cojean foi à Líbia e ouviu o que quase ninguém tinha coragem de contar: a história de uma jovem levada à força para servir ao líder do país, e a rede de silêncio que protegia tudo. Reportagem corajosa e difícil, com relatos de violência sexual. Leitura para adultos, e necessária.",
  },
  L108: {
    gancho: "Nora tem um anjo da guarda. Só não sabe mais se pode confiar nele.",
    texto:
      "Patch salvou sua vida e agora cuida dela, mas anda distante, cheio de segredos e perto demais da garota que Nora menos suporta. Enquanto o namoro balança, ela começa a ver sinais do pai, assassinado tempos atrás, e resolve investigar. O segundo livro da série Hush, Hush mistura ciúme, mistério e a sensação de que alguém está sempre observando.",
  },
  L109: {
    gancho: "Nora acorda num cemitério. Perdeu cinco meses de memória e só se lembra da cor preta.",
    texto:
      "Todos dizem que ela esteve desaparecida, ninguém conta a história inteira, e a mãe tem um novo namorado que dá arrepios. Então surge um rapaz de olhos escuros que Nora tem certeza de nunca ter visto, embora o corpo dela discorde. No terceiro livro de Hush, Hush, ela precisa descobrir o que tiraram de sua cabeça, e quem ganhou com isso.",
  },
  L110: {
    gancho: "Nora jurou liderar um exército. O inimigo é o povo do homem que ela ama.",
    texto:
      "Uma promessa impossível de quebrar a colocou à frente dos nefilins, às vésperas da guerra contra os anjos caídos. Patch está do outro lado, e os dois precisam fingir que o namoro acabou enquanto procuram uma saída. Só que há um traidor mais perto do que imaginam. O último livro da série Hush, Hush põe à prova tudo o que os dois viveram até aqui.",
  },
  L111: {
    gancho: "Ele sabe coisas sobre Nora que ninguém deveria saber. E ela não consegue ficar longe.",
    texto:
      "Tudo começa com uma dupla na aula de biologia. Patch é provocador, evasivo e aparece em todo lugar, justo quando alguém passa a seguir Nora. Ele quer protegê-la ou é dele que ela deveria fugir? Por trás das cicatrizes nas costas do rapaz há uma história bem mais antiga que a escola. Anjo caído, suspense e tensão no ar: aqui começa a série Hush, Hush.",
  },
  L112: {
    gancho: "Jason acorda num ônibus escolar, de mãos dadas com uma garota. Não sabe o próprio nome.",
    texto:
      "Piper garante que é namorada dele, Leo jura que é o melhor amigo, e uma tempestade tenta matar os três antes do almoço. No Acampamento Meio-Sangue, eles descobrem quem são seus pais divinos e recebem uma missão: libertar a rainha dos deuses. O primeiro livro de Os Heróis do Olimpo traz personagens novos, um dragão de bronze e uma pergunta: onde está Percy Jackson?",
  },
  L113: {
    gancho: "Percy não se lembra de nada. Só de um nome: Annabeth.",
    texto:
      "Perseguido por monstros que se recusam a morrer, ele chega a um acampamento de semideuses romanos que não confiam nem um pouco em gregos. Ao lado de Hazel, que não deveria estar viva, e de Frank, desastrado com tudo menos com o arco, parte para o Alasca, uma terra além do alcance dos deuses. Segundo livro de Os Heróis do Olimpo, com amigos novos para amar.",
  },
  L114: {
    gancho: "Gregos e romanos no mesmo navio. O que poderia dar errado?",
    texto:
      "Sete semideuses precisam trabalhar juntos para impedir que Gaia desperte, com uma rixa de séculos entre os dois povos a bordo. Enquanto o Argo II voa rumo a Roma, Annabeth recebe da mãe uma tarefa que terá de cumprir sozinha, seguindo a marca que já custou a vida de muita gente. O terceiro livro de Os Heróis do Olimpo termina de um jeito que ninguém esquece.",
  },
  L115: {
    gancho: "Gaia está quase acordando. Só falta o sangue de dois semideuses.",
    texto:
      "Os gigantes se reúnem em Atenas, os dois acampamentos estão a um passo da guerra e a tripulação do Argo II sabe que a profecia fala num último suspiro. Só não sabe de quem. De um lado do mundo, sete heróis correm contra o tempo; do outro, Nico e Reyna atravessam o oceano levando uma estátua gigante. É o grande final de Os Heróis do Olimpo.",
  },
  L116: {
    gancho: "Clary viu um assassinato na boate. Só ela. E o corpo sumiu.",
    texto:
      "Mal ela começa a enxergar o que os outros não veem, a mãe desaparece e um demônio a espera dentro de casa. Quem a acolhe são os Caçadores de Sombras, guerreiros tatuados que protegem Nova York em segredo, entre eles Jace, tão bonito quanto insuportável. Comece aqui Os Instrumentos Mortais e descubra uma cidade inteira escondida dentro da outra.",
  },
  L117: {
    gancho: "Crianças do Submundo estão sendo mortas. E Jace já não tem a confiança dos seus.",
    texto:
      "Clary só queria uma vida normal, mas a mãe continua em coma, o melhor amigo quer ser mais que amigo e o que ela sente por Jace virou um problema sem solução. Enquanto isso, Valentim rouba mais um Instrumento Mortal e a cidade se enche de demônios. No segundo livro da série, confiar em alguém é quase tão perigoso quanto se apaixonar.",
  },
  L118: {
    gancho: "Para salvar a mãe, Clary entra na cidade proibida. Sem convite.",
    texto:
      "A cura está em Idris, a terra natal dos Caçadores de Sombras, onde ela não deveria pôr os pés e onde Jace não a quer ver. Lá, Clary conhece Sebastian, um desconhecido encantador, e descobre segredos sobre a própria família. Valentim prepara o ataque final, e antigos inimigos terão de lutar lado a lado. É aqui, no terceiro livro, que as maiores perguntas da série até então ganham resposta.",
  },
  L119: {
    gancho: "A guerra acabou. Então quem está deixando corpos pela cidade?",
    texto:
      "Clary treina para ser Caçadora de Sombras e finalmente pode ficar com Jace. Mas ele começa a se afastar, atormentado por sonhos que não conta a ninguém. Simon, por sua vez, descobre que ser um vampiro diferente dos outros o tornou muito cobiçado. O quarto livro de Os Instrumentos Mortais abre uma nova fase, em que a ameaça vem de onde ninguém olhou.",
  },
  L120: {
    gancho: "Jace sumiu. Quando reaparece, está do lado do inimigo.",
    texto:
      "Uma magia sombria o ligou a Sebastian, e o que ferir um fere o outro. Os Caçadores de Sombras estão prontos para sacrificá-lo se for preciso. Clary não está. Ela decide se infiltrar entre os dois e fingir que mudou de lado, sem saber quanto do rapaz que ama ainda existe ali. No quinto livro da série, amar alguém é o plano mais arriscado de todos.",
  },
  L121: {
    gancho: "Sebastian transforma Caçadores de Sombras em inimigos. Um por um.",
    texto:
      "Famílias se enfrentam no campo de batalha, e o povo de Clary se refugia em Idris sem saber em quem confiar. Para deter Sebastian, ela, Jace, Simon e os amigos vão entrar num reino de demônios de onde talvez não haja volta. O último livro de Os Instrumentos Mortais é grande em tudo: na batalha, nos amores e no preço que cobra de cada um.",
  },
  L122: {
    gancho: "A professora de matemática virou monstro. E isso foi só o primeiro aviso.",
    texto:
      "Percy tem 12 anos, dislexia e um talento para ser expulso de escolas. Também tem um pai que é um deus grego, o que explica muita coisa. Acusado de roubar o raio de Zeus, tem dez dias para encontrá-lo e evitar uma guerra, ao lado de Annabeth e de um sátiro medroso. Mitologia, piada e aventura: o livro que fez muita criança descobrir que gosta de ler.",
  },
  L123: {
    gancho: "O acampamento está sem defesa. E a solução fica no Triângulo das Bermudas.",
    texto:
      "A árvore mágica que protege os semideuses foi envenenada, e só o Velocino de Ouro pode salvá-la. Ele está no Mar de Monstros, que nos mapas comuns aparece com outro nome. Percy parte sem permissão, com Annabeth e Tyson, um colega de escola enorme, doce e desajeitado. No segundo livro da série, o riso vem fácil e a lição sobre família pega de surpresa.",
  },
  L124: {
    gancho: "Annabeth desapareceu. E uma deusa também.",
    texto:
      "Um resgate dá errado, um monstro antigo desperta e Ártemis, a deusa da caça, some sem deixar rastro. Percy não foi convidado para a missão de busca, então vai mesmo assim. Pelo caminho há caçadoras imortais, uma profecia que avisa que nem todos voltarão e um peso que ninguém deveria carregar. No terceiro livro, a série fica mais séria e ainda melhor.",
  },
  L125: {
    gancho: "Existe um labirinto embaixo dos Estados Unidos. E ele muda de lugar.",
    texto:
      "O Labirinto de Dédalo cresceu, ficou vivo e tem uma saída bem no meio do Acampamento Meio-Sangue. Se o exército de Cronos descobrir o caminho, acabou. Annabeth lidera a missão, Percy vai atrás, e cada porta esconde uma armadilha ou uma escolha. A quarta aventura de Percy Jackson é um quebra-cabeça cheio de monstros, com a guerra batendo à porta.",
  },
  L126: {
    gancho: "Percy vai fazer 16 anos. A profecia diz que talvez seja a última vela que ele apaga.",
    texto:
      "Os deuses estão longe, lutando contra outro monstro, e Cronos marcha sobre Nova York. Quem sobra para defender o Olimpo, que fica no alto do Empire State, é um punhado de adolescentes com espadas. É o final da primeira saga: uma única grande batalha pelas ruas de Manhattan, com a resposta para a profecia que acompanha Percy desde o começo.",
  },
  L127: {
    gancho: "Quatro histórias de amor, um mesmo Dia dos Namorados na Idade Média.",
    texto:
      "Entre um livro e outro da série Fallen, Lauren Kate para o tempo na Inglaterra medieval e dá a palavra a quem ficou nas beiradas. Shelby e Miles dividem um conto, Roland e Arriane ganham um cada, e Luce e Daniel têm uma noite só deles. Dá para ler numa tarde. Presente para quem já é fã e quer ficar mais um pouco nesse mundo.",
  },
  L128: {
    gancho: "Ela fugiu da Índia para esquecer um príncipe. Ele atravessou o mundo atrás dela.",
    texto:
      "De volta ao Oregon, Kelsey tenta levar uma vida comum: faculdade, amigos, encontros sem graça. Dura pouco. O inimigo a encontra, Ren corre perigo, e ela precisa voltar à Índia com Kishan, o irmão dele, para continuar a missão. Só que dividir uma aventura aproxima as pessoas. O segundo livro da saga do Tigre tem mais ação e um coração dividido.",
  },
  L129: {
    gancho: "Ren voltou. Só não se lembra dela.",
    texto:
      "Tudo o que viveram sumiu da memória dele, e ficar perto de Kelsey lhe causa dor. Kishan, o irmão, está ali, paciente e apaixonado. Com esse nó no peito, os três partem para o mar, em busca de um colar lendário, e topam com cinco dragões cheios de vontades. Terceira parte da saga do Tigre, com o triângulo amoroso que divide leitores até hoje.",
  },
  L130: {
    gancho: "Harry disse a verdade. O mundo bruxo inteiro resolveu chamá-lo de mentiroso.",
    texto:
      "Voldemort voltou, mas o Ministério prefere fingir que não, e manda para Hogwarts uma professora de cor-de-rosa que muita gente odeia mais que o vilão. Proibidos de aprender a se defender, os alunos passam a treinar em segredo. É o livro da raiva, da amizade e da rebeldia, e o maior da série em páginas. Boa companhia para várias semanas.",
  },
  L131: {
    gancho: "Um livro usado, cheio de anotações de um dono misterioso. A gente entende o fascínio.",
    texto:
      "Harry encontra um velho exemplar de Poções rabiscado por alguém que assina 'Príncipe Mestiço' e vira o melhor aluno da turma. Enquanto isso, Dumbledore o leva para dentro do passado de Voldemort, e Draco anda escondendo alguma coisa. Tem poção do amor, ciúme e um final que marcou uma geração. O sexto livro prepara o terreno para o adeus.",
  },
  L132: {
    gancho: "Sem escola, sem professores, sem lugar seguro. Só os três amigos e uma missão.",
    texto:
      "Para derrotar Voldemort, Harry, Rony e Hermione precisam achar e destruir os pedaços de alma que ele escondeu pelo mundo, sem saber direito onde nem como. Pelo caminho, uma lenda sobre três objetos capazes de vencer a morte. É o final de Harry Potter, com o confronto que a série inteira preparou e respostas que mudam o que você achava de muita gente.",
  },
  L139: {
    gancho: "Três amigos, trinta e poucos anos e a sensação de que a vida ficou para depois.",
    texto:
      "Tara insiste num namorado que só a coloca para baixo. Katherine tem a vida em ordem e o coração trancado. Fintan, o melhor amigo das duas, é o único feliz no amor, até uma notícia virar tudo do avesso. E ele tem alguns pedidos a fazer. Marian Keyes no que faz de melhor: diálogos afiados, amizade de verdade e um empurrão para parar de adiar.",
  },
  L143: {
    gancho: "Quando a Morte veio buscar seu marido, a princesa puxou conversa.",
    texto:
      "Ela sabia que ele teria vida curta e se casou mesmo assim. Quando o deus da morte aparece, em vez de chorar, ela o segue e usa a única arma que tem: a inteligência. Este e outros contos mágicos da Índia chegam recontados por Sonia Salerno Forjaz, com reis, deuses e encantos. Ótimo para ler em voz alta ou em doses pequenas, antes de dormir.",
  },
  L145: {
    gancho: "Todo fim de tarde, Charlie joga beisebol com o irmão. O irmão morreu há treze anos.",
    texto:
      "Depois do acidente que levou Sam, Charlie fez uma promessa e ficou para cumpri-la, cuidando do cemitério da cidadezinha à beira-mar. Então conhece Tess, que se prepara para dar a volta ao mundo num veleiro, e pela primeira vez pensa em ir embora. Um romance com um toque de sobrenatural sobre luto e a coragem de seguir vivendo. Virou filme com Zac Efron.",
  },
  L147: {
    gancho: "Para abrir em qualquer página e ficar um pouco em silêncio.",
    texto:
      "Cecília Meireles escreve sobre o tempo que passa, o mar, a saudade e aquilo que a gente perde sem perceber, com uma música que dá vontade de ler em voz alta. Esta antologia reúne poemas de uma das maiores vozes da poesia brasileira. É livro de cabeceira: um poema por dia já muda o dia. Boa porta de entrada para quem acha que não gosta de poesia.",
  },
};

/** A sinopse do exemplar, ou null (a página simplesmente não mostra o trecho). */
export const sinopseDoLivro = (id: string): Sinopse | null => SINOPSES[id] ?? null;
