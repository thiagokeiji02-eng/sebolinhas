# Acervo disponível para conteúdo — sebolinhas

Arquivo gerado automaticamente pela integração direta com o site e o dashboard.
**Sempre rode `npm run conteudo:sincronizar` antes de iniciar novos roteiros** para garantir que nenhum livro reservado ou vendido entre em pauta.

- **Referência ("hoje" no protótipo):** site `2026-12-15` · dashboard `2026-12-15` (novidade = até 15 dias)
- **Fontes lidas:** `src/data/livros.ts`, `src/data/dashboard.ts`, `src/data/categorias.ts`, `src/data/conteudo.ts`
- **Resumo:** 44 disponíveis (8 confirmados no site + dashboard, 7 novidades) · 3 reservados · 13 vendidos · 11 postagens no dashboard

> **Nota de protótipo:** enquanto o backend único não existe, `src/data/livros.ts` (site) e `src/data/dashboard.ts` (painel) mantêm listas parcialmente diferentes. Dê preferência aos livros confirmados em **site + dashboard** e com `fotoRealNoDashboard: true`.

## 1. Prioridade — Chegaram agora (disponíveis)

| Título | Autor | Origem | IDs (site / painel) | Gênero | Preço | Chegou em | Link no site | Posts no painel |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Capitães da Areia | Jorge Amado | site+dashboard | capitaes-da-areia / b05 | Romance | R$ 34,00 (site) / R$ 32,90 (painel) | 2026-12-14 | /?livro=capitaes-da-areia | p-ferias (edicao) |
| Antologia Poética | Vinicius de Moraes | site+dashboard | antologia-poetica-vinicius / b22 | Poesia | R$ 31,00 (site) / R$ 31,90 (painel) | 2026-12-13 | /?livro=antologia-poetica-vinicius | — |
| O Grúfalo | Julia Donaldson | site | o-grufalo / — | Fantasia e ficção científica | R$ 32,00 | 2026-12-15 | /?livro=o-grufalo | — |
| Turma da Mônica: Coleção Histórica 1 | Mauricio de Sousa | site | turma-da-monica-historica-1 / — | HQ e mangá | R$ 45,00 | 2026-12-11 | /?livro=turma-da-monica-historica-1 | — |
| Assassinato no Expresso do Oriente | Agatha Christie | site | assassinato-expresso-oriente / — | Suspense e policial | R$ 18,00 | 2026-12-08 | /?livro=assassinato-expresso-oriente | — |
| 1808 | Laurentino Gomes | site | 1808 / — | História | R$ 38,00 | 2026-12-05 | /?livro=1808 | — |
| O Profeta | Khalil Gibran | site | o-profeta / — | Religião e espiritualidade | R$ 22,00 | 2026-12-03 | /?livro=o-profeta | — |

## 2. Disponíveis no site e no dashboard

| Título | Autor | IDs (site / painel) | Estado (painel) | Foto real | Preço | Link no site | Posts no painel |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Capitães da Areia | Jorge Amado | capitaes-da-areia / b05 | Ótimo | Não | R$ 34,00 (site) / R$ 32,90 (painel) | /?livro=capitaes-da-areia | p-ferias (edicao) |
| Antologia Poética | Vinicius de Moraes | antologia-poetica-vinicius / b22 | Ótimo | Não | R$ 31,00 (site) / R$ 31,90 (painel) | /?livro=antologia-poetica-vinicius | — |
| Memórias Póstumas de Brás Cubas | Machado de Assis | memorias-postumas / b02 | Ótimo | Sim | R$ 29,00 (site) / R$ 29,90 (painel) | /?livro=memorias-postumas | p-unboxing (captacao) |
| Reinações de Narizinho | Monteiro Lobato | reinacoes-de-narizinho / b12 | Bom | Não | R$ 26,00 (site) / R$ 34,90 (painel) | /?livro=reinacoes-de-narizinho | p-natal (revisao), p-infantis (publicado) |
| Cem Anos de Solidão | Gabriel García Márquez | cem-anos-de-solidao / b17 | Bom | Sim | R$ 44,00 (site) / R$ 44,90 (painel) | /?livro=cem-anos-de-solidao | p-ferias (edicao) |
| O Cortiço | Aluísio Azevedo | o-cortico / b03 | Regular | Sim | R$ 12,00 (site) / R$ 14,90 (painel) | /?livro=o-cortico | — |
| A Moreninha | Joaquim Manuel de Macedo | a-moreninha / b25 | Bom | Não | R$ 14,00 (site) / R$ 17,90 (painel) | /?livro=a-moreninha | — |
| O Tempo e o Vento: O Continente | Erico Verissimo | o-tempo-e-o-vento / b26 | Bom | Não | R$ 46,00 (site) / R$ 46,90 (painel) | /?livro=o-tempo-e-o-vento | p-tempo-vento (publicado) |

