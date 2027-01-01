/*
  Sinopses da página do livro, pelo código do exemplar: um gancho de uma frase e um parágrafo curto.
  Texto próprio (nunca copiado da editora), sem spoiler do livro. Em continuação de saga, só o ponto de partida.
  HQ com enredo não confirmado: o texto fala só da capa e do formato (HQ079, HQ089, HQ093, HQ119, HQ144).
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
  L005: {
    gancho: "Rachel topou ir para a reabilitação porque achou que seria um spa.",
    texto:
      "Irlandesa de 27 anos vivendo em Nova York, ela jura que só usa drogas por diversão. Até acordar num hospital, sem emprego e sem namorado. A família, os Walsh, a despacha para uma clínica na Irlanda, e Rachel vai sonhando com celebridades e mordomias. A realidade é bem diferente. Marian Keyes fala de dependência com honestidade e consegue fazer rir.",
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
  L010: {
    gancho: "Margo entra pela janela, apronta a noite inteira e some no dia seguinte.",
    texto:
      "Quentin é apaixonado desde criança pela vizinha, Margo. Numa madrugada, ela o arrasta por Orlando num roteiro de vinganças e, horas depois, desaparece. Parece que deixou pistas justamente para ele. Com a ajuda dos amigos, Quentin começa a procurar e percebe que talvez nunca tenha conhecido a garota que imaginava. Dá vontade de decifrar cada sinal junto com eles.",
  },
  L011: {
    gancho: "Ronnie jurou que odiaria aquele verão. Foi o verão que mudou tudo.",
    texto:
      "Aos 17 anos, ela não perdoou o pai por ter saído de casa e largou o piano que os dois dividiam. Obrigada a passar as férias com ele na praia, encontra um ninho de tartarugas para proteger, um garoto que ela não esperava e um pai que talvez não conhecesse de verdade. É um romance de primeiro amor em que a história de pai e filha emociona tanto quanto o namoro.",
  },
  L012: {
    gancho: "Ele tem emprego, apartamento montado por catálogo e não consegue dormir há meses.",
    texto:
      "O narrador, que não diz o nome, só pega no sono depois de chorar em grupos de apoio para doenças que não tem. Então conhece Tyler Durden, e os dois criam um clube secreto em porões de bar, onde homens brigam para sentir alguma coisa. E o clube não para de crescer. Humor negro e violência num romance provocador, para adultos.",
  },
  L013: {
    gancho:
      "Miles decora últimas palavras de gente famosa. Agora sai de casa atrás de algo maior.",
    texto:
      "Cansado da vida sem graça em casa, Miles vai para um colégio interno no Alabama atrás do que ele chama de 'Grande Talvez'. Ganha um colega de quarto chamado Coronel e conhece Alasca Young, inteligente, engraçada e impossível de prever. Entre trotes, cigarros escondidos e a primeira paixão, cada capítulo conta quantos dias faltam para alguma coisa. Dá saudade dos 16 anos, quando uma amizade parece que é para sempre.",
  },
  L014: {
    gancho: "Todos os dias, ele lê para ela a mesma história de amor. E espera por um milagre.",
    texto:
      "Num lar para idosos, um homem abre um caderno e conta sobre Noah e Allie: o verão em que se apaixonaram, os anos longe um do outro e o reencontro às vésperas do casamento dela com outro homem. Quem ouve não se lembra de nada, mas ele volta no dia seguinte. É o romance que deu origem ao filme, e um dos mais bonitos sobre amar até o fim.",
  },
  L017: {
    gancho:
      "Dezenove namoradas, todas chamadas Katherine, e todas terminaram com ele. Colin quer uma explicação matemática.",
    texto:
      "Ex-menino prodígio e recém-abandonado, Colin pega a estrada com o melhor amigo, Hassan. O plano é criar uma fórmula capaz de prever o fim de qualquer namoro. Os dois acabam parando numa cidadezinha do Tennessee, onde conhecem uma garota chamada Lindsey. Entre os livros de John Green, é o mais engraçado, bom para rir de um coração partido.",
  },
  L019: {
    gancho: "Eles querem saber o que acontece depois de um livro que termina no meio da frase.",
    texto:
      "Hazel tem 16 anos, vive com um câncer e só vai ao grupo de apoio porque a mãe insiste. Lá aparece Augustus Waters, que perdeu uma perna para a doença sem perder o charme. Ela empresta a ele seu livro preferido, aquele sem final, e os dois cismam em descobrir o resto. Dá para rir e se comover quase na mesma linha.",
  },
  L020: {
    gancho: "Dois garotos chamados Will Grayson. Uma noite em Chicago apresenta um ao outro.",
    texto:
      "Um Will tenta passar pela escola sem ser notado. O outro anda deprimido e só se anima com alguém que conheceu pela internet. No meio deles está Tiny Cooper, enorme, gay, apaixonado o tempo todo e ocupado montando um musical sobre a própria vida. John Green e David Levithan se revezam nos capítulos, um para cada Will, numa história engraçada sobre amizade e amor.",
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
  L027: {
    gancho: "O pai de Hamlet tem um recado urgente. O detalhe é que está morto.",
    texto:
      "O fantasma do rei da Dinamarca aparece ao filho, o príncipe Hamlet, e conta que foi morto pelo próprio irmão, tio do rapaz. O acusado agora usa a coroa e se casou com a viúva. Hamlet promete vingança e se finge de louco até ter certeza. Na peça de Shakespeare há assombração, espionagem e teatro dentro do teatro, para ler desconfiando junto com o filho.",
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
  L049: {
    gancho: "Quem conta esta história é a Morte, e até ela anda cansada de tanto trabalho.",
    texto:
      "Na Alemanha nazista, a narradora repara em Liesel, uma menina entregue a pais adotivos numa rua pobre. Ela rouba o primeiro livro antes mesmo de saber ler. O pai adotivo, que toca acordeão, passa as madrugadas ensinando as letras, enquanto a família esconde um judeu no porão. É um romance sobre o que as palavras podem fazer quando o mundo em volta endurece.",
  },
  L050: {
    gancho: "Antes do delineado e do coque, havia uma menina de Londres que cantava jazz.",
    texto:
      "Esta biografia acompanha Amy desde a infância no norte de Londres, cercada pelos discos da família, até o estouro mundial de Back to Black. Passa pela escola de teatro, pelas letras escritas com o coração aberto e pelo preço de viver tudo isso diante das câmeras. Para ler ouvindo os discos e entender de onde vinha aquela voz.",
  },
  L051: {
    gancho: "Uma morte repentina abre uma vaga no conselho, e o vilarejo perde a compostura.",
    texto:
      "Pagford parece um cartão-postal inglês até Barry Fairbrother morrer e deixar livre sua cadeira no conselho local. A disputa coloca ricos contra pobres e pais contra filhos, enquanto alguém começa a publicar segredos dos moradores na internet. Primeiro romance para adultos de J. K. Rowling, autora de Harry Potter, não tem magia nenhuma, só gente e suas pequenas maldades.",
  },
  L052: {
    gancho: "Um órfão cuida dos relógios de uma estação e esconde um homem mecânico quebrado.",
    texto:
      "Na Paris dos anos 1930, Hugo mora escondido numa estação de trem e mantém os relógios funcionando. Ele acredita que, se consertar o boneco mecânico, receberá uma mensagem do pai. Um velho vendedor de brinquedos e uma menina que adora livros cruzam seu caminho. Boa parte da história aparece em desenhos a lápis de página inteira, e virar as folhas parece assistir a um filme mudo.",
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
  L055: {
    gancho: "Manuel Bandeira escolheu os próprios poemas e deixou aberta a porta de Pasárgada.",
    texto:
      "Nesta seleção, feita em 1961, o poeta junta coisas bem próximas da gente: o quarto, a rua, a doença, a infância no Recife, o amor. E há também Pasárgada, uma terra inventada para onde se pode ir embora quando a vida aperta. A linguagem é simples e emociona sem levantar a voz, boa para quem acha que poesia é complicada.",
  },
  L056: {
    gancho: "Poemas que cabem numa mensagem e continuam na cabeça muito depois.",
    texto:
      "Paulo Leminski brinca a sério: junta haicai, gíria, trocadilho e filosofia em pouquíssimas linhas. O poeta nasceu em Curitiba, em 1944, e morreu em 1989. Nesta seleção de Fred Góes e Álvaro Marins, não precisa seguir ordem. Abra em qualquer página, ria de um jogo de palavras e fique parado no poema seguinte.",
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
  L067: {
    gancho: "Leonardo apronta desde o berço e não pretende parar só porque cresceu.",
    texto:
      "No Rio de Janeiro do tempo de D. João VI, o menino criado pelo padrinho barbeiro vira um rapaz sem nenhum gosto pelo trabalho. No encalço dele anda o major Vidigal, que é a própria polícia da cidade. Entre festas, fofocas, procissões e amores, Manuel Antônio de Almeida acompanha um herói malandro num livro antigo que não se leva a sério.",
  },
  L069: {
    gancho: "Uma família caminha pela seca. Até a cachorra tem sonhos.",
    texto:
      "Fabiano, Sinha Vitória, os dois meninos e Baleia andam pelo sertão atrás de água, trabalho e um pedaço de chão. Falam pouco, porque a vida nunca lhes deu muitas palavras, mas Graciliano Ramos mostra tudo o que eles sentem e não sabem dizer. É um clássico curto, de frases secas, com um dos capítulos mais comoventes da literatura brasileira.",
  },
  L070: {
    gancho: "Panela na cabeça, pernas mais rápidas que o vento e uma coleção de namoradas.",
    texto:
      "O Menino Maluquinho inventa brincadeiras, não para quieto um minuto e, quando quebra alguma coisa, consegue fazer todo mundo rir. Ziraldo conta as estripulias dele com muito desenho e poucas frases por página, num livro que se atravessa depressa e dá vontade de recomeçar. A criança se reconhece na bagunça; o adulto lembra do tempo em que um quintal bastava para o dia inteiro.",
  },
  L071: {
    gancho:
      "Maria deixou o Brasil para ser artista na Suíça. O que a esperava era outra profissão.",
    texto:
      "Vinda do interior, ela acaba se prostituindo em Genebra e anota tudo num diário, decidida a nunca se apaixonar. A regra vai bem até aparecer um pintor. Paulo Coelho conta uma história para adultos, que fala de sexo sem rodeios e também de amor e liberdade. Provoca a curiosidade e faz pensar no que cada um entende por prazer e entrega.",
  },
  L072: {
    gancho: "Zé do Burro cumpriu quase toda a promessa. Faltou o padre abrir a porta.",
    texto:
      "Para agradecer a salvação de Nicolau, seu burro, ele carregou uma cruz por sete léguas até uma igreja de Salvador. Só que a promessa foi feita num terreiro de candomblé, e o padre não o deixa entrar. Zé não arreda o pé da escadaria, enquanto chegam imprensa, polícia e curiosos. Nesta peça de Dias Gomes, dá para sentir a tensão subir.",
  },
  L073: {
    gancho: "Policarpo Quaresma ama tanto o Brasil que quer trocar de idioma.",
    texto:
      "No Rio do começo da República, o major só come, lê e canta o que é nacional, e chega a propor ao governo que o português dê lugar ao tupi. Riem dele, mas Quaresma insiste: na cultura, na lavoura e na política. Lima Barreto faz a gente achar graça desse homem teimoso e, quando percebe, está torcendo por ele.",
  },
  L074: {
    gancho: "Primeiro ele suspira pela musa perfeita. Depois debocha dos próprios suspiros.",
    texto:
      "Álvares de Azevedo, poeta romântico de São Paulo, morreu aos 20 anos, e este livro saiu depois, em 1853. A primeira parte traz amor sonhado, palidez e noite. Na segunda, ele zomba de tudo isso, e a amada idealizada vira uma pessoa bem comum. Quem abre esperando só melancolia se surpreende com a ironia desse rapaz.",
  },
  L075: {
    gancho: "Em plena guerra, Drummond achou uma flor furando o asfalto.",
    texto:
      "Os poemas deste livro foram escritos durante a Segunda Guerra Mundial e publicados em 1945. Neles há um leiteiro que sai de madrugada e um vestido pendurado na parede que guarda uma história. O medo do que acontece no mundo e a esperança de mudá-lo dividem a mesma página. Leia um por vez, devagar, e veja qual deles fica com você.",
  },
  L076: {
    gancho: "O rei Édipo jura achar um assassino. Cada testemunha aperta o cerco.",
    texto:
      "São duas peças gregas de Sófocles, com mais de 2.400 anos. Na primeira, uma peste castiga a cidade de Tebas, e Édipo promete descobrir quem matou o rei anterior; dá para ler como investigação policial. Na segunda, a jovem Antígona desafia o rei Creonte, que proibiu enterrar o irmão dela. As duas fazem a gente discutir em silêncio com os personagens.",
  },
  L077: {
    gancho: "Paulo Honório conseguiu a fazenda que queria. Com a esposa, a conta não fechou.",
    texto:
      "Ele saiu do nada e fez de tudo para se tornar dono da S. Bernardo, em Alagoas. Depois se casa com Madalena, professora, achando que era mais um bom negócio. Mas ela pensa, lê e se importa com os empregados, e ele não sabe lidar com quem não pode mandar. Agora sozinho, escreve para entender a própria história. Graciliano Ramos incomoda e prende.",
  },
  L078: {
    gancho: "Ela ganhou um diário aos 13 anos. Semanas depois, precisou sumir do mundo.",
    texto:
      "Anne é uma menina judia que se esconde dos nazistas com a família e mais quatro pessoas nos fundos de um prédio em Amsterdã, onde é preciso evitar qualquer barulho. No caderno entram o medo, as brigas, a relação com a mãe, o primeiro amor e a vontade de ser escritora. É uma história real, contada por uma voz muito viva, que conversa de perto com o leitor.",
  },
  L079: {
    gancho: "O doutor Lecter agora mora em Florença, com outro nome. Alguém quer pegá-lo vivo.",
    texto:
      "Sete anos depois de O Silêncio dos Inocentes, Hannibal Lecter, o psiquiatra que mata e come suas vítimas, está solto, cercado de livros e arte. Uma de suas vítimas, um milionário que sobreviveu desfigurado, prepara a vingança e usa como isca Clarice Starling, agente em desgraça no FBI. É uma continuação ainda mais sombria que o livro anterior, para quem tem estômago forte. Este exemplar segue lacrado no plástico.",
  },
  L080: {
    gancho: "Para achar um assassino, Clarice precisa conversar com outro. E ele cobra caro.",
    texto:
      "Ainda aluna do FBI, Clarice Starling é mandada para entrevistar Hannibal Lecter, psiquiatra brilhante, preso por matar e comer suas vítimas. Ele pode ajudar a encontrar o assassino que está sequestrando mulheres, mas quer em troca as lembranças dela. Há uma nova vítima, e o tempo corre. Suspense de Thomas Harris para ler tenso, de luz acesa.",
  },
  L081: {
    gancho: "Três mulheres, três vidas, e cada uma de olho na grama da vizinha.",
    texto:
      "Lisa, editora poderosa em Londres, esperava uma promoção e ganhou a tarefa de lançar uma revista em Dublin. Ashling, sua assistente, cuida de todo mundo e vive ansiosa. Clodagh, melhor amiga de Ashling, tem marido, filhos, casa linda e um vazio. Cada uma acha que a felicidade mora em outro endereço. Para quem gosta de romance que diverte e cutuca.",
  },
  L082: {
    gancho: "Para treinar a paternidade, ele adotou um filhote. Escolheu o aluno errado.",
    texto:
      "John Grogan, jornalista recém-casado, leva para casa o labrador Marley como um ensaio antes dos filhos. O cachorro cresce, destrói o que encontra, é expulso da escola de adestramento e vira o centro da família enquanto as crianças vão chegando. É uma história real, cheia de riso e carinho, que faz quem já teve cachorro reconhecer cada travessura.",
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
  L092: {
    gancho: "Sete anos em Paris, e Paulo volta em pleno Carnaval para um país que estranha.",
    texto:
      "Paulo Rigger desembarca no Rio e não se sente em casa no meio da folia. Em Salvador, junta-se a jornalistas e poetas fracassados que discutem amor, política e religião na mesa do bar, enquanto o Brasil se aproxima da Revolução de 30. É o primeiro romance de Jorge Amado, escrito aos 18 anos, para quem tem curiosidade de conhecer o autor ainda inquieto, procurando caminho.",
  },
  L093: {
    gancho: "A cidade chama de bandidos. Eles dormem num armazém velho e ainda são crianças.",
    texto:
      "Liderado por Pedro Bala, um bando de meninos abandonados sobrevive de furtos no cais de Salvador. Entre eles estão o Professor, que lê para os companheiros, e o Sem-Pernas, que faz graça enquanto guarda muita raiva. Jorge Amado chega bem perto de cada um e mostra o que quem passa na rua não vê. Dá revolta, ternura e vontade de defender aquela turma.",
  },
  L094: {
    gancho:
      "Um estrangeiro famoso elogia um baiano esquecido, e Salvador corre para fingir que se lembra.",
    texto:
      "Em 1968, um estudioso americano chega à cidade exaltando Pedro Archanjo, e logo inventam uma homenagem às pressas. Enquanto isso, o romance revela o homem de verdade: bedel da Faculdade de Medicina, mulherengo, ligado ao candomblé, que respondeu com livros aos professores racistas. Jorge Amado ri das solenidades de ocasião e leva o leitor a torcer por um sujeito que merecia aplauso muito antes.",
  },
  L095: {
    gancho:
      "Menino de rua, boxeador, artista de circo: Antônio Balduíno vive várias vidas numa só.",
    texto:
      "Baldo, como todos o chamam, cresce órfão num morro de Salvador e vai passando por um ofício atrás do outro, inclusive o trabalho pesado numa plantação. Por perto está Jubiabá, pai de santo respeitado por todos. Publicado em 1935, o romance de Jorge Amado traz um protagonista negro, algo raro na época, e entrega aventura e briga por liberdade a quem gosta de herói que não abaixa a cabeça.",
  },
  L096: {
    gancho: "Um malandro aparece casado, um santo quer ser padrinho e um morro ganha moradores.",
    texto:
      "São três histórias ligadas, passadas na Salvador que acorda quando o resto dorme. O famoso Cabo Martim surge com esposa, o que já é um acontecimento. Outro da turma, Massu, precisa batizar o filho, e o orixá Ogum se oferece para apadrinhar. Já o morro é ocupado por quem não tem onde morar. Jorge Amado serve cachaça, amizade e candomblé com o gosto de um caso contado no balcão.",
  },
  L097: {
    gancho: "Sem terra para trabalhar, uma família cruza a caatinga a pé rumo a São Paulo.",
    texto:
      "Jerônimo e os seus são expulsos do lugar onde ganhavam a vida e precisam seguir caminhando sertão afora. Os filhos que tinham partido antes escolheram destinos opostos: um virou soldado, outro entrou para o cangaço e outro se tornou militante. Aqui Jorge Amado escreve em tom sério, sobre fome de chão e de justiça, num romance que aperta o peito e custa a sair da cabeça.",
  },
  L098: {
    gancho: "No cais, todo mestre de saveiro sabe que um dia o mar vem cobrar.",
    texto:
      "Em Salvador, os homens que vivem dos barcos acreditam que Iemanjá, a rainha das águas, acaba vindo buscá-los. Guma é um desses mestres e se apaixona por Lívia, que passa as noites esperando a vela apontar de volta. Jorge Amado narra numa prosa que parece cantada, boa de ler devagar, sentindo a maresia e a saudade de quem fica em terra.",
  },
  L099: {
    gancho: "O preço do cacau dispara, os coronéis festejam e ninguém desconfia da armadilha.",
    texto:
      "Anos depois de Terras do Sem-Fim, Jorge Amado volta à região cacaueira e encontra outro comando. Quem manda agora são os exportadores, que fazem o valor da safra subir às alturas. Os coronéis gastam em cabaré e jogo, certos de que a fartura veio para ficar. O leitor acompanha a farra com um frio na barriga, percebendo o que eles não enxergam.",
  },
  L100: {
    gancho: "Um pássaro azul tem o que contar, e um velho guia um pintor até um palácio.",
    texto:
      "Este volume de José Mauro de Vasconcelos traz dois livros. Em Coração de Vidro, o pássaro, um peixe vermelho, um cavalo e uma mangueira falam da vida numa fazenda e do que acontece quando os homens descuidam do que amam. Em O Palácio Japonês, um velho leva Pedro, pintor solitário, da Praça da República, em São Paulo, até o palácio do menino-príncipe Tetsuo, que está doente. São duas fábulas delicadas.",
  },
  L101: {
    gancho: "De família rica no Rio a moradores de uma rua pobre do subúrbio.",
    texto:
      "Depois de perder tudo, os irmãos Ricardo e Roberto se mudam com a mãe, Mabel, e precisam aprender a viver num lugar bem diferente. Na nova vizinhança, descobrem outra ideia de bondade, enquanto a guerra vai chegando perto. O autor é José Mauro de Vasconcelos, o mesmo de O Meu Pé de Laranja Lima, e quem se comoveu com aquele menino tem bons motivos para bater nesta porta.",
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
  L134: {
    gancho: "O avô resolve contar ao neto que, quando menino, se apaixonou pela professora.",
    texto:
      "Juca volta aos tempos de menino, quando se encantou por Marta no Rio Grande do Sul. Era o Estado Novo, a ditadura de Getúlio Vargas. Nazistas agiam ali por perto, e a professora estava disposta a enfrentá-los. Curto e escrito para jovens, o livro tem jeito de conversa em família, dessas que começam com uma lembrança carinhosa e deixam a gente querendo saber no que aquilo vai dar.",
  },
  L135: {
    gancho:
      "Augusto jura que nenhuma paixão dele passa de quinze dias. Os amigos apostam o contrário.",
    texto:
      "Se o estudante de medicina perder a aposta, terá de escrever um romance. No feriado, a turma vai para uma ilha perto do Rio, na casa da avó de um deles, e ali está Carolina, respondona e travessa, disposta a complicar qualquer certeza. Publicada em 1844, é uma comédia romântica leve, de provocações e namoricos, que ainda arranca sorrisos de quem gosta de ver um convencido em apuros.",
  },
  L136: {
    gancho: "A senhora é elogiada pela caridade. Dentro de casa, a menina conhece outra pessoa.",
    texto:
      "No conto que dá nome ao livro, uma órfã, filha de uma mulher escravizada, cresce na casa de uma senhora rica e cruel. Os demais contos deste volume de 1920 vão do cômico ao sombrio. É Monteiro Lobato escrevendo para adultos, com a linguagem e os preconceitos da época, o que pede leitura atenta. Incomoda a distância entre a fama de boa senhora e o que a menina vive.",
  },
  L137: {
    gancho: "Antes de Drácula e ao redor dele, os vampiros já tiravam o sono de muita gente.",
    texto:
      "Esta antologia reúne histórias que ajudaram a criar o vampiro como o conhecemos, escritas por autores como Byron, Polidori, Bram Stoker, M. R. James e Gautier. Há nobres pálidos, castelos e amantes que não deveriam estar de pé. O volume traz ainda poemas antigos sobre o assunto. O susto aqui é elegante e cresce devagar, ótimo para ler à noite, um conto de cada vez.",
  },
  L138: {
    gancho: "Bento amou a vizinha. Décadas depois, ainda está montando a acusação.",
    texto:
      "Velho e sozinho, Bento Santiago conta como se apaixonou por Capitu quando os dois eram adolescentes e a mãe dele queria fazê-lo padre. Ele desconfia dela, e o leitor aprende a desconfiar dele. A discussão já dura mais de cem anos, e você pode entrar nela com o seu palpite. Esta edição antiga de Machado de Assis traz introdução e notas.",
  },
  L139: {
    gancho: "Três amigos, trinta e poucos anos e a sensação de que a vida ficou para depois.",
    texto:
      "Tara insiste num namorado que só a coloca para baixo. Katherine tem a vida em ordem e o coração trancado. Fintan, o melhor amigo das duas, é o único feliz no amor, até uma notícia virar tudo do avesso. E ele tem alguns pedidos a fazer. Marian Keyes no que faz de melhor: diálogos afiados, amizade de verdade e um empurrão para parar de adiar.",
  },
  L140: {
    gancho: "Pedra, faca, rio e cana. João Cabral faz poesia com coisas que dá para pegar.",
    texto:
      "Esta antologia foi pensada para quem está começando a ler o poeta pernambucano João Cabral de Melo Neto. Ele dizia desconfiar da inspiração e construía cada poema como um pedreiro que levanta parede, sem enfeite, com palavras concretas. O resultado são versos secos, que ficam rondando a cabeça depois da leitura. É uma boa porta de entrada, com ou sem dever de escola.",
  },
  L141: {
    gancho: "Em Gilead, até ler é proibido para as mulheres. E Offred se lembra de quando podia.",
    texto:
      "Os Estados Unidos viraram uma ditadura religiosa, e as mulheres perderam emprego, dinheiro e até o próprio nome. Offred agora é uma aia: mora na casa de um Comandante com a única função de engravidar. Enquanto recorda a vida de antes, observa as frestas desse sistema. É uma leitura séria e inquietante, que assusta justamente porque tudo ali parece possível.",
  },
  L142: {
    gancho: "Nasceu em tuítes sinceros e virou companhia para cada dia do ano.",
    texto:
      "A cantora Demi Lovato usava o Twitter para falar de depressão, vício e recomeço, e juntou essas mensagens neste livro. Cada dia do ano traz uma citação, uma reflexão pessoal e uma meta para colocar em prática. Não precisa esperar janeiro: dá para começar em qualquer data. A leitura vai aos poucos, como uma conversa curta com quem também passou por fases difíceis.",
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
  L148: {
    gancho: "Tem poema que pede voz alta. Os de Solano Trindade pedem quase todos.",
    texto:
      "Solano Trindade, poeta negro e homem de teatro nascido no Recife em 1908, escreve sobre trabalho, fome, amor, orgulho negro e festa popular. Num de seus poemas famosos, o barulho do trem parece repetir que tem gente com fome. Experimente ler em voz alta, na sala ou para alguém: o ritmo aparece, e cada verso ganha corpo, raiva e alegria.",
  },
  L149: {
    gancho:
      "Nada de capa nem dentes afiados. Estes vampiros são maridos, esposas e velhos solitários.",
    texto:
      "Dalton Trevisan, conhecido como o Vampiro de Curitiba, reúne aqui 23 contos sobre gente comum, cheia de Joões e Marias. São cenas íntimas contadas em histórias curtíssimas, com frases cortadas e um humor cruel. Dá para ler um conto no ônibus e passar o resto do caminho remoendo. É um livro para adultos que gostam de pouca explicação e muito veneno.",
  },
  L150: {
    gancho: "Tem gente demais de olho na fortuna de Salma para deixá-la escolher o marido.",
    texto:
      "Em Beirute, um jovem conhece Salma, filha de um homem rico e bondoso, e o amor nasce no primeiro encontro. A fortuna da moça, porém, interessa a gente poderosa, e um religioso influente escolhe o marido dela. Em prosa poética, Gibran Khalil Gibran, autor de O Profeta, questiona as tradições que tratam a mulher como herança. É leitura delicada e intensa.",
  },
  L151: {
    gancho: "Ele entra de penetra na festa dos inimigos. A noite sai bem diferente do planejado.",
    texto:
      "Em Verona, duas famílias se odeiam, e Romeu aparece sem convite na festa da casa rival. Lá conhece Julieta. Em poucas horas os dois estão apaixonados e, em um dia, casados em segredo. Nesta edição de bolso escolar, da Objetivo, Shakespeare aparece em texto adaptado e apresentado por Isabel de Lorenzo. Há briga de rua, piada e uma pressa que surpreende.",
  },
  L152: {
    gancho:
      "Descartes resolveu duvidar de tudo, até do próprio corpo. Alguma coisa precisava sobrar.",
    texto:
      "Este volume da coleção Os Pensadores reúne textos do filósofo francês René Descartes, que viveu no século XVII. Ele põe em dúvida os sentidos, os professores e tudo o que parecia certo, até chegar à célebre conclusão: se estou pensando, existo. Escrita em primeira pessoa, quase como um relato, a filosofia vira um raciocínio que dá gosto acompanhar passo a passo.",
  },
  L153: {
    gancho: "Na amizade entre André e Teobaldo, um só dá e o outro só recebe.",
    texto:
      "Feio, calado e órfão, André ganha no colégio o apelido de Coruja. Seu único amigo é Teobaldo, rico, bonito e encantador. Os dois crescem, e o padrão da infância continua com eles vida adulta adentro. Aluísio Azevedo, autor de O Cortiço, observa a bondade e a vaidade no Rio do século XIX, num romance que faz pensar em certas amizades nossas.",
  },
  L154: {
    gancho: "Abandonada por falta de dote, Aurélia fica rica e resolve comprar o antigo noivo.",
    texto:
      "No Rio do século XIX, Fernando Seixas trocou a pobre Aurélia por um casamento mais vantajoso. Quando ela recebe uma herança inesperada, manda oferecer a ele, em segredo, uma fortuna para se casar. Fernando aceita sem saber quem é a noiva. O que vem depois é um acerto de contas dentro de casa, e José de Alencar faz cada conversa pegar fogo.",
  },
  L155: {
    gancho: "Lily Bloom morreu e descobriu que, do outro lado, ainda se paga aluguel.",
    texto:
      "Em edição em inglês, o romance de Will Self acompanha uma velha rabugenta e nada politicamente correta, que vive em Londres e está morrendo de câncer. Depois da morte, Lily passa a viver num bairro reservado aos mortos, com direito a burocracia. De lá, ela relembra a própria vida sem poupar ninguém. O humor é ácido, indicado para adultos que leem em inglês.",
  },
  L156: {
    gancho: "Ela queria as melhores notas da turma. O Talibã queria as meninas fora da escola.",
    texto:
      "No vale do Swat, no Paquistão, Malala Yousafzai brigava com os irmãos e estudava como tantas crianças. Tinha dez anos quando o Talibã tomou a região, e ela decidiu falar. Por isso sofreu um atentado, e mais tarde recebeu o Nobel da Paz. Nesta versão para jovens, escrita com Patricia McCormick, é a própria Malala quem conta, e a coragem dela comove.",
  },
  L157: {
    gancho: "O comandante tem mil histórias de alto-mar. Um vizinho acha que não viveu nenhuma.",
    texto:
      "Em 1929, Vasco Moscoso de Aragão se instala em Periperi, perto de Salvador, e encanta os moradores com tempestades enfrentadas e amores em cada porto. Chico Pacheco, aposentado e roído de inveja, fareja mentira e resolve investigar. O livro, também conhecido como Os Velhos Marinheiros, é Jorge Amado em tom de comédia, uma delícia para quem adora um bom contador de causos e uma boa fofoca.",
  },
  L158: {
    gancho: "Uma torre sem porta, sem escada e com uma trança muito comprida.",
    texto:
      "Uma bruxa tranca a menina Rapunzel lá no alto, e o único jeito de subir é se agarrar ao cabelo dela. Tudo segue igual até o dia em que quem chama lá embaixo é outra pessoa. Esta edição da Melhoramentos tem capa dura e uma imagem que muda conforme o ângulo. Boa pedida para ler junto com criança, antes de dormir.",
  },
  L159: {
    gancho:
      "O castelo veio com fantasma incluído. Os novos donos não ficaram nem um pouco impressionados.",
    texto:
      "Uma família americana se muda para um castelo inglês onde uma assombração arrasta correntes pelos corredores. Em vez de gritar, os moradores oferecem óleo para acabar com o barulho, e os gêmeos da casa tratam de preparar armadilhas. O coitado que devia assustar vira a vítima. Nesta versão curta do conto de Oscar Wilde, traduzida e adaptada por Rubem Braga, o arrepio perde feio para a risada.",
  },
  HQ001: {
    gancho: "A armadura nova está na capa. O preço dela começa a aparecer aqui dentro.",
    texto:
      "Tony Stark é um empresário implacável, até que o teste de uma armadura termina em explosão e leva seu melhor amigo. Depois vem a Hidra, uma organização terrorista que resolve atacar a empresa dele. Neste primeiro número, os heróis da Marvel recomeçam do zero em outra Terra, então dá para entrar sem saber nada do que veio antes.",
  },
  HQ002: {
    gancho: "Tirar a armadura seria ótimo, se Tony conseguisse sobreviver sem ela.",
    texto:
      "O empresário Tony Stark agora depende do traje de metal para continuar vivo, e logo de cara encara o Hulk, o gigante verde, que está com uma refém. Vem dele o apelido Homem de Ferro. É o começo de um herói que ainda está aprendendo a usar o próprio equipamento, com a pancadaria exagerada que os anos 90 adoravam desenhar.",
  },
  HQ005: {
    gancho: "Sem a armadura, o Homem de Ferro é só um homem no chão.",
    texto:
      "A organização terrorista Hidra manda atrás de Tony Stark um vilão que gira como furacão e corta como lâmina. O problema é que o milionário, acostumado a resolver tudo blindado, está sem seu traje de metal. Aqui a graça é ver o que sobra dele quando só restam a cabeça e o instinto. Dá uma aflição boa de acompanhar.",
  },
  HQ006: {
    gancho: "Metade dos Estados Unidos em perigo, e a saída se chama Hulk.",
    texto:
      "Um reator danificado ameaça meio país, e Tony Stark, o homem por trás do Homem de Ferro, precisa unir forças justamente com o Hulk. Quarteto Fantástico, Capitão América e Thor também entram na roda. Esta é a terceira de quatro partes de 'Revolução Industrial', espalhada por revistas diferentes, um prato cheio para quem curte ver heróis se esbarrando.",
  },
  HQ007: {
    gancho: "Dia de mostrar a casa nova para Thor. Do outro lado, alguém presta contas.",
    texto:
      "Tony Stark, o Homem de Ferro, agora é um dos Vingadores e faz as honras da sede da equipe para Thor. Bem longe dali, a chefe da Hidra, grupo terrorista inimigo de Tony, precisa explicar ao vilão Mandarim por que tentou matar o empresário. É um número de respiro, com aquele clima de que a tempestade está se armando.",
  },
  HQ008: {
    gancho: "A armadura que ataca Tony diz ter o nome de um velho amigo.",
    texto:
      "O inventor Tony Stark, que virou o Homem de Ferro, é atacado por outro traje de metal. Quem está ali dentro afirma ser o amigo que ele perdeu quando um teste deu errado. Como lutar contra alguém que talvez você queira abraçar? Um confronto que mexe com culpa e saudade, e deixa o leitor desconfiado a cada quadro.",
  },
  HQ012: {
    gancho: "Um devorador de mundos a caminho é visita que ninguém quer receber.",
    texto:
      "Galactus, gigante que se alimenta de planetas, vem em direção à Terra, e seus arautos já chegaram na frente. A situação é tão feia que até o Doutor Destino, vilão de carteirinha, entra na conta. Último número da revista do Homem de Ferro e terceira das quatro partes de 'Heróis Reunidos', com clima de tudo ou nada.",
  },
  HQ013: {
    gancho: "Loki caiu na Terra sem lembrar direito das coisas. Isso não vai prestar.",
    texto:
      "O deus nórdico da trapaça aparece por aqui com a memória embaralhada e tenta voltar para casa. Enquanto isso, um time novinho se forma: Capitão América, Feiticeira Escarlate, Visão e Gavião Arqueiro, com Thor chegando para somar. É a estreia dos Vingadores numa Terra paralela, onde os heróis recomeçam do zero, uma ótima chance de conhecer cada integrante.",
  },
  HQ014: {
    gancho: "Bruce Banner bate à porta do Quarteto Fantástico. Ou melhor, arromba.",
    texto:
      "De volta à forma humana, o cientista que vira o Hulk invade a sede dos quatro aventureiros para pedir socorro: há um reator prestes a destruir metade do país. Esta revista dos Vingadores traz a segunda parte de 'Revolução Industrial', história que passa por vários títulos. Tem urgência, gente desconfiada e pouco tempo para conversa.",
  },
  HQ015: {
    gancho: "Loki resolveu crescer na vida. Literalmente, até o tamanho de um prédio.",
    texto:
      "O deus da trapaça engole a energia de um reator e fica gigantesco. Sobra para os Vingadores, a maior equipe de heróis, reforçados por Homem-Formiga e Vespa, dar um jeito no grandalhão. Com um inimigo desse porte, qualquer ajuda conta, até a de quem tem nome de inseto. Ação em escala exagerada, boa de ler de um fôlego.",
  },
  HQ016: {
    gancho: "Ben Grimm marcou um encontro. O Super-Skrull não quis saber.",
    texto:
      "Alicia está esperando o Coisa, o grandalhão de pedra do Quarteto Fantástico, e ele se atrasa por um bom motivo: luta contra o Super-Skrull, inimigo que roubou o poder do Surfista Prateado. A história abre 'Revolução Industrial', aventura em quatro partes. Mistura romance atrapalhado com pancadaria cósmica, do jeito que esse grupo sabe fazer.",
  },
  HQ018: {
    gancho: "Um mutante de outro mundo cai aqui, e o Capitão nunca o viu.",
    texto:
      "Cable, viajante vindo de uma realidade diferente, vai parar nesta Terra e dá de cara com o Capitão América, o soldado do escudo, que não faz ideia de quem seja o visitante. Para piorar, inimigos invadem a base. É a parte final de 'Revolução Industrial', com aquela graça de ver dois durões tentando decidir se confiam um no outro.",
  },
  HQ019: {
    gancho: "Todos os heróis contra Galactus, e uma garota procurando os pais.",
    texto:
      "O gigante devorador de planetas chegou com seus arautos, e o Capitão América entra na batalha final ao lado de toda a turma. No meio da confusão, a jovem parceira dele volta à cidade natal atrás da família. Último número da revista e quarta parte de 'Heróis Reunidos', que equilibra o barulho cósmico com uma preocupação bem humana.",
  },
  HQ040: {
    gancho: "Acusado de assassinato, o policial resolve virar mais um suspeito mascarado.",
    texto:
      "Dick Grayson foi o primeiro Robin, o parceiro do Batman, e hoje atua como o herói Asa Noturna, além de trabalhar na polícia. Incriminado por uma morte, ele inventa uma terceira identidade, o Alvo, para limpar o nome numa cidade cheia de policiais corruptos. É uma história fechada, com cara de filme policial e boa para ler numa sentada.",
  },
  HQ043: {
    gancho: "Quando o pior vilão do universo pede socorro, é bom se preocupar.",
    texto:
      "Darkseid, o maior tirano do universo da DC, procura os heróis porque surgiu algo ainda pior do que ele. Superman, Batman e outros topam ajudar, com um olho na ameaça e outro no aliado. Escrita por Jim Starlin e desenhada por Mike Mignola, criador de Hellboy, esta edição encadernada traz a aventura completa, grandiosa e cheia de sombras.",
  },
  HQ044: {
    gancho: "Um pastor do Texas quer uma conversinha com Deus. E não é oração.",
    texto:
      "Leitura para adultos. Jesse Custer, pregador de uma cidadezinha, é possuído por uma entidade nascida de um anjo e um demônio e passa a ser obedecido por quem o escuta. Com Tulip, sua ex-namorada, e o irlandês Cassidy, sai à procura do Criador para tirar satisfação. Humor negro e violência sem freio nesta primeira parte de 'Viagem pro Texas'.",
  },
  HQ045: {
    gancho: "Deus largou o serviço. Alguém precisa ir atrás cobrar explicações.",
    texto:
      "Nesta segunda e última parte, para adultos, o pastor Jesse, que ganhou o dom de mandar e ser obedecido, roda pela estrada com a ex-namorada Tulip e o irlandês Cassidy em busca do Todo-Poderoso. No retrovisor vêm a polícia e um matador que não erra. Violenta, debochada e difícil de largar, do tipo que faz rir na hora errada.",
  },
  HQ046: {
    gancho: "Um anjo e uma mulher-demônio esperam um bebê. Adivinha quem eles procuram.",
    texto:
      "John Constantine é um mago trapaceiro de Londres, daqueles que resolvem problema sobrenatural na base da lábia. Desta vez o procura um casal impossível, e a gravidez colocou Céu e Inferno no encalço dos dois. Vertigo é uma revista para adultos, e 'Aliança proibida!' tem o sabor de um romance condenado contado num beco escuro.",
  },
  HQ047: {
    gancho: "Escapar da forca foi a parte fácil do dia de Jonah Hex.",
    texto:
      "Pistoleiro de rosto marcado, Hex se salva graças a um velho caçador de recompensas, e a dupla segue até uma cidade que exibe cadáveres de bandidos famosos para quem quiser ver. O detalhe é que alguns mortos se recusam a ficar quietos. Esta edição da revista Vertigo, para adultos, mistura faroeste poeirento com terror e um riso meio torto.",
  },
  HQ061: {
    gancho: "Uma picada no laboratório, e a vida de um estudante do Queens muda.",
    texto:
      "Na versão dos anos 2000, o jovem Peter Parker é mordido por uma aranha criada na empresa do pai do seu melhor amigo. A mesma revista reconta o começo dos X-Men, com Jean Grey recrutando mutantes adolescentes enquanto o governo constrói robôs para caçá-los. São cem páginas de estreia, feitas para quem nunca leu um gibi na vida.",
  },
  HQ062: {
    gancho: "Superforça é ótima. Difícil é explicar a carteira quebrada e a mão do valentão.",
    texto:
      "Peter Parker, garoto que acaba de ganhar poderes de aranha, descobre do pior jeito do que agora é capaz, bem no meio da escola. Do lado dos X-Men, jovens com dons de nascença perseguidos pelo governo, entra em cena Wolverine, capturado num aeroporto. Um número com vergonha alheia de um lado e garras do outro.",
  },
  HQ063: {
    gancho: "Fantasia improvisada, ringue de luta livre e um nome que pega.",
    texto:
      "Precisando de dinheiro, o adolescente Peter, que tem a força de uma aranha, entra num torneio e sai de lá chamado de Homem-Aranha. Na outra história, os X-Men, turma de jovens mutantes, enfrentam pela primeira vez a Irmandade de Magneto, mutante que lidera o lado oposto. É divertido ver um herói nascer pensando só no cachê.",
  },
  HQ064: {
    gancho: "A capa já avisa: tio Ben morre, e Ciclope vai embora.",
    texto:
      "Este é o momento em que Peter Parker, o Homem-Aranha iniciante, entende para que servem os poderes que ganhou. A perda do tio Ben muda tudo para o rapaz. Na outra história, um racha atinge os X-Men, equipe de jovens mutantes, quando Ciclope resolve desertar. Um número de coração apertado, daqueles que explicam por que esses heróis continuam queridos.",
  },
  HQ065: {
    gancho: "O garoto aranha agora tem um alvo: o homem que matou seu tio.",
    texto:
      "Ainda adolescente, Peter Parker troca a dúvida pela caçada e vai atrás do assassino, em 'Caçada a um assassino!'. Nas mesmas páginas, os X-Men, jovens nascidos com poderes, lidam com a suspeita de 'Um traidor entre nós!'. É o primeiro número de Marvel Millennium na fase da editora Panini, com raiva, desconfiança e vontade de virar a página.",
  },
  HQ066: {
    gancho: "A revista é do Homem-Aranha, mas quem manda na capa são os Supremos.",
    texto:
      "Os Supremos são os Vingadores de um universo mais moderno, o Millennium, e trabalham para o governo. A ordem agora é resgatar reféns no Iraque, e a missão racha a equipe: Thor, um dos integrantes, é contra. Para piorar, um segredo sobre um deles vai parar na imprensa. É gibi de super-herói metido em política, bom de acompanhar torcendo e discordando.",
  },
  HQ067: {
    gancho: "Dois clones de Peter Parker e um menino refém no meio do caminho.",
    texto:
      "Ben Reilly é uma cópia genética do Homem-Aranha, e esta minissérie revela por onde ele andou nos anos em que sumiu. No terceiro e último capítulo, ele cruza com Kaine, outro clone, que vivia em seu encalço, durante uma operação criminosa. Com roteiro de DeMatteis e arte de Romita Jr., tem tensão e cheiro de história policial.",
  },
  HQ068: {
    gancho: "Há um Homem-Aranha matando traficantes, e Peter Parker estava em casa.",
    texto:
      "Peter, o verdadeiro dono da máscara de aranha, fica ao lado de Mary Jane enquanto alguém vestido como ele espalha mortes entre criminosos. Para quem vê de fora, o culpado é o herói, e o Justiceiro, vigilante armado que não costuma perdoar, entra na caçada. É a primeira de duas partes, um suspense de identidade trocada com disco holográfico do Aranha colado na capa.",
  },
  HQ069: {
    gancho: "Dois Homens-Aranha diante do Justiceiro. Ele não perde tempo escolhendo.",
    texto:
      "Um assassino anda usando a roupa do Homem-Aranha, e o herói de verdade precisa agarrá-lo para limpar o próprio nome. No meio da perseguição chega o Justiceiro, vigilante que resolve as coisas a bala, vê a dupla de mascarados e atira em ambos. Esta segunda parte encerra a minissérie 'Vingança', com ação tensa. Na capa escura, um homem caído tenta alcançar a arma.",
  },
  HQ070: {
    gancho: "Nova York, 1939: um fotógrafo vê o impossível andando pela calçada.",
    texto:
      "Phil Sheldon é um jovem repórter fotográfico quando surgem os primeiros seres com poderes, entre eles o Tocha Humana original, um homem em chamas. Em vez de vestir capa, você acompanha a era dos heróis pelos olhos de quem só pode olhar. A arte pintada de Alex Ross parece fotografia, e o espanto chega junto. Primeira de quatro partes.",
  },
  HQ072: {
    gancho: "Como é ver o fim do mundo chegando, parado na calçada?",
    texto:
      "Nos anos 60, o fotógrafo Phil Sheldon vê Nova York desconfiar dos seus heróis, até que o céu muda: Galactus, um gigante, chegou para consumir o planeta. Tudo é visto por um homem comum, sem poder nenhum para ajudar. As pinturas de Alex Ross dão peso de foto antiga a cada cena. Terceira parte de 'Marvels', para sentir-se pequeno.",
  },
  HQ073: {
    gancho: "O único capaz de vencer o tirano do futuro é o próprio tirano.",
    texto:
      "Depois das bombas, uma cidade vive sob o Maestro, que é ninguém menos que o Hulk envelhecido, esperto e cruel. Quem resiste a ele decide buscar no passado o gigante verde que conhecemos, ainda capaz de enfrentá-lo. Nesta primeira de duas partes, a pergunta incomoda: no que uma pessoa pode se transformar com tempo e poder de sobra?",
  },
  HQ074: {
    gancho: "Brigar consigo mesmo é duro quando o outro já sabe seus golpes.",
    texto:
      "Na parte final de 'Futuro Imperfeito', o Hulk encara o Maestro, versão velha e tirânica dele, que governa uma cidade no futuro. O adversário já viveu tudo o que o visitante ainda vai fazer, e debocha disso. Força bruta sozinha parece pouco contra quem conhece cada passo. Um duelo que deixa um gosto amargo e muita curiosidade.",
  },
  HQ075: {
    gancho: "Tony Stark leva um fora e vai esfriar a cabeça de armadura.",
    texto:
      "O dia do inventor começa numa feira, onde ele apresenta uma tecnologia nova. Depois da rejeição, veste o traje do Homem de Ferro para esquecer e acaba atacado por um inimigo de chicote no meio de uma tempestade. A revista é grossa e ainda traz Justiceiro, Vingadores Eternamente, Thor, Quarteto Fantástico, Thunderbolts e Hulk, para ler sem pressa num fim de semana.",
  },
  HQ076: {
    gancho: "De dia ele advoga para o rapaz. Depois, encara quem o quer morto.",
    texto:
      "O Justiceiro, vigilante que declarou guerra a uma família da máfia, está com o filho da chefe na mira. Quem aparece para impedir o tiro é o Demolidor, herói que de dia advoga justamente para o garoto. Antes de trocar golpes, os dois conversam: lei contra bala, cada um com seus motivos. O número traz ainda Thor, Hulk, Homem de Ferro e outros.",
  },
  HQ077: {
    gancho: "O Coisa já apanhou muito do Hulk. Desta vez, quer um plano.",
    texto:
      "O grandalhão de pedra do Quarteto Fantástico repassa na memória as surras trocadas com o gigante verde e procura um jeito de vencer alguém que fica mais forte a cada irritação. Enquanto isso, um fabricante de bebida clandestina topa com o Hulk escondido numa mina. Justiceiro, Homem de Ferro, Thor e a volta do Demolidor completam a edição. Pancadaria de sobra.",
  },
  HQ078: {
    gancho: "De joelhos, o Capitão América encara um monumento aos Vingadores mortos.",
    texto:
      "A imagem da capa abre o apetite para Vingadores Eternamente: integrantes da equipe, arrancados de épocas diferentes, lutam juntos numa guerra que atravessa o tempo e envolve o vilão Kang, o Conquistador. Dois deles ainda precisam escapar de uma linha do tempo que está sendo apagada. Demolidor, Thor, Homem de Ferro, Hulk e Justiceiro também têm espaço nas páginas.",
  },
  HQ079: {
    gancho: "Sete nomes na capa: dá para trocar de herói sem trocar de revista.",
    texto:
      "Na frente, o Capitão América, herói de escudo em punho, aparece com um joelho no chão, entre destroços, desviando feixes de energia. Por dentro, ele divide o volume com Demolidor, Thor, Homem de Ferro, Hulk, Justiceiro e a série Vingadores Eternamente. Serve bem a quem ainda não escolheu um favorito e quer experimentar vários estilos de aventura numa sentada só.",
  },
  HQ080: {
    gancho: "Como vencer um herói cego? Eco acha que já descobriu.",
    texto:
      "Lutadora surda, capaz de copiar qualquer golpe que vê, ela acredita que o Demolidor matou seu pai. O herói percebe o mundo pelos sentidos aguçados, e Eco marca a revanche justamente num lugar onde eles não ajudam. A capa em aquarela já vale uma olhada demorada, e a revista ainda traz histórias de Thor e dos Vingadores. Duelo com peso pessoal.",
  },
  HQ081: {
    gancho: "Thor arranjou uma fã poderosa, e ela sabe quem ele é quando não está sendo deus.",
    texto:
      "Tarene quer que o deus do trovão a coloque à prova, e conhece a identidade humana que ele usa entre nós. Os dois nem imaginam que um repórter misterioso os observa. Longe dali, trolls famintos preparam guerra contra Asgard, o reino de Thor. Capitão América, Vingadores e Homem de Ferro também estão na edição, boa pedida se você gosta de mitologia misturada com super-herói.",
  },
  HQ082: {
    gancho: "Tony Stark construiu uma armadura. Ela passou a pensar sozinha e não gostou dele.",
    texto:
      "O criador do Homem de Ferro vê uma de suas próprias máquinas ganhar consciência e virar inimiga. A capa mostra a dimensão da encrenca: uma armadura atravessa o peito da outra com a mão. A premissa lembra Frankenstein, trocando o laboratório antigo por tecnologia de ponta. Thor, Vingadores e Capitão América completam a revista, que rende uma leitura com um arrepio de ficção científica.",
  },
  HQ083: {
    gancho: "Registre-se e mostre o rosto, ou vire caçado. Escolha seu lado.",
    texto:
      "Uma nova lei obriga todo super-herói a se cadastrar e revelar a identidade. O Capitão América, soldado do escudo, lidera os que se recusam; o Homem de Ferro, gênio de armadura, comanda os que obedecem. Amigos passam a se enfrentar e a perseguição começa. Neste segundo de sete números, é difícil não tomar partido e discutir com a revista.",
  },
  HQ084: {
    gancho: "Uma lei para registrar super-heróis, e a raiva sobra para o Tocha Humana.",
    texto:
      "Na Guerra Civil, quem tem poderes passa a ser obrigado a se cadastrar, e a revolta popular explode. O Tocha, integrante esquentado do Quarteto Fantástico, é espancado na rua e entra em coma. A família se reveza no hospital, enquanto Sue e Reed, o casal da equipe, brigam para decidir de quem é a culpa. Uma história de heróis com dor bem humana.",
  },
  HQ085: {
    gancho: "Casamento de heróis em plena guerra: imagine montar a lista de convidados.",
    texto:
      "Pantera Negra e Tempestade, dois heróis de peso, resolvem se casar e chamam todo mundo. Isso inclui os dois lados do conflito que anda dividindo os mascarados, o que põe Homem de Ferro e Capitão América na mesma festa. O subtítulo promete cessar-fogo, mas convidado ressentido é sempre um risco. Dá vontade de ler só para ver como cada um se comporta.",
  },
  HQ089: {
    gancho: "O Homem de Ferro pousa de punho no chão, e o chão não aguenta.",
    texto:
      "A capa já chega com impacto: o herói de armadura aterrissa e abre rachaduras ao redor. Este Especial é um volume grosso, de 132 páginas, uma escolha certeira para quem conheceu o personagem nos filmes e agora quer passar mais tempo com ele no papel. Daqueles gibis para separar uma tarde, ajeitar a almofada e ler com calma.",
  },
  HQ090: {
    gancho: "Uma nuvem vermelha mata quem respira. Os Vingadores resolvem entrar nela.",
    texto:
      "A nuvem aparece na Dakota do Sul. Os militares avisam para não ir, mas a equipe de heróis veste trajes de proteção e avança. Por trás da ameaça está um vilão, o Caveira Vermelha. A capa não alivia: o Homem de Ferro segura nos braços um esqueleto vestido com o uniforme do Capitão América. É aventura com clima de desastre, boa para ver heróis em apuros.",
  },
  HQ091: {
    gancho: "Meio planeta sumiu, Nova York pirou, e o Hulk só procura Betty.",
    texto:
      "Metade da população da Terra desaparece de repente, e a cidade vira uma bagunça que diverte um ser apaixonado por violência. É nesse cenário que o gigante verde volta do espaço, com uma única pergunta na cabeça: onde está sua esposa? Quem imagina o Hulk apenas quebrando coisas encontra aqui um grandalhão preocupado com quem ama, enquanto o mundo anda de pernas para o ar.",
  },
  HQ092: {
    gancho: "Colossus voltou, e a primeira tarefa é caçar o próprio professor.",
    texto:
      "O X-Man de pele de aço está com a mente controlada por um vilão. Seu alvo é o Professor Xavier, fundador da equipe de mutantes, perseguido entre as ruínas da antiga escola. Pedir ajuda aos amigos não adianta muito, porque quase todos também foram dominados. É uma caçada aflitiva, daquelas em que o perigo tem o rosto de alguém querido.",
  },
  HQ093: {
    gancho: "Temporada de caça aos mutantes, com cem páginas para eles se defenderem.",
    texto:
      "Os X-Men, heróis que nasceram com poderes, ocupam sozinhos este número. Na capa, Ciclope dispara pela viseira, e estão com ele Tempestade e o Professor Xavier, mentor do grupo, no meio de um temporal com redemoinho. O título avisa que ninguém terá sossego. Um bom volume para quem quer uma dose generosa de mutantes, sem dividir atenção com outras equipes.",
  },
  HQ094: {
    gancho: "Cem anos depois de Peter Parker, outra pessoa veste a máscara de Homem-Aranha.",
    texto:
      "Em 2099, cinco adolescentes num carro voador veem a polícia particular caçar um mascarado, que despenca sobre um policial e foge. Ele é Miguel O'Hara, cientista da Alchemax, a corporação que manda em quase tudo em Nova York. Este primeiro número começa a contar como um sujeito com chefe, irmão e noiva acabou assim. Ótimo ponto de partida. A capa deste exemplar está solta e vai junto: a foto mostra a primeira página.",
  },
  HQ095: {
    gancho: "Um complexo abandonado no deserto vira abrigo de quem não cabe em lugar nenhum.",
    texto:
      "Neste primeiro número, o andarilho Tim chega a um canto esquecido de Nevada, em 2099, onde um homem chamado Xian está reunindo mutantes e outros desgarrados. Parte do grupo resolve soltar um mutante com asas, preso num cassino. O dono da casa não é do tipo que perdoa. Bom lugar para começar a conhecer esses X-Men do futuro.",
  },
  HQ096: {
    gancho: "A capa já avisa: um deles não volta. E cerca a frase de rostos.",
    texto:
      "Xian, o líder dos X-Men de 2099, foi levado para Las Vegas, e dois integrantes do grupo viraram prisioneiros num cassino. Quem ficou de fora não pretende esperar sentado: o jeito é invadir a cidade. É daqueles gibis que a gente lê olhando de um personagem para outro, tentando adivinhar quem corre mais perigo.",
  },
  HQ098: {
    gancho: "Os mutantes saem atrás de um amigo e dão de cara com um deus nórdico.",
    texto:
      "Nos X-Men de 2099, gente com poderes nascidos de mutação, a busca por um companheiro leva a turma até Nova York. As pistas apontam para o alto, para uma cidade flutuante cujo porteiro se apresenta como Heimdall. A saga cruza com os números 14 e 15 de Homem-Aranha 2099 e mistura mito antigo com cenário de ficção científica.",
  },
  HQ099: {
    gancho: "Xian anda vendo um fantasma estranho: ele mesmo, só que mais jovem.",
    texto:
      "Enquanto as visões perseguem o líder destes mutantes do futuro, o grupo capta mensagens de uma mulher que talvez tenha pertencido a uma rede que escondia mutantes em fuga. Seguir o sinal parece boa ideia, até surgirem no caminho os Degenerados, também mutantes, de corpo deformado. Tem mistério, estrada e uma pitada de esquisitice das boas.",
  },
  HQ100: {
    gancho: "No meio da pancadaria, alguém grita para parar. O barulho pode chamar coisa pior.",
    texto:
      "X-Men e Degenerados, dois bandos de mutantes de 2099, estão se estranhando quando chega o aviso. E há outro problema: a pele de metal de Metálico saiu de controle, e Xian, à frente dos X-Men, tenta curá-lo. A edição traz mais páginas e a estreia do Motoqueiro Fantasma 2099, um esqueleto envolto em energia verde.",
  },
  HQ101: {
    gancho: "Foram investigar um anjo no Novo México e acharam um mestre dado como morto.",
    texto:
      "Tudo começa com o pedido de socorro de uma integrante dos X-Men de 2099, mandada para apurar a tal aparição. Quando o grupo chega, o suposto falecido está muito bem, comanda outros X-Men e quer todos do seu lado. O título fala no lado negro de Xian, o líder da turma, e a curiosidade faz o resto.",
  },
  HQ102: {
    gancho: "'O sonho acabou', diz o líder dos X-Men. E vai embora sozinho.",
    texto:
      "Xian juntou mutantes sem rumo no futuro de 2099, e agora larga tudo. Tim não aceita e vai atrás, os dois em motos roubadas, enquanto o resto da equipe fica sem saber o que fazer. A capa destaca uma figura chamada Lunática e um herói com energia nos punhos. Um número de estrada, bom para acompanhar um líder em crise.",
  },
  HQ103: {
    gancho: "Lunática foge dos rastreadores e acaba no banco de carona de dois X-Men.",
    texto:
      "Ela escapa dos homens do Teatro da Dor e acaba na companhia de Tim e Xian, dois X-Men de 2099. Xian, o líder que anda à deriva, segue o rastro de um tal Condutor, figura de máscara dourada que estampa a capa. Perseguição de um lado, enigma do outro: dá vontade de virar as páginas depressa.",
  },
  HQ104: {
    gancho: "Ela não quer voltar a ser escrava. Um dos protetores não suporta o outro.",
    texto:
      "Lunática precisa que Tim e Sucata, da equipe de mutantes de 2099, cuidem dela. O problema é que Tim não perdoa o colega. No meio desse clima azedo, Xian leva todo mundo ao Arizona, onde fica a base do Condutor. O Condutor, Metálico e Haiku são os nomes em destaque num número cheio de tensão entre companheiros.",
  },
  HQ105: {
    gancho:
      "A ideia é guardar mutantes em computadores até o mundo parar de odiá-los. Você toparia?",
    texto:
      "É essa a proposta do Condutor aos X-Men de 2099, heróis de um tempo que ainda persegue quem nasce diferente. A conversa já renderia muito debate, mas Brimstone Love, do Teatro da Dor, invade a base atrás da fugitiva Lunática e não pede licença. Um gibi para ler e depois ficar se perguntando o que você escolheria. Este exemplar está sem a capa: a foto mostra a primeira página.",
  },
  HQ106: {
    gancho: "Rosa está grávida, e o ex violento dela resolveu aparecer.",
    texto:
      "Longe do restante da turma, o mutante Metálico, dono de uma pele de metal, está cuidando da futura mãe quando a visita indesejada surge. Enquanto isso, os X-Men de 2099 ficaram sem quem os guiava, e Tim propõe montar a equipe de novo. Duas frentes na mesma edição, uma bem íntima e outra sobre recomeço.",
  },
  HQ107: {
    gancho: "Puseram um aparelho na cabeça do trapaceiro. Saiu dali um monstro verde.",
    texto:
      "O azarado foi pego num cassino de Las Vegas, num 2099 em que trapacear pode custar muito caro. Em outra parte da revista dos X-Men, os mutantes do futuro, uma integrante do grupo volta à cidade natal para enterrar o pai. A mistura de bizarrice barulhenta com despedida em família deixa a leitura bem variada.",
  },
  HQ108: {
    gancho: "Armadura nova, capa vermelha e uma dúvida: será mesmo o Doutor Destino?",
    texto:
      "A pergunta vem estampada na frente deste número dos X-Men 2099, a revista dos mutantes do futuro. O famoso vilão de armadura ressurge num século que não é o dele, e fica a suspeita sobre quem está ali por baixo. É um enigma de identidade dos bons, daqueles que pedem um palpite antes de abrir a revista.",
  },
  HQ109: {
    gancho: "Para ter o irmão de volta, ela precisa de um prisioneiro que outros não entregam.",
    texto:
      "Os Radicais Livres, um bando de mutantes, levaram o irmão de uma das X-Men de 2099. A líder deles aceita trocar, só que pede alguém que está nas mãos de outra turma, sem a menor disposição para negociar. É um nó difícil de desatar: conversa pouco adianta e cada lado puxa para o seu.",
  },
  HQ110: {
    gancho: "Briga entre irmãos é comum. Transformar o seu num monstro azul, nem tanto.",
    texto:
      "Foi o que fez a dona de um cassino em Las Vegas: agora ela controla a criatura e a solta contra Halloween Jack, o novo mandachuva da cidade. No mundo de 2099, o mesmo dos mutantes X-Men, desavença de família se resolve derrubando prédio. Diversão barulhenta, com pancadaria das grandes.",
  },
  HQ111: {
    gancho:
      "O Doutor Destino resolveu mudar de cargo: agora se declara presidente dos Estados Unidos.",
    texto:
      "O vilão parte para tomar o país inteiro, e a capa mostra sua máscara pairando no céu sobre os tanques. Em Las Vegas, Halloween Jack recebe a notícia de cara feia. Para os mutantes de 2099, que já tinham problemas de sobra, o começo dessa invasão muda o jogo. Dá aquela vontade de saber quem vai encarar.",
  },
  HQ112: {
    gancho: "O Justiceiro, logo ele, arrumou emprego no governo.",
    texto:
      "Em 2099, o Doutor Destino ocupa a presidência, e o vigilante Jake Gallows passa a trabalhar como agente da SHIELD, a agência de espionagem do governo. Na capa, ele aparece armado diante do símbolo da organização. A revista dos X-Men abre espaço para esse convidado de poucos sorrisos. Ver um justiceiro batendo ponto já desperta a curiosidade.",
  },
  HQ113: {
    gancho: "Numa cidadezinha, gerações aprenderam a matar quem mostrasse algum poder.",
    texto:
      "Quem ensinou foi um robô caçador de mutantes, avariado, que convenceu os moradores. Shakti, uma das X-Men de 2099, chega até lá guiada por sonhos de morte, o que já não é bom sinal para alguém como ela. Com capa pintada em tons de vermelho, o número tem jeito de história de terror no interior.",
  },
  HQ114: {
    gancho: "Sucata disse não à SHIELD. Aí contaram que ele seria a lei.",
    texto:
      "O presidente Destino recupera o mutante, que estava destruído, e faz o convite para a SHIELD, a agência de espionagem do governo. Na capa, Sucata já aparece de uniforme. Ao mesmo tempo, três colegas dos X-Men de 2099 se infiltram no território do Teatro da Dor. Poder, tentação e uma missão arriscada dividem as páginas e prendem a atenção.",
  },
  HQ115: {
    gancho: "O castigo no Teatro da Dor é reviver o pior dia da sua vida.",
    texto:
      "Há X-Men presos lá dentro, ligados a aparelhos que trazem de volta tudo o que eles gostariam de esquecer. Do lado de fora, os companheiros tentam alcançá-los. Estes mutantes de 2099 já apanharam bastante, mas aqui o golpe vem da própria memória. Um número mais sombrio, ótimo para conhecer o lado frágil dos heróis.",
  },
  HQ116: {
    gancho: "Acordar no meio do caos já é ruim. Pior é topar com três irmãs suspeitas.",
    texto:
      "Uma bomba faz o mundo tremer, e os prisioneiros aproveitam a bagunça para tentar fugir. Tim e Lunática, ligados aos X-Men de 2099, abrem os olhos nessa confusão e logo ganham companhia nada confiável. O título ainda provoca: quem voltou dos mortos? Leitura agitada, em que ninguém sabe em quem acreditar.",
  },
  HQ117: {
    gancho: "Lunática sai sozinha atrás de Tim, que caiu nas mãos dos Mortos-vivos.",
    texto:
      "É uma busca sem reforços pelo 2099 dos mutantes X-Men, contra um grupo com um nome que não convida ninguém a chegar perto. A própria capa anuncia o fim da saga Após Destino, traz também Apocalipse 2099 e promete despedidas de peso. Muita coisa em jogo numa revista só.",
  },
  HQ118: {
    gancho: "Apagaram as luzes da cidade dos mutantes, e há um velho amigo entre os culpados.",
    texto:
      "Halo City, o lar dos mutantes de 2099, está no escuro porque os Mortos-vivos desligaram a usina. O que torna tudo mais espinhoso é reconhecer entre eles alguém que já foi próximo. Na capa, um herói de punhos erguidos brilha em energia verde. A lealdade da turma vai ser posta à prova.",
  },
  HQ119: {
    gancho: "Um monte de caras novas, e o Coisa espiando lá no fundo.",
    texto:
      "A capa deste número dos X-Men 2099, os heróis mutantes do futuro, promete que o amanhã traz novos heróis e reúne rostos que ainda não tinham vez ali, com o grandalhão do Quarteto Fantástico atrás. Tem cara de virada de fase, um bom momento para pegar o bonde e fazer amizade com personagens recém-chegados.",
  },
  HQ120: {
    gancho: "Jovens mutantes num abrigo vigiado por freiras armadas. Um deles pode ser o messias.",
    texto:
      "O aviso partiu do presidente Destino: da nova geração vai surgir um salvador para os mutantes. Cabe a Shakti, dos X-Men de 2099, juntar os candidatos num refúgio em Halo City. Imagine tomar conta dessa turma sem saber qual é o especial. A graça está em observar cada novato e apostar no seu favorito.",
  },
  HQ121: {
    gancho: "Antes dos X-Men, Xian andou com uma turma que não era de santos.",
    texto:
      "Agora a conta chegou: um assassino decidiu cobrar os crimes daquela época, e o líder dos mutantes de 2099 se oferece como isca. O passado que ele preferia deixar quieto volta com tudo. É um número com clima de acerto de contas, para quem se interessa por herói que nem sempre foi exemplo.",
  },
  HQ122: {
    gancho: "De um dia para o outro, o bebê de Rosa amanheceu adulto.",
    texto:
      "Como se o susto de Rosa, a mãe, fosse pouco, aparece um estranho dizendo ser o criador do rapaz. Lá fora, tempestades castigam Halo City, a cidade dos mutantes de 2099, e o mar não para de subir. A capa mostra Xian, dos X-Men, ajoelhado na água com alguém nos braços, imagem que já deixa o coração apertado.",
  },
  HQ123: {
    gancho: "Último número, mar subindo e os heróis amarrados a um barco.",
    texto:
      "Os X-Men de 2099 partiram para cima dos responsáveis pela inundação e levaram a pior. Com a equipe sem poder se mexer, sobra para Shakti correr atrás de ajuda. O título não faz por menos e anuncia o fim do mundo. É a despedida da revista, com aquele gosto de querer saber como a turma sai de cena.",
  },
  HQ124: {
    gancho: "Chegar em casa com poderes de aranha pede uma boa conversa. Sorte que Lyla escuta.",
    texto:
      "Miguel O'Hara, geneticista de uma Nova York futurista, volta ao apartamento e conta a Lyla, sua assistente holográfica, o que aconteceu com ele. Enquanto isso, a Alchemax, empresa onde trabalha, solta um ciborgue para caçar o tal Homem-Aranha. A capa ainda anuncia a estreia do Justiceiro 2099, um policial que perdeu a família. Muita novidade para um segundo número.",
  },
  HQ125: {
    gancho: "Salvar a namorada do irmão já é difícil. Debaixo de tiros, então, nem se fala.",
    texto:
      "Na capa deste terceiro número, chamado 'Fuzilado!', o Aranha de 2099 salta enquanto a polícia particular abre fogo. Miguel, o homem sob a máscara, tenta salvar Kasey Nash, que namora o irmão dele. No caminho há um assassino mestre em artes marciais, e os policiais correm para o mesmo lugar. Gibi para ler sem piscar.",
  },
  HQ126: {
    gancho: "Os ricos fingem que o andar de baixo não existe. Miguel acaba de cair nele.",
    texto:
      "Na Nova York de 2099, quem tem dinheiro mora no alto e o resto se vira no Submundo. É ali que Miguel O'Hara, o Homem-Aranha desta época, vai parar, ferido, desorientado e sem conseguir subir de volta. Mal chega, vê dois sujeitos atacando uma mãe e a criança. A graça é ver o herói perdido num território que não conhece.",
  },
  HQ127: {
    gancho: "No Submundo, quem encontra o Homem-Aranha desmaiado é um chefe de gangue com asas.",
    texto:
      "O nome dele é Abutre, as asas são de metal, e Miguel O'Hara, o Aranha do ano 2099, acorda nas mãos dessa figura na parte pobre da cidade. Lá em cima, o irmão Gabriel e a noiva Dana procuram por ele sem saber onde se meteu. A leitura dá aquela aflição boa de herói encurralado, com um duelo a caminho.",
  },
  HQ128: {
    gancho: "Miguel só queria ir para casa. Aí descobriu que virou deus para um monte de gente.",
    texto:
      "De repente, Nova York de 2099 se enche de fãs fantasiados de Homem-Aranha, que adoram o herói como divindade. A polícia começa a prender os imitadores, e o verdadeiro, que já tem problemas de sobra tentando não ser preso, quer que aquilo pare. É uma história curiosa sobre a fama que ninguém pediu e o estrago que ela faz.",
  },
  HQ129: {
    gancho: "Depois de enterrar três pessoas da família, Jake Gallows tem contas a acertar.",
    texto:
      "Aqui a revista do Homem-Aranha 2099 abre espaço para o Justiceiro daquele futuro, na capa com uma arma em cada mão. Gallows se despede da mãe, do irmão e da cunhada e volta a enfrentar o assassino deles, protegido por uma armadura à prova de tiros. O tom é bem mais pesado, para quem gosta de histórias sombrias.",
  },
  HQ130: {
    gancho: "Um jovem pichador apanha de dois policiais. O Homem-Aranha resolve se meter.",
    texto:
      "Só que um dos agentes veste uma armadura que voa e dispara mísseis, e a boa ação vira uma briga feia em plena Nova York de 2099. Bem embaixo da confusão, Gabriel se encontra com Dana, a noiva de Miguel O'Hara, o cientista por trás da máscara de aranha. É ação barulhenta com um pé na vida particular, e as páginas passam depressa.",
  },
  HQ131: {
    gancho: "Derrotado, sem armadura e dado como morto. O Doutor Destino ainda não terminou.",
    texto:
      "Desta vez um vilão ocupa o papel principal na revista do Homem-Aranha 2099. Victor von Doom, o Doutor Destino, reaparece nas ruínas do próprio castelo, na Latvéria, país que agora tem outro dono. O atual mandachuva, um ciborgue, leva a melhor no confronto. Acompanhar esse sujeito planejando a volta por cima tem um sabor especial.",
  },
  HQ134: {
    gancho:
      "Miguel leva para casa um desconhecido ferido, sem memória e muito curioso sobre 2099.",
    texto:
      "O estranho ajudou o Homem-Aranha daquele século a escapar da Alchemax, corporação onde Miguel é geneticista, e agora quer conhecer o mundo lá fora. Em paralelo, Gabriel, irmão do herói, desce ao Submundo, a parte pobre da cidade, para visitar a namorada Kasey, que não está bem. Número que desperta curiosidade pelos dois lados.",
  },
  HQ135: {
    gancho: "Tem herói que sonha com aplausos. Miguel fica sem graça quando o chamam de santo.",
    texto:
      "Lá no Submundo, a metade esquecida da Nova York de 2099, o Homem-Aranha encara uma gangue e ganha uma devoção que o incomoda muito. Enquanto isso, na poderosa Alchemax, um cientista esbarra num projeto secreto e acaba sequestrado. Chamado de 'Os deuses estão chegando!', o número deixa um friozinho de que vem coisa grande por aí.",
  },
  HQ136: {
    gancho: "Thor aparece, gosta da noiva de Miguel e atira o rapaz pela janela.",
    texto:
      "Sobre uma cidade flutuante surgem Thor e Heimdall, prometendo proteger a humanidade do fim do mundo. Miguel O'Hara, que em 2099 age escondido como Homem-Aranha, está ali com a noiva, Dana, e não acredita nem um pouco que sejam deuses. Começa assim 'A volta dos deuses', com espanto, ciúme e boas razões para desconfiar de visitante bonzinho demais.",
  },
  HQ137: {
    gancho: "Pendurado numa corda sobre uma gangue: como o Homem-Aranha foi parar ali?",
    texto:
      "É o que Miguel, o herói de 2099, vai relembrando, a começar pela batalha na cidade flutuante onde surgiram figuras que se diziam divinas. A capa já entrega que esses deuses nórdicos são falsos, promete um duelo com eles e ainda um resgate no Submundo, o bairro pobre lá embaixo. Fecho movimentado para 'A volta dos deuses'.",
  },
  HQ138: {
    gancho: "Sem aquecimento: a primeira página já joga o Homem-Aranha no meio da pancadaria.",
    texto:
      "O herói de 2099, cientista na vida civil, está cercado por um bando, e um dos atacantes solta energia pelas mãos. No meio disso, a conversa fala de pesquisadores que estudam DNA para curar doenças. A história se chama 'Controle Remoto', título que deixa a pergunta no ar: quem está no comando? Boa pedida se você quer ação logo de saída. Este exemplar está sem a capa: a foto mostra a primeira página.",
  },
  HQ139: {
    gancho: "Vinte e dois minutos para achar o irmão dentro de um computador.",
    texto:
      "Lyla, a assistente virtual de Miguel O'Hara, o Homem-Aranha de 2099, entra em pane e manda drones contra ele e a noiva, Dana. Não para aí: Nova York inteira entra em curto, e Gabriel, o irmão, fica preso na realidade virtual. O jeito é ir buscá-lo no ciberespaço, de patins e capacete. Aventura corrida, com o relógio apertando.",
  },
  HQ140: {
    gancho: "Um homem salta de um arranha-céu, certo de que o herói vai pegá-lo.",
    texto:
      "Kenny está sem emprego, com o casamento em crise, e admira demais o Homem-Aranha que surgiu na Nova York de 2099. Durante a queda, ele relembra o que vinha dando errado em casa e o dia em que cruzou com o mascarado. É uma história séria e humana, sobre o peso que alguém pode colocar num herói.",
  },
  HQ141: {
    gancho: "Óculos redondos, garras de metal e um Justiceiro caindo bem em cima.",
    texto:
      "Desta vez quem toma a frente na revista do Aranha é Jake Gallows, ex-policial que age como o Justiceiro num 2099 em que a segurança tem dono e preço. A capa promete um duelo com o vilão chamado Inimigo Público, e Jake tem um jeito próprio de fazer justiça, sem esperar por ninguém. Indicado para quem curte heróis de cara amarrada.",
  },
  HQ142: {
    gancho: "O chefão da Alchemax tem um problema novo: a mãe do Homem-Aranha.",
    texto:
      "Conchata não pretende esperar que o filho resolva tudo e decide enfrentar por conta própria Tyler Stone, que dirige a Alchemax, a corporação que manda em quase tudo. Enquanto isso, Miguel O'Hara, cientista que usa a máscara de aranha em 2099, volta a ser atacado por um ciborgue caçador de recompensas. A revista comemora vinte edições mostrando que, nessa família, gente perigosa não falta do lado dos mocinhos.",
  },
  HQ143: {
    gancho: "Enrolado na própria teia, o herói ainda tenta digerir um segredo de família.",
    texto:
      "Miguel O'Hara, o Aranha do ano 2099, descobriu algo sobre os seus que o deixou sem chão, e agora precisa juntar os pedaços. Longe dali, a cidade independente de Nightshade recebe um aviso: a Alchemax, corporação para a qual ele trabalha, pode atacar. Um número em que o drama de casa pesa tanto quanto a ameaça lá fora.",
  },
  HQ144: {
    gancho: "Para quem vive em 2099, o perigo antigo vem do nosso tempo.",
    texto:
      "A chamada anuncia uma ameaça saída do século 20, ou seja, daquilo que chamamos de hoje. Na capa, o Homem-Aranha do futuro parte para cima de uma figura de longos cabelos pretos e olho vermelho, enquanto um punho enorme dispara energia cor-de-rosa. Boa pedida para quem gosta de ver passado e futuro trocando socos.",
  },
  HQ145: {
    gancho: "Férias com a ex, mercenários na porta e um bicho no subsolo.",
    texto:
      "Miguel, o homem por trás da máscara do Aranha em 2099, resolve descansar com Xina, sua antiga namorada, em Nightshade, cidade que não responde a ninguém. Só que soldados de aluguel da Alchemax preparam a tomada do lugar, e debaixo das ruas mora uma criatura com contas a acertar com ele. Descanso, pelo visto, vai ficar para outro ano.",
  },
  HQ146: {
    gancho: "Catadores de ruínas acham uma máquina de copiar heróis. Falta só um modelo.",
    texto:
      "O modelo escolhido é o Homem-Aranha de 2099, capturado por saqueadores que vivem de revirar escombros e querem ligar o velho aparelho, criado para reproduzir campeões do passado. A capa ainda coloca o herói do futuro diante de um rosto gigante com a máscara vermelha do Aranha clássico. Um encontro de gerações que dá gosto de acompanhar.",
  },
  HQ147: {
    gancho: "Tranças brancas, armadura dourada e muita fumaça: Manitu chegou para brigar.",
    texto:
      "Quem encara esse adversário é o Justiceiro 2099, Jake Gallows, um ex-policial que resolve as coisas do seu jeito, com gangues de rua metidas no meio da confusão. A revista do Homem-Aranha cede o palco para ele num futuro em que as corporações mandam e a justiça anda em falta. Ação dura, de rua e pancadaria.",
  },
  HQ148: {
    gancho: "Pegar carona já era má ideia. Aí surgiram os motoqueiros demoníacos.",
    texto:
      "Longe dos arranha-céus, Miguel, o Aranha de 2099, cai na estrada, acaba assaltado e é recolhido por um velho conhecido. O sossego dura pouco, porque um bando sobre duas rodas, com cara de quem saiu do inferno, decide persegui-lo. Na capa, a briga acontece em cima de uma moto com asas e caveira. Gibi de estrada com pitada de terror.",
  },
  HQ149: {
    gancho: "No Dia dos Mortos, os defuntos da Cidade do México resolveram passear.",
    texto:
      "Para lidar com cadáveres andando pela rua, o Homem-Aranha de 2099 ganha uma parceira à altura: a Dra. Estranha, maga suprema daquele futuro. Ele entende de teia e de briga; ela, de tudo o que a ciência não explica. O resultado é uma aventura com clima de assombração e uma dupla que dá gosto acompanhar.",
  },
  HQ150: {
    gancho: "Convite para a Casa Branca, daqueles que ninguém consegue recusar.",
    texto:
      "Miguel, cientista que salta pela Nova York de 2099 como Homem-Aranha, é levado à força até a sede do governo. Quem o recebe é Tyler Stone, o chefe de Miguel na Alchemax, agora trabalhando para o novo presidente dos Estados Unidos: o Doutor Destino. Quando os piores patrões se juntam, a conversa promete ser bem desconfortável.",
  },
  HQ151: {
    gancho: "O presidente oferece um emprego. No hospital, uma gosma negra se apresenta.",
    texto:
      "Quem governa os Estados Unidos em 2099 é o Doutor Destino, e ele dá a Miguel, o Homem-Aranha dessa época, 72 horas para aceitar ou não um cargo. Enquanto o prazo corre, uma criatura líquida, escura, que queima quem toca, ataca um hospital e diz se chamar Venom. Estreia de arrepiar, difícil de largar no meio.",
  },
  HQ152: {
    gancho: "Cair pela janela com o herói não foi suficiente para parar Venom.",
    texto:
      "A criatura líquida e escura invade um hospital, e o Aranha de 2099 parte para cima. A briga termina numa queda lá do alto, mas o monstro junta os próprios pedaços e volta, agora decidido a atrair o herói até ele. Imagine enfrentar um inimigo que escorre, se refaz e queima ao toque. É esse o tamanho da encrenca.",
  },
  HQ153: {
    gancho: "O prisioneiro não fala. A proposta é resolver isso no braço.",
    texto:
      "Trancado num laboratório da Alchemax, o homem que foi Venom se recusa a abrir a boca. Miguel, que também é o Homem-Aranha de 2099, oferece um trato arriscado: vencendo a luta, o preso sai livre; perdendo, conta tudo. Para completar, o irmão pede socorro ao herói no Submundo, onde vivem os mais pobres, e um tal Duende passa a segui-lo.",
  },
  HQ154: {
    gancho: "O velho herói do escudo está de volta, bem na hora da briga política.",
    texto:
      "Em 2099, o Doutor Destino ocupa a presidência dos Estados Unidos, e muita gente poderosa quer tirá-lo de lá. É nesse clima que surge o Capitão América, o antigo vingador que retorna. A capa o mostra num cais, de escudo erguido sob os raios. Na revista do Aranha, é hora de reencontrar a lenda.",
  },
  HQ155: {
    gancho: "Quem está dentro de Venom? A capa avisa que chegou a resposta.",
    texto:
      "O Homem-Aranha de 2099 jurou encontrar a criatura, e agora é pessoal. Ele manda vasculhar registros antigos atrás de qualquer pista, enquanto a cidade fica em alerta. Para quem vinha acompanhando a gosma preta que queima ao toque, este é o número das explicações, para abrir já com o palpite na ponta da língua.",
  },
  HQ156: {
    gancho: "Cercado de morcegos mecânicos, o Duende quer arrancar a máscara do Aranha.",
    texto:
      "A pedido do irmão, Miguel desce ao Submundo, o andar de baixo da Nova York de 2099, onde vivem os esquecidos, e dá de cara com uma emboscada. O inimigo o acusa de trair justamente aquele povo e pretende revelar seu rosto diante de todos. Um número em que a reputação do herói apanha tanto quanto ele.",
  },
  HQ157: {
    gancho: "Miguel acorda no passado, ao lado de Mary Jane. Ela não gosta nada.",
    texto:
      "Os dois Homens-Aranha finalmente se encontram, e do jeito mais atrapalhado possível. Peter Parker, o original, vai parar em 2099, onde a polícia o confunde com o herói local e sai à caça. Já Miguel, o Aranha do futuro, aparece no nosso tempo, no quarto da mulher de Peter, que solta um grito. Diversão garantida.",
  },
  HQ158: {
    gancho: "O Quarteto Fantástico volta de viagem e ninguém acredita que seja ele.",
    texto:
      "O Senhor Fantástico, a Mulher Invisível, o Tocha Humana e o Coisa retornam e dão com o mundo de 2099, onde passam a ser caçados como cópias fabricadas em laboratório. Agora precisam provar que são eles mesmos, num lugar que não os conhece de perto. A revista do Aranha do futuro recebe visitas ilustres e bem desorientadas.",
  },
  HQ159: {
    gancho: "A metade de baixo da cidade virou aquário, com um monstro gigante dentro.",
    texto:
      "Um atlante e sua fera enorme alagaram o Submundo, onde mora quem Nova York prefere esquecer em 2099. Só uma trompa antiga é capaz de controlar o bicho, e cabe ao Homem-Aranha pôr as mãos nela. A capa já o mostra lutando com água por todos os lados. Pegue fôlego, porque essa briga é das bem molhadas.",
  },
  HQ160: {
    gancho: "Perdido no futuro, o Quarteto ainda descobre que há traição por dentro.",
    texto:
      "As coisas vão mal para o Quarteto Fantástico em 2099: de um lado vêm os ataques, e do outro, uma rasteira de quem está junto deles. Na capa, o grupo encara o Homem-Aranha local enquanto soldados avançam. É o penúltimo número da revista, ótimo para quem está completando a coleção e quer chegar à reta final.",
  },
  HQ161: {
    gancho: "O Abutre salva o Aranha só para ter o prazer de destruí-lo depois.",
    texto:
      "Na despedida da revista, um exército de atlantes ataca o prédio da Alchemax, a corporação que dá as cartas em 2099. Miguel ainda precisa lidar com o chefe de gangue das asas de metal, que quer o herói só para si e tem alguém como refém. Último número com cara de último número: confusão que não acaba mais.",
  },
  HQ165: {
    gancho: "No Dia dos Heróis, o bairro se fantasia. A máfia aparece de trator.",
    texto:
      "Em 2099, moradores de uma área pobre festejam vestidos de super-heróis antigos, como Thor e Wolverine, quando criminosos chegam para tomar as casas. A polícia não vem, porque ali ninguém paga por proteção. Quem resolve aparecer é Jake Gallows, o Justiceiro daquele tempo. São 132 páginas neste especial de estreia, para ler torcendo pela vizinhança.",
  },
  HQ166: {
    gancho: "X-Men e Novos Titãs dividindo a mesma história? Em 1982, aconteceu.",
    texto:
      "Darkseid, o tirano dos gibis da DC, quer recriar a Fênix Negra, força que causou a maior tragédia dos X-Men, os mutantes da Marvel. Para impedir, eles precisam se juntar aos Titãs, jovens heróis da editora rival. Metade da diversão está em ver as duas turmas se estranhando e se ajudando. Para completar a coleção de encontros raros.",
  },
};

/** Segundo exemplar da mesma edição: usa o texto do primeiro. */
const MESMA_EDICAO: Record<string, string> = { HQ162: "HQ125", HQ163: "HQ135", HQ164: "HQ100" };

/** A sinopse do exemplar, ou null (a página simplesmente não mostra o trecho). */
export const sinopseDoLivro = (id: string): Sinopse | null => SINOPSES[MESMA_EDICAO[id] ?? id] ?? null;