## 3. Disponíveis apenas no site (protótipo)

| Título | Autor | ID site | Gênero / Idade | Preço | Chegou em | Link no site |
| --- | --- | --- | --- | --- | --- | --- |
| O Grúfalo | Julia Donaldson | o-grufalo | Fantasia e ficção científica · Primeiros livros | R$ 32,00 | 2026-12-15 | /?livro=o-grufalo |
| Turma da Mônica: Coleção Histórica 1 | Mauricio de Sousa | turma-da-monica-historica-1 | HQ e mangá · Infantil | R$ 45,00 | 2026-12-11 | /?livro=turma-da-monica-historica-1 |
| Assassinato no Expresso do Oriente | Agatha Christie | assassinato-expresso-oriente | Suspense e policial · Adulto | R$ 18,00 | 2026-12-08 | /?livro=assassinato-expresso-oriente |
| 1808 | Laurentino Gomes | 1808 | História · Adulto | R$ 38,00 | 2026-12-05 | /?livro=1808 |
| O Profeta | Khalil Gibran | o-profeta | Religião e espiritualidade · Adulto | R$ 22,00 | 2026-12-03 | /?livro=o-profeta |
| Ou Isto ou Aquilo | Cecília Meireles | ou-isto-ou-aquilo | Poesia · Infantil | R$ 23,00 | 2026-10-28 | /?livro=ou-isto-ou-aquilo |
| O Cão dos Baskervilles | Arthur Conan Doyle | o-cao-dos-baskervilles | Suspense e policial · Juvenil | R$ 20,00 | 2026-10-20 | /?livro=o-cao-dos-baskervilles |
| O Alienista | Machado de Assis | o-alienista | Clássicos · Juvenil | R$ 16,00 | 2026-10-11 | /?livro=o-alienista |
| O Mistério do Cinco Estrelas | Marcos Rey | o-misterio-do-cinco-estrelas | Suspense e policial · Juvenil | R$ 12,00 | 2026-09-27 | /?livro=o-misterio-do-cinco-estrelas |
| O Diário de Anne Frank | Anne Frank | diario-de-anne-frank | Biografias · Juvenil | R$ 25,00 | 2026-09-21 | /?livro=diario-de-anne-frank |
| Chatô, o Rei do Brasil | Fernando Morais | chato-o-rei-do-brasil | Biografias · Adulto | R$ 58,00 | 2026-09-14 | /?livro=chato-o-rei-do-brasil |
| Os Sertões | Euclides da Cunha | os-sertoes | História · Adulto | R$ 24,00 | 2026-09-08 | /?livro=os-sertoes |
| Casa-Grande & Senzala | Gilberto Freyre | casa-grande-e-senzala | Não ficção e ensaios · Adulto | R$ 72,00 | 2026-09-01 | /?livro=casa-grande-e-senzala |
| Raízes do Brasil | Sérgio Buarque de Holanda | raizes-do-brasil | Não ficção e ensaios · Adulto | R$ 33,00 | 2026-08-25 | /?livro=raizes-do-brasil |
| O Poder do Hábito | Charles Duhigg | o-poder-do-habito | Autoajuda e bem-estar · Adulto | R$ 30,00 | 2026-08-18 | /?livro=o-poder-do-habito |
| Como Fazer Amigos e Influenciar Pessoas | Dale Carnegie | como-fazer-amigos | Autoajuda e bem-estar · Adulto | R$ 15,00 | 2026-08-10 | /?livro=como-fazer-amigos |
| Sidarta | Hermann Hesse | sidarta | Religião e espiritualidade · Adulto | R$ 26,00 | 2026-08-02 | /?livro=sidarta |
| Asterix, o Gaulês | René Goscinny e Albert Uderzo | asterix-o-gaules | HQ e mangá · Infantil | R$ 35,00 | 2026-07-26 | /?livro=asterix-o-gaules |
| Toda Mafalda | Quino | toda-mafalda | HQ e mangá · Juvenil | R$ 68,00 | 2026-07-19 | /?livro=toda-mafalda |
| Português: Linguagens 1 | William Cereja e Thereza Cochar | portugues-linguagens-1 | Didáticos e vestibular · Juvenil | R$ 10,00 | 2026-07-10 | /?livro=portugues-linguagens-1 |
| Física Clássica, volume 1 | Calçada e Sampaio | fisica-classica-1 | Didáticos e vestibular · Juvenil | R$ 17,00 | 2026-07-02 | /?livro=fisica-classica-1 |
| Dona Benta: Comer Bem | Editora Nacional | dona-benta | Culinária · Adulto | R$ 36,00 | 2026-06-24 | /?livro=dona-benta |
| A História da Arte | E.H. Gombrich | a-historia-da-arte | Arte e fotografia · Adulto | R$ 89,00 | 2026-06-15 | /?livro=a-historia-da-arte |
| A Lagarta Comilona | Eric Carle | a-lagarta-comilona | Arte e fotografia · Primeiros livros | R$ 27,00 | 2026-06-03 | /?livro=a-lagarta-comilona |
| Bruxa, Bruxa, Venha à Minha Festa | Arden Druce | bruxa-bruxa | Fantasia e ficção científica · Primeiros livros | R$ 30,00 | 2026-05-20 | /?livro=bruxa-bruxa |
| Fahrenheit 451 | Ray Bradbury | fahrenheit-451 | Fantasia e ficção científica · Adulto | R$ 32,00 | 2026-05-08 | /?livro=fahrenheit-451 |

## 4. Disponíveis apenas no dashboard (protótipo)

| Título | Autor | ID painel | Categoria | Estado | Foto real | Preço | Entrada | Posts no painel |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mar Morto | Jorge Amado | b28 | Romance | Bom | Sim | R$ 25,90 | 2026-12-14 | — |
| O Quinze | Rachel de Queiroz | b08 | Clássicos brasileiros | Ótimo | Sim | R$ 22,90 | 2026-12-10 | p-unboxing (captacao) |
| O Auto da Compadecida | Ariano Suassuna | b33 | Clássicos brasileiros | Ótimo | Sim | R$ 28,90 | 2026-12-07 | — |
| Iracema | José de Alencar | b10 | Clássicos brasileiros | Bom | Sim | R$ 18,90 | 2026-09-30 | — |
| A Bolsa Amarela | Lygia Bojunga | b14 | Juvenil | Bom | Sim | R$ 24,90 | 2026-08-04 | p-natal (revisao) |
| Grande Sertão: Veredas | João Guimarães Rosa | b07 | Clássicos brasileiros | Bom | Sim | R$ 54,90 | 2026-07-19 | p-unboxing (captacao), p-lombada (roteiro) |
| A Droga da Obediência | Pedro Bandeira | b34 | Juvenil | Regular | Não | R$ 12,90 | 2026-07-02 | — |
| Macunaíma | Mário de Andrade | b09 | Clássicos brasileiros | Regular | Sim | R$ 16,90 | 2026-05-11 | — |
| Alguma Poesia | Carlos Drummond de Andrade | b21 | Poesia | Regular | Sim | R$ 19,90 | 2026-04-22 | p-natal (revisao) |
| O Alquimista | Paulo Coelho | b23 | Romance | Bom | Sim | R$ 15,90 | 2026-03-17 | p-natal (revisao) |

## 5. Reservados e Vendidos — NÃO produzir conteúdo agora

| Situação | Título | Autor | IDs (site / painel) | Reserva até | Posts vinculados no painel |
| --- | --- | --- | --- | --- | --- |
| Reservado | A Hora da Estrela | Clarice Lispector | a-hora-da-estrela / b06 | 2026-12-15 | p-dedicatorias (ideia) |
| Reservado | O Menino Maluquinho | Ziraldo | o-menino-maluquinho / b13 | 2026-12-17 | p-infantis (publicado) |
| Reservado | Sentimento do Mundo | Carlos Drummond de Andrade | sentimento-do-mundo / b27 | 2026-12-15 | — |
| Vendido | 1984 | George Orwell | — / b18 | — | p-retro (roteiro) |
| Vendido | A Revolução dos Bichos | George Orwell | — / b29 | — | — |
| Vendido | Coraline | Neil Gaiman | — / b30 | — | p-ferias (edicao) |
| Vendido | Dom Casmurro | Machado de Assis | dom-casmurro / b01 | — | p-retro (roteiro) |
| Vendido | Ensaio sobre a Cegueira | José Saramago | — / b24 | — | p-comecar-2027 (captacao) |
| Vendido | Harry Potter e a Pedra Filosofal | J.K. Rowling | harry-potter-pedra-filosofal / b20 | — | p-retro (roteiro) |
| Vendido | Marcelo, Marmelo, Martelo | Ruth Rocha | — / b32 | — | p-infantis (publicado) |
| Vendido | Meu Pé de Laranja Lima | José Mauro de Vasconcelos | — / b15 | — | — |
| Vendido | O Hobbit | J.R.R. Tolkien | o-hobbit / b31 | — | — |
| Vendido | O Pequeno Príncipe | Antoine de Saint-Exupéry | o-pequeno-principe / b11 | — | — |
| Vendido | O Senhor dos Anéis: A Sociedade do Anel | J.R.R. Tolkien | — / b19 | — | — |
| Vendido | Orgulho e Preconceito | Jane Austen | — / b16 | — | p-comecar-2027 (captacao) |
| Vendido | Vidas Secas | Graciliano Ramos | vidas-secas / b04 | — | — |

## 6. Postagens já planejadas no dashboard (`src/data/conteudo.ts`)

| ID | Título | Etapa | Status | Publicação | Redes | Formato | Responsável | Livros (IDs) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| p-ferias | 3 livros para ler nas férias | edicao | em-dia | 2026-12-19T18:00 | ig-reels, tiktok | Vídeo 9:16 · até 60 s | Thiago | b17, b05, b30 |
| p-unboxing | Unboxing de um lote de clássicos | captacao | em-dia | 2026-12-17T12:00 | ig-reels, yt-shorts | Vídeo 9:16 · até 90 s | Ana | b02, b07, b08 |
| p-lombada | Antes e depois: restaurando uma lombada | roteiro | em-dia | 2026-12-22T19:00 | ig-reels, tiktok | Vídeo 9:16 · até 60 s | Thiago | b07 |
| p-procurando | Qual livro você está procurando? | agendado | em-dia | 2026-12-16T10:00 | ig-stories | Enquete nos stories | Ana | — |
| p-natal | Presentes de Natal até R$ 30 | revisao | alteracoes | 2026-12-20T11:00 | ig-feed, facebook | Carrossel · até 10 cards | Thiago | b12, b14, b21, b23 |
| p-bastidores | Bastidores: como avaliamos um exemplar | ideia | em-dia | 2027-01-08T18:00 | yt-shorts, ig-reels | Vídeo 9:16 · até 90 s | — | — |
| p-retro | Retrospectiva 2026 do acervo | roteiro | em-dia | 2026-12-30T18:00 | ig-feed | Carrossel · até 10 cards | Ana | b01, b20, b18 |
| p-dedicatorias | Dedicatórias que encontramos nos livros | ideia | em-dia | 2027-01-12T19:00 | ig-reels, tiktok | Vídeo 9:16 · até 60 s | — | b06 |
| p-tempo-vento | Chegou agora: O Tempo e o Vento | publicado | em-dia | 2026-12-15T09:00 | ig-stories, ig-feed | Foto única | Ana | b26 |
| p-comecar-2027 | Leituras para começar 2027 | captacao | em-dia | 2027-01-03T17:00 | tiktok | Vídeo 9:16 · até 60 s | Thiago | b24, b16 |
| p-infantis | Livros infantis para as férias | publicado | em-dia | 2026-12-10T11:00 | ig-feed | Carrossel · até 10 cards | — | b12, b13, b32 |
