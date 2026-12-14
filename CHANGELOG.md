# Changelog

Todas as mudanças relevantes deste projeto são registradas aqui.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto adota
[Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

## [2.0.1] - 2026-12-14

### Adicionado

- Licença MIT do código (`LICENSE`).

### Segurança

- vue-i18n atualizado para a 11.5.0, que corrige duas falhas altas (GHSA-786j-gfwp-vhm5 e
  GHSA-9qc3-h48f-7h96) que travavam o `npm audit` do CI. O app não usava as funções afetadas
  (HTML em traduções), mas a versão vulnerável ia no bundle. O terser do build também foi
  atualizado.

## [2.0.0] - 2026-12-07

### Adicionado

- Logo própria do PokeInfo: um "P" branco com a lente azul de um aparelho de consulta e um brilho,
  sobre o vermelho do app. Está no favicon (agora também em SVG), no ícone instalado (Android, iOS e
  desktop, com versão maskable), nas telas de abertura do iPhone, agora com o nome do app, e no topo
  do menu.
- Menu: item **Tabela de tipos**, que abre direto a tabela 18×18 (`/types?mode=chart`). A tela e a
  aba ganham o título "Tabela de tipos", e só o item do modo aberto fica marcado. O ícone instalado
  também ganha o atalho "Tabela de tipos".
- `scripts/gen-icons.mjs` gera a logo, os ícones e as telas de abertura a partir de um só desenho.

### Alterado

- Menu: linhas e subtítulos um pouco mais baixos, para os 16 itens continuarem cabendo sem rolar num
  iPhone com entalhe.

### Removido

- O ícone antigo (uma Love Ball), que não era um desenho próprio do app.

## [1.25.0] - 2026-12-07

### Adicionado

- Pokémon do dia: o card "O que você já sabe" junta as pistas de todos os palpites (geração entre X
  e Y, faixas de altura, peso e total, tipos achados e descartados).
- Pokémon do dia: botão "Como jogar" (?) com as regras e a legenda das cores e setas.
- Menu: um ponto ao lado de "Pokémon do dia" enquanto o desafio de hoje não termina.
- Quiz: ao acertar, a próxima pergunta vem sozinha em 1,5 s, com uma barra no botão "Próximo". Dá
  para desligar em "Avançar sozinho ao acertar".

### Alterado

- Pokémon do dia: cada palpite é uma linha compacta com seis células coloridas, e não mais um card
  grande. Oito palpites cabem numa tela. As regras só aparecem antes do primeiro palpite e em
  "Como jogar".
- Quiz: a geração é uma chip que abre o mesmo painel da Pokédex, sequência e recorde ficam no canto
  da imagem, e "Próximo" é um botão grande logo abaixo das alternativas.

## [1.24.0] - 2026-12-07

### Adicionado

- Comparar: atalhos "Do seu time" e "Vistos recentemente" para adicionar Pokémon com um toque, sem
  digitar.
- Calculadora de tipos: "Usar os tipos de um Pokémon" preenche a defesa com os tipos de quem você
  escolher.

### Alterado

- Golpes, Itens e Velocidade: os filtros viraram uma linha de chips, como na Pokédex (jogo, tipo,
  categoria, bolso, nível, ordenação), e a lista aparece bem mais acima. Na Velocidade, Choice
  Scarf, Tailwind, paralisia e estágio ficam em "Modificadores", e Trick Room é uma chip.
- Golpes e Velocidade: o cabeçalho da tabela fica preso no topo ao rolar.
- Velocidade: o que significam "Máx" e "Máx+" está no começo da tela, não só no fim da lista.
- Comparar: o nome de cada Pokémon fica preso no topo ao rolar, o multiplicador ("2×", "½") fica
  dentro da chip do tipo, e mover ou remover uma coluna está num menu com texto (⋮).
- Naturezas e IVs: na calculadora, o stat do jogo vem antes do EV, e escolher o Pokémon já leva ao
  primeiro campo. O botão que leva a natureza tocada para a calculadora ficou em destaque.
- Itens sem imagem mostram uma bolsa no lugar do espaço vazio.

### Corrigido

- Menus de ordenação e de filtro são anunciados como menus de opções pelo leitor de tela.

## [1.23.0] - 2026-12-07

### Alterado

- Menu: só navegação, em grupos mais claros (Coleção, Consulta, Calculadoras e Jogos) e com linhas
  mais baixas. Agora cabe inteiro na tela do celular, sem rolar. "Pokémon aleatório" foi para Jogos.
- Menu: tema, sons dos Pokémon, idioma, conta, backup, uso offline, instalar o app e Sobre estão
  em "Ajustes", no fim do menu. Cada item mostra o estado atual (idioma escolhido, quem está na
  conta).

### Corrigido

- O aviso "Toque aqui para ativar os sons" não fica mais por cima do menu quando ele abre.

## [1.22.0] - 2026-12-05

### Adicionado

- Onde encontrar: locais de Brilliant Diamond / Shining Pearl, Legends: Arceus, Scarlet / Violet
  (com The Hidden Treasure of Area Zero) e Legends: Z-A (com Mega Dimension). A PokéAPI não tem
  esses jogos; os locais vêm da Bulbapedia, em inglês, com selos de versão ("Só Scarlet"), de DLC e
  de "Fora da natureza" (troca, HOME, evento), e um link para a página do Pokémon na wiki.

### Corrigido

- Onde encontrar: em Scarlet/Violet e nos outros jogos sem dados da PokéAPI, a ficha dizia que a
  PokéAPI "ainda não tinha locais", o que parecia dizer que o Pokémon não estava no jogo. Agora
  mostra os locais, ou "Não está disponível em …" quando ele de fato não aparece.

## [1.21.0] - 2026-12-04

### Alterado

- Ficha do Pokémon: nova ordem, pensada para quem está jogando. Depois do hero vêm formas,
  fraquezas, evolução, onde encontrar, stats e habilidades e golpes. Pokédex, dados, treino,
  reprodução, itens, mudanças entre gerações, sprites e a caçada de shiny ficam em "Mais detalhes",
  recolhido (o app lembra se você deixou aberto). A página ficou com cerca de metade da altura no
  celular. Uma caçada de shiny em andamento continua à vista.
- Ficha: Capturado, No time e Favorito viraram botões com texto logo abaixo dos tipos. Antes
  eram ícones soltos no cabeçalho e no artwork. Compartilhar link, imagem e Comparar foram para o
  menu ⋯ do cabeçalho.
- Ficha: o nome aparece no cabeçalho só quando o do hero sai da tela (antes aparecia duas vezes).
- Ficha: no computador, o hero acompanha a rolagem enquanto fraquezas, stats e habilidades
  descem ao lado.
- Evolução: no celular, a cadeia sem ramificação cabe numa linha (Charmander → Charmeleon →
  Charizard). As ramificadas, como a do Eevee, viram uma grade de três por linha. Os métodos de
  outros jogos abrem num menu "+N".
- Onde encontrar: mostra os 5 primeiros locais do jogo e um botão para ver todos.
- Chips de seção: cobrem a página toda (com "Mais") e o chip da seção atual rola até ficar visível.

### Corrigido

- Tema escuro: o chip de seção ativo e os botões marcados da ficha ganharam um vermelho mais
  escuro; o texto branco passa no contraste mínimo.
- Leitor de tela: a navegação anterior/próximo do fim da ficha tem nome próprio (eram duas
  navegações com o mesmo nome).

## [1.20.0] - 2026-12-04

### Alterado

- Time: a aba "Time" da Pokédex virou o montador. Tocar num Pokémon põe ou tira do time, numa grade
  compacta de 3 colunas no celular, e a busca e os filtros do topo valem para ela. A tela separada
  `/team` deixou de existir: links antigos (inclusive os compartilhados) abrem a aba Time com o
  time carregado.
- Time: a bandeja do rodapé mostra as fraquezas em comum do time ("Fraco a: Gelo, Fada +1") sem
  precisar abrir o painel.
- Time: o painel ficou mais curto. Compartilhar link, imagem e exportar para o Showdown estão num
  menu "Compartilhar", e a análise começa logo depois dos seis espaços.
- Time: o botão de tirar um membro ficou menor (a área de toque continua a mesma), e, no
  computador, tocar num espaço vazio leva para a busca.

### Corrigido

- Time: a tabela de defesa, que rola de lado, pode ser rolada pelo teclado e é anunciada pelo
  leitor de tela.

## [1.19.0] - 2026-12-04

### Alterado

- Pokédex: o jogo escolhido aparece no topo, no lugar do nome do app, e é ali que se troca de
  jogo. A linha de chips fica com Tipo, Geração, Versão e Filtros, e cabe inteira no celular (antes
  dois terços dela ficavam escondidos à direita).
- Pokédex: a Pokédex do jogo (Paldea, Kitakami, Blueberry…) e o filtro Todos / Capturados / Faltam
  saíram do cabeçalho e ficam numa linha própria logo abaixo das abas, sempre à vista.
- Pokédex: Geração virou chip própria, com o nome da região e quantos Pokémon de cada geração há na
  lista (antes eram só os números 1 a 9 dentro de "Filtros"). "Megas" passou para dentro de
  "Filtros", e a ordenação ficou só no botão da barra da lista.
- Pokédex: Exportar e Selecionar foram para o menu "⋯" da barra da lista: a ordenação, a arte
  shiny e Cards/Caixas cabem numa linha só, e os Pokémon aparecem mais cedo na tela.
- Celular: ao rolar a lista para baixo, a linha do título se esconde (a busca, os filtros e as abas
  continuam), e volta ao rolar para cima.
- Abas Rotas e Líderes: sem a linha de chips, que não vale para elas; digitar na busca leva para a
  aba Pokémon.

### Corrigido

- Filtro de tipo: o texto de ajuda aparecia cortado. O botão de fechar agora mostra quantos Pokémon
  sobram ("Mostrar 42"), como no de filtros.

## [1.18.2] - 2026-12-04

### Corrigido

- Filtro de geração: as formas contam na geração em que estrearam, não na da espécie. Wooper e
  Tauros de Paldea aparecem na 9ª (antes ficavam na 2ª e na 1ª e sumiam ao filtrar a 9ª em
  Scarlet / Violet), as formas de Alola na 7ª, as de Galar e Hisui na 8ª, as megas na 6ª (as de
  Legends: Z-A na 9ª) e as Gigantamax na 8ª. Filtrar a 1ª geração na Nacional mostra só os 151.

## [1.18.1] - 2026-11-26

### Corrigido

- Pokédex e team builder: um link com outro jogo, Pokédex ou busca do que a tela tinha (um número
  regional na ficha, "Ver Pokémon desse tipo", o team builder aberto pela aba Time depois de trocar
  de jogo) passa a valer. A tela viva reescrevia a URL de volta para o que mostrava.

### Adicionado

- Team builder: a tela fica viva ao abrir a ficha de um membro: voltar mantém a busca, os filtros,
  o "Mostrar mais" e a rolagem (antes a lista recomeçava do início). Um link com `?team=` carrega
  o time mesmo com a tela já aberta.

## [1.18.0] - 2026-11-26

### Corrigido

- Velocidade, Naturezas e IVs e Quiz: o erro com "Tentar novamente" (quando a tabela de Pokémon
  não baixa) não aparecia: o componente era usado sem import e virava um elemento vazio. O
  type-check agora acusa componente usado no template sem import.
- Offline: com a internet fora, qualquer cópia guardada passa a servir, mesmo vencida ou salva só
  num pacote do "Usar offline" (uma ficha aberta há mais de uma semana parava de abrir sem
  conexão). Fichas, espécies e locais de encontro ficam guardados por 30 dias (eram 7).
- "Usar offline": os arquivos baixados não ficam mais em dobro (no cache do pacote e no cache
  normal, de onde expulsavam o que você tinha navegado).
- Golpes e Itens: ao tocar num resultado logo depois de digitar, a busca não vai mais parar na URL
  da página do golpe ou do item.
- Golpe (página): se a lista de quem aprende falhar, aparece "Tentar novamente" (antes só o texto
  do erro); sem jogo, um erro ao carregar o golpe não mostra mais uma grade vazia.
- Item (página): se os dados da berry não carregarem, o card mostra o erro com "Tentar novamente"
  em vez de sumir.
- Menu: "Golpes" e "Itens" continuam marcados nas páginas de um golpe e de um item.
- Filtros: o slider de total de stats mínimo só aplica ao soltar (cada passo reiniciava a lista
  inteira e gravava a URL; no Safari isso podia passar do limite de gravações por minuto).
- Ícone do app no Android: o ícone "maskable" ganhou uma versão própria com zona segura (o mesmo
  PNG servia para os dois usos e era cortado).
- Ficha do Pokémon: o nome segue o da lista ("Mega Charizard X", e não "Charizard Mega X"; em
  espanhol o título da aba e o h1 também traduzem), e uma forma alternativa (Raichu de Alola)
  mostra o número da espécie (#0026) em vez do id interno (#10100). Na Pokédex Nacional,
  anterior/próximo de uma forma segue a espécie dela, e a última espécie não leva à forma 10001.
- Ficha: o artwork pré-carregado respeita a preferência de arte shiny (antes baixava a imagem
  normal e a shiny só começava depois).
- Ficha: a calculadora de captura limita o nível a 1–100, e uma bola ou item segurado sem sprite
  não mostra mais o ícone de imagem quebrada.

### Adicionado

- Nova versão do app: quando há uma versão nova publicada, um aviso com "Atualizar" aparece e a
  página recarrega já na versão nova. Antes a atualização só entrava quando o app era fechado de
  verdade em todas as abas, o que no iPhone instalado podia levar dias; ao voltar ao app, ele
  também confere se há versão nova (no máximo uma vez por hora).
- "Instalar app" no menu: abre a instalação do navegador (Chrome, Android, desktop) ou, no
  iPhone, explica o "Adicionar à Tela de Início" do Safari. Some quando o app já está instalado.
- Compartilhar texto para o PokeInfo (Android, app instalado) abre a Pokédex com esse texto na
  busca; os atalhos do ícone ganharam ícone próprio e abrem na janela já aberta.
- Pokédex: com busca ou filtro, a contagem de resultados fica visível ao lado de um "Limpar
  filtros" (antes só o leitor de tela a ouvia, e limpar exigia chegar ao estado vazio). O botão
  que fecha o sheet de filtros diz quantos Pokémon sobram ("Mostrar 42").
- Comparar: linhas de resistências e imunidades, botão para trocar a ordem das colunas, esqueleto
  enquanto a tabela baixa, erro com "Tentar novamente" e compartilhar o link.
- Golpe (página): o TM/HM do jogo é um link para o item; "Combinar com outros golpes" abre o
  "Quem aprende" já com o golpe; compartilhar o link.
- Golpes: botão para inverter o sentido da ordenação (`?dir=`); lista vazia com "Limpar filtros".
- Itens: seletor de jogo na lista (vai para o "Quem segura" da página do item) e, ao abrir pelo
  menu, o jogo salvo; lista vazia com "Limpar filtros"; compartilhar o link da página do item.
- Calculadora de tipos: botões "Ver Pokémon desse tipo" (defesa) e "Ver golpes do tipo" (ataque);
  na tabela, a linha de cabeçalho e a coluna dos tipos ficam fixas ao rolar; compartilhar o link.
- Velocidade: modificadores Paralisado (×½, ou ×¼ até a 6ª geração) e Trick Room (do mais lento
  ao mais rápido); Scarf, Tailwind, estágios, paralisia e Trick Room vão na URL; aviso quando a
  busca não acha nada e contagem anunciada ao leitor de tela.
- Naturezas e IVs: a tela fica viva ao abrir uma ficha (nível, natureza, EVs e valores digitados
  não se perdem); "Usar na calculadora" na natureza escolhida da tabela; a busca de Pokémon
  aceita o número ("#25").
- Quiz: chip "Todas" nas gerações, "Ver ficha" na resposta e a imagem da próxima pergunta já
  baixa durante a atual.
- Ficha: "Fraquezas e resistências" ganhou chips com as habilidades que mudam a tabela (Levitate,
  Thick Fat, Water Absorb, Wonder Guard…) e o modo "Ataque (STAB)", que mostra o que os golpes do
  tipo do Pokémon acertam.
- Ficha: a tabela de golpes ordena pelos cabeçalhos (nível, nome, poder, precisão, PP) e marca com
  "STAB" os golpes do tipo do Pokémon.
- Ficha: a cadeia de evolução mostra as formas regionais (abrindo uma forma de
  Alola/Galar/Hisui/Paldea ou com um jogo dessas regiões), e tocar num estágio abre a forma.
- Ficha: "Sobre" lista os números da espécie em cada Pokédex regional (com link para a lista do
  jogo) e mostra altura e peso também em pés/polegadas e libras.
- Ficha: chave "Fêmea" nos sprites das espécies com diferença visual entre os gêneros.
- Ficha: botão "Voltar ao topo" e os botões anterior/próximo repetidos no fim da página.
- Ficha: atalhos para as seções (Fraquezas, Sobre, Stats, Evolução, Golpes, Onde encontrar) numa
  linha de chips grudada sob o cabeçalho; cada chip é um link `#seção` que dá para compartilhar, e
  a seção visível fica marcada.
- Pokédex: a ordenação ficou visível na barra de Cards/Caixas, com um botão que diz a ordem atual
  e um menu para trocar o critério ou o sentido (antes só dentro de "Filtros", contando como um
  filtro). "Limpar filtros" passa a preservar a ordenação.
- iPhone: o app instalado abre com uma tela de abertura (clara ou escura, conforme o sistema) em
  vez de uma tela em branco até o app montar.

### Alterado

- Abertura mais leve: o service worker só é registrado quando o navegador fica ocioso (o
  precache de ~1 MB não disputa a primeira visita com os artworks); os ícones PNG do app foram
  otimizados (340 KB → 55 KB) e saíram do precache; a limpeza de caches antigos e o pedido de
  armazenamento persistente também esperam o ocioso.
- Tema escuro: o fundo já nasce escuro antes de o app montar (não há mais o flash branco a cada
  abertura), e a cor da barra do navegador acompanha o esquema do sistema.
- Abas Rotas, Líderes e Time mostram um esqueleto enquanto o código delas baixa na primeira
  abertura (ficavam em branco).
- Ordenar por nome usa o nome exibido ("Mr. Mime" e não "mr-mime") e ignora acentos e
  maiúsculas; ao voltar do detalhe com o filtro de captura, os cards que continuam na lista não
  são re-renderizados.
- Golpes e Itens: a lista não é reordenada a cada tecla (a ordem por nome e os nomes normalizados
  ficam guardados por idioma).
- Desempenho da Pokédex em listas longas: os cards a mais de duas telas de distância saem da
  página e viram um espaçador da mesma altura, voltando ao se aproximar (a Nacional rolada até o
  fim tinha mais de 1.300 cards montados; agora ficam cerca de 50).
- Caches de imagens e fichas do service worker são apagados sozinhos se o armazenamento estourar
  (cota pequena no iOS), em vez de a gravação falhar e ameaçar o precache e os pacotes offline.
- Ficha: os cards carregados sob demanda (golpes, sprites, itens segurados, mudanças entre
  gerações) mostram título e esqueleto enquanto baixam, em vez de deixar a coluna vazia e empurrar
  a página; as formas (regional, Gigantamax…) saíram do fim da página para logo abaixo do hero.
- Ficha: com a página pronta, o artwork do anterior e do próximo começa a baixar, e a ficha deles
  é baixada com o navegador ocioso (não com economia de dados), para deslizar/setas não mostrarem
  o esqueleto inteiro.
- Acessibilidade: nas abas TM/Ovo/Tutor os golpes ficam em ordem pelo nome exibido (em espanhol
  pareciam embaralhados); as chips de luta e variação dos Líderes dizem qual está escolhida, o
  link da Bulbapedia avisa que abre em nova aba, e o seletor Base/Nv. 50/Nv. 100 dos stats tem
  nome acessível.

## [1.17.0] - 2026-11-25

### Corrigido

- "Pokémon aleatório" (menu) sorteia da Pokédex do jogo salvo e abre a ficha com o jogo (número
  regional, captura e "Onde encontrar"); sem jogo salvo, continua sorteando entre as 1.025 espécies.
- "Comparar com este" leva o jogo da ficha para a comparação, e de lá os nomes e o "Voltar" mantêm
  o jogo.
- A ficha abre com o artwork shiny quando a lista está no modo Shiny.
- Filtro "Faltam"/"Capturados": ao voltar do detalhe (onde também se marca a captura), a lista
  passa a refletir as marcações sem voltar ao topo (os cards marcados ficavam em "Faltam" até
  reaplicar o filtro).
- Seleção múltipla: ao mudar a busca ou um filtro, os Pokémon que saíram da tela saem da seleção
  ("Selecionar todos" e a marcação em lote valiam para cards escondidos, e a contagem não batia).
- Trocar para um jogo de geração anterior tira do filtro os tipos que não existem nele (Fairy antes
  da 6ª geração, Dark e Steel na 1ª), em vez de mostrar uma lista vazia.
- Calculadora de IVs: EV acima de 252 (ou negativo) é corrigido ao digitar, e passar de 510 no total
  mostra o limite.
- Textos do backup e da conta agora citam times e o Pokémon do dia, que já entravam nos dois.
- Pokémon do dia, Velocidade, Naturezas e IVs e Quiz: se a tabela de Pokémon não baixar (offline
  sem cache), aparece um erro com "Tentar novamente" em vez de um esqueleto para sempre; e a
  tentativa seguinte de fato baixa de novo (uma falha ficava guardada até recarregar a página).
- Velocidade: erro ao carregar a Pokédex do jogo ganhou "Tentar novamente".
- Quando copiar para a área de transferência falha (link de backup, time para o Showdown), o texto
  aparece num diálogo já selecionado para copiar à mão, em vez de um aviso com o texto inteiro.
- Busca da Pokédex (e da tela de Velocidade): "mr mime", "Mr. Mime", "flabébé", "farfetch'd",
  "type: null" e "ho oh" agora acham o Pokémon (a comparação ignora acentos, maiúsculas, espaços,
  pontos e apóstrofos). "#25" e "nº 25" valem como número. Com um jogo escolhido, o número acha
  tanto o regional quanto o nacional (antes, "25" em Sword/Shield só achava o #25 de Galar).

### Adicionado

- Ficha do Pokémon: botão para pôr (ou tirar) o Pokémon no time do jogo aberto, sem passar pelo
  team builder.
- Seletor de jogo: bloco **Recentes** no topo com os últimos jogos usados, e a lista abre já
  rolada no jogo selecionado (os jogos atuais ficavam no fim de uma lista de ~30).
- A aba da Home (Pokémon, Time, Rotas, Líderes) vai na URL (`?tab=routes`) e fica salva: o app
  reabre na última aba usada, e um link leva à aba certa. "Favoritos" no menu e links com busca ou
  filtros voltam para a aba Pokémon.
- Pokémon do dia, modo treino: "Revelar a resposta" encerra a partida sem gastar os palpites (não
  conta nas estatísticas).
- Quiz: as gerações escolhidas e a sequência atual ficam salvas entre visitas.
- Rotas: a chave "só os que faltam" fica salva no aparelho.
- Busca: Esc limpa o campo; com o campo vazio, sai dele.
- Caixas (living dex) com jogo: segurar um Pokémon (ou botão direito, ou Shift+Enter) abre a ficha
  dele; o toque simples continua marcando a captura.
- Pokédex completa: com o filtro "Faltam" e nenhum faltante, a tela comemora ("{n} de {n}") com
  botão para compartilhar e para ver os capturados, no lugar do estado vazio genérico.
- Golpes, Itens e Velocidade ficam vivas ao abrir um golpe ou item: voltar mantém a busca, os
  filtros, o "Mostrar mais" e a rolagem (antes a lista recomeçava do início).

### Alterado

- O botão de arte shiny saiu das chips de filtro (parecia "só shinies") e foi para junto de
  Cards/Caixas na Pokédex e acima da lista no team builder, com o rótulo "Arte shiny".
- Os avisos (snackbars) aparecem sempre no topo da tela, em todas as telas (ficavam ora no topo,
  ora embaixo, disputando com a bandeja do time e a barra de seleção).
- Desempenho da listagem em listas longas (a Nacional rolada até o fim passa de 1.300 cards):
  cada card deixou de ser um componente VCard dentro de um VCol com um RouterLink (três instâncias
  e um link que recalculava o destino de todos os cards a cada navegação) e virou o mesmo HTML
  com as mesmas classes; o visual é idêntico. Nas caixas (living dex), marcar uma célula
  re-renderiza só a caixa dela, não as ~44. A seleção por arrasto só reprocessa quando o dedo muda
  de card e só a diferença do intervalo. A contagem de Capturados/Faltam, a tela de exportar (já
  fechada) e a aba Rotas deixaram de refazer trabalho a cada captura marcada.
- Offline: o cache dos artworks da lista passou de 400 para 1.500 imagens (a Nacional inteira
  cabe), e o service worker só procura nos pacotes "Usar offline" quando algum foi baixado.
- Conta: na conta de quem mantém o projeto, cada sincronização concluída pode fazer algumas
  consultas a mais ao banco (no máximo uma rodada a cada 12 h por aparelho), e um workflow do
  GitHub consulta o banco duas vezes por dia. O plano Free do Supabase pausa projetos com uma
  semana de pouca atividade, e com um só usuário os dias sem abrir o app contavam.

## [1.16.0] - 2026-11-23

### Adicionado

- Listagem: chip **Megas** para ver só as Mega Evoluções da Pokédex atual, com a contagem. Aparece
  na Pokédex Nacional e nas regiões que têm megas no jogo escolhido, e combina com busca, tipo,
  captura e os demais filtros.
- Listagem: chip **Shiny** para mostrar os Pokémon nas cores shiny, nos cards e nas caixas. A
  escolha vale para todos os jogos e fica salva no aparelho. As poucas formas sem artwork shiny na
  PokéAPI aparecem na versão normal.

### Alterado

- Na listagem, as megas aparecem como "Mega Charizard X", com o número nacional da espécie.

## [1.15.0] - 2026-11-15

### Adicionado

- Tela de detalhe: seção **Megaevolução**, logo abaixo da cadeia de evolução, com a forma de origem
  e as megas do Pokémon (artwork, tipos e toque para abrir os detalhes de cada uma), incluindo as
  de Legends: Z-A e da DLC Mega Dimension. Aparece na Pokédex Nacional e nos jogos em que a mega
  existe: X/Y, Omega Ruby/Alpha Sapphire, Sun/Moon, Ultra Sun/Ultra Moon, Let's Go (só Kanto) e
  Legends: Z-A.

### Alterado

- As megas saíram dos chips de **Formas** no fim da tela de detalhe (ficavam misturadas às outras
  formas e apareciam até em jogos sem Mega Evolução).

## [1.14.1] - 2026-11-09

### Corrigido

- Ao abrir a tela inicial, o rodapé não aparece mais logo abaixo dos botões para depois ser
  empurrado pelos cards: a área da lista reserva uma tela de altura até o primeiro lote chegar
  (layout shift da primeira visita de 0,04 para 0, sem mudar o tempo da primeira pintura).

### Alterado

- Os artworks dos 4 primeiros cards da lista aparecem assim que chegam, sem a animação de entrada
  (o resto da lista continua animado). Na primeira visita num celular lento, a primeira dobra fica
  completa ~0,4 s mais cedo, e o LCP passa a medir as imagens em vez do rodapé.
- A tela inicial baixa ~14 KB a menos de JavaScript (comprimido) na primeira visita: o menu lateral
  é carregado só quando o navegador fica ocioso (ou no primeiro toque), e cada tela baixa só os
  ícones que usa, em vez dos ~100 ícones do app de uma vez.

## [1.14.0] - 2026-11-01

### Adicionado

- **Mapa no estilo clássico**: o mapa da aba Rotas ganhou a cara do mapa de bolso dos jogos, com
  terreno em blocos de pixel (mar com ondinhas, água rasa na costa, montanhas e florestas com
  textura), cidades quadradas em vermelho e estradas largas. É o novo padrão; o desenho anterior
  continua em "Estilo do mapa → Esquemático", e a escolha fica salva no aparelho. A legenda
  acompanha o estilo escolhido.
- Só no modo de desenvolvimento: painel para pôr a imagem do mapa oficial por baixo do nosso, com
  opacidade, escala e posição, para comparar o desenho. As imagens ficam fora do repositório, e o
  build falha se algo do painel chegar ao pacote publicado.

## [1.13.0] - 2026-10-30

### Adicionado

- **Exportar lista** na aba Pokémon: copia os que faltam, os capturados ou todos (com a busca e os
  filtros da tela) para colar em notas, conversas ou planilhas. Em texto (uma linha por Pokémon)
  ou em colunas para Google Planilhas/Excel, com tipos, exclusivos de versão e, se quiser, o link
  da ficha de cada um (onde fica "Onde encontrar"). No celular também dá para compartilhar direto.
- **Seleção múltipla**: "Selecionar" na aba Pokémon troca o toque no card por escolher vários (ou
  a caixa inteira, na exibição em caixas). A barra no rodapé marca todos como capturados ou não
  capturados de uma vez, com desfazer, ou copia a lista deles. "Selecionar todos" vale para a lista
  inteira com a busca e os filtros; Esc sai da seleção.
- **Selecionar arrastando**: no modo de seleção, segure um instante e arraste o dedo (no computador,
  clique e arraste) para pegar vários seguidos; começar num já selecionado desmarca. A lista rola
  sozinha perto das bordas. Shift+clique seleciona um intervalo.

## [1.12.0] - 2026-10-30

### Adicionado

- Aba **Time** na Home: o time do jogo selecionado com fraquezas, cobertura e sugestões, sem sair
  da Pokédex. "Escolher Pokémon" abre o team builder no mesmo time.
- O time agora fica **salvo no aparelho, um por jogo**, e entra no backup e na sincronização com a
  conta. Um link compartilhado carrega o time no jogo dele, com desfazer.

### Alterado

- As abas da Home (Pokémon, Time, Rotas, Líderes) ficam grudadas no topo ao rolar, e cada aba
  guarda a própria posição da rolagem.
- O botão do team builder saiu do cabeçalho da Home (a aba Time e o menu levam a ele).
- `@types/node` 24.19 (ferramenta de desenvolvimento; nada muda no app).

## [1.11.3] - 2026-10-30

### Alterado

- Vuetify 4.3.1 (correções da 4.3).
- Ferramentas de desenvolvimento atualizadas: oxlint e eslint-plugin-oxlint 1.90,
  eslint-plugin-vue 10.12 e PostCSS 8.5.32.
- O Dependabot só propõe `@types/node` dentro do major do Node usado no projeto (24), para os tipos
  não aceitarem APIs que o runtime não tem.

## [1.11.2] - 2026-10-30

### Alterado

- Ferramentas de desenvolvimento atualizadas: Vitest 5, vite-plugin-pwa 2 (o service worker, o
  manifest e o registro gerados ficaram idênticos aos da versão anterior), ESLint, oxlint,
  Prettier, vue-tsc e o plugin Vue do Vite. Nada muda no app publicado.
- O Dependabot não propõe mais o TypeScript 7: a versão reescrita em Go não tem a API JavaScript
  que o vue-tsc usa para checar os componentes `.vue`.

## [1.11.1] - 2026-10-30

### Segurança

- Atualizado o `vue-i18n` para a 11.4.16, que corrige duas falhas de XSS ligadas ao
  `escapeParameter` ([GHSA-8rc2-428q-7ww3](https://github.com/advisories/GHSA-8rc2-428q-7ww3) e
  [GHSA-83rm-6c8r-g728](https://github.com/advisories/GHSA-83rm-6c8r-g728)). O app não usa
  traduções com HTML, mas a versão vulnerável ia junto no bundle. A cópia antiga que o plugin de
  build ainda puxava também saiu.

### Alterado

- Dependências do app atualizadas: Vue 3.5.44, Vuetify 4.3.0, Pinia 4.1.0 e Vue Router 5.4.0. O
  JavaScript baixado ao abrir a Home ficou praticamente igual, em menos arquivos (21 em vez de 30).
- Ações do GitHub usadas no CI e nas releases atualizadas (checkout 7.0.1, setup-node 7.1.0).

## [1.11.0] - 2026-10-30

### Adicionado

- **Líderes**: nova aba ao lado de Pokémon e Rotas, para os jogos com ginásios (todos menos os
  Legends). Mostra os líderes de ginásio, a Elite 4 e o campeão do jogo na ordem da história (os
  ginásios de Kanto e o Red nos jogos de Johto; as grandes provações dos kahunas em Sun/Moon e Ultra
  Sun/Ultra Moon). Cada treinador traz o time de cada luta (primeira luta e revanches), com nível,
  habilidade, item, golpes coloridos por tipo e com poder, Tera, Mega, Golpe Z e Dynamax. Times que
  mudam conforme o inicial escolhido, a versão ou o Eevee do rival têm um seletor próprio. Para
  montar a estratégia, cada time mostra os tipos de ataque que acertam a maior parte dele com
  vantagem e os tipos de golpe que ele mais usa, pela tabela de tipos da geração do jogo, além das
  observações da Bulbapedia (itens de cura que o líder usa, quando ele terastaliza ou dinamaxiza).
  Os dados vêm da Bulbapedia e cada jogo só é baixado ao abrir a aba.

## [1.10.0] - 2026-10-28

### Adicionado

- **Mapa das rotas**: a aba Rotas ganhou a visão "Mapa", com um mapa desenhado para cada região
  (Kanto, Ilhas Sevii, Johto, Hoenn, Sinnoh, Unova, Kalos, Alola, Galar, Ilha da Armadura e Tundra
  da Coroa). Cidades, rotas numeradas, cavernas, florestas e torres ficam na posição do jogo;
  tocar num local mostra os Pokémon dele (ao lado do mapa na tela grande, num cartão no rodapé no
  celular), com "anterior" e "próximo" seguindo a ordem da história. Locais sem Pokémon no jogo
  escolhido ficam apagados, os já completos ganham um selo verde e a busca destaca os locais que
  batem. Zoom pelos botões, pela pinça (dois dedos ou trackpad) e com Ctrl + roda; dá para
  arrastar o mapa com o mouse. A escolha entre lista e mapa fica salva no aparelho.

## [1.9.2] - 2026-10-25

### Corrigido

- No iPhone, o card do Pokémon aberto às vezes sumia da lista ao voltar do detalhe e só
  reaparecia ao ser tocado. A volta também cai exatamente na posição em que a lista estava.

## [1.9.1] - 2026-10-25

### Corrigido

- No iPhone, ao abrir um Pokémon com a lista rolada (ou voltar para ela), a tela ficava preta,
  inteira ou pela metade, por um instante antes do detalhe aparecer. No Safari a troca entre lista
  e detalhe agora é imediata; a animação do artwork continua nos outros navegadores.

## [1.9.0] - 2026-10-25

Revisão de segurança ponta a ponta (web e PWA).

### Adicionado

- Content Security Policy gerada no build: scripts só do próprio site, conexões só com a PokéAPI,
  o wsrv.nl, o GitHub e o Supabase; sem `eval`, plugins nem iframes.
- Cabeçalhos `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy` e `frame-ancestors`, e
  `Permissions-Policy` cobrindo mais APIs de hardware.
- CodeQL, Dependabot, `npm audit` e conferência das assinaturas do npm no CI; ações do GitHub
  fixadas por SHA e com token só de leitura.
- `SECURITY.md` e `/.well-known/security.txt` com o caminho para relatar falhas.

### Corrigido

- Dependências de desenvolvimento com vulnerabilidades conhecidas (Vite 8.3.5 e outras).
- Backups e links adulterados com campos enormes ou valores absurdos não travam mais a tela.
- Links com `..` ou `%2F` no nome de um item ou golpe não levam o app a buscar outro recurso da
  PokéAPI.

## [1.8.0] - 2026-10-25

Revisão de UX ponta a ponta (usabilidade, acessibilidade, textos e animação), no PWA e na web.

### Adicionado

- O jogo e a Pokédex escolhidos continuam selecionados na próxima visita (no início do PWA, nos
  itens do menu e nas ferramentas Golpes, Item e Velocidade). Links compartilhados com filtros são
  respeitados, e "Todos os jogos" volta a abrir na Pokédex nacional.
- Entre a lista e o detalhe, o artwork do card voa até o topo da ficha e volta ao card no "voltar"
  (View Transitions, Safari 18+ e Chrome; fora disso, ou com movimento reduzido, a transição de
  antes).
- "Desfazer" depois de limpar o time, remover um membro, importar do Showdown por cima de um time
  e zerar o contador de shiny.
- Lista vazia por filtros com "Limpar filtros"; "Favoritos" vazio explica como favoritar; dica nas
  caixas com jogo (o toque marca a captura).
- Teclado: "/" foca a busca, ←/→ trocam de Pokémon no detalhe, 1–4 e Enter no quiz.
- Microinterações leves (desligadas com movimento reduzido): coração ao favoritar, slot novo na
  bandeja do time, contador de shiny, silhueta do quiz e marcação nas caixas.

### Corrigido

- Celular: nomes das naturezas quebrados no meio, seletor de jogo da Velocidade estourando a tela,
  "3 d…" na bandeja do time, tema cortado no menu, "Pokédex" e "Favoritos" marcados juntos.
- iPhone: botões dos sheets atrás do indicador de home, cabeçalho sob o notch na horizontal,
  sheets atrás da barra do Safari, card que voltava do detalhe ainda "em hover", prévia de link ao
  segurar um card no app instalado, deslizar do detalhe disputando com o voltar do iOS,
  autocorreção em nomes de Pokémon, teclado que não fechava no "Buscar".
- Acessibilidade: chips do cabeçalho com área de toque de 44 px, busca visível no tema claro,
  contraste do chip "Filtros (n)" no escuro, foco visível nos recentes, download offline sem
  anunciar cada arquivo, "Apagar dados offline" com confirmação.
- Textos revisados nos três idiomas: plurais ("Restam 1 palpites"), erros que dizem o que fazer,
  botões com verbo e objeto e termos iguais no app todo.
- A cor da barra do navegador acompanha o tema.

## [1.7.1] - 2026-10-25

Rodada de desempenho, medida num celular emulado (CPU 4× mais lenta, 4G lento): na primeira
visita, a Pokédex aparece com o LCP em ~2,9 s (era ~4,2 s) e o detalhe em ~3,0 s (era ~4,3 s).

### Alterado

- Índice da Pokédex e tipos de cada Pokémon embutidos no build
  (`scripts/gen-dex-index.mjs`, ~9 KB gz): a primeira visita não espera mais 19 requisições à
  PokéAPI, e as seguintes não leem ~60 KB do `localStorage`. Pokémon lançados depois do build são
  conferidos uma vez por semana, em segundo plano.
- CSS inicial de 277 KB para 97 KB (40 para 14 KB gz): o build tira os utilitários do Vuetify que
  o app não usa, e o compilador de mensagens do vue-i18n e os textos do Vuetify em pt/es saíram do
  JS de abertura.
- Abertura sem esperas em série: as mensagens do idioma baixam junto com o JS principal, o chunk
  da tela em paralelo com elas, e o detalhe já começa a ficha e o artwork na navegação. Na Pokédex
  sem filtro, as imagens dos primeiros cards começam na hora; o SDK do Supabase espera a primeira
  pintura.
- Cards da lista mais leves: com a Pokédex inteira rolada, o heap JS cai de 208 MB para 85 MB e
  a rolagem tem menos travadas.
- Assets com hash saem com cache imutável de um ano na Vercel (antes cada visita sem o service
  worker revalidava dezenas de arquivos); chunk de deploy antigo dá 404 em vez do `index.html`.
- Cada tag enviada vira uma release do GitHub com as notas do CHANGELOG (workflow `release.yml` e
  `scripts/release-notes.mjs`); as releases que faltavam (1.6.0 e 1.7.0) e as notas resumidas de
  1.1.0 a 1.3.0 foram preenchidas.

### Removido

- Chaves `pokeinfo:index:v1` e `pokeinfo:types:v1` do `localStorage` e o cache `pokeapi-types` do
  service worker (apagados na abertura).

## [1.7.0] - 2026-10-25

Conta Google opcional para guardar a coleção na nuvem e sincronizar o Mac e o iPhone, sem deixar de
funcionar no aparelho e offline.

### Adicionado

- Entrar com o Google (opcional, botão de conta no cabeçalho da Pokédex): capturados, shinies, favoritos, caçadas e o Pokémon
  do dia ficam na conta (Supabase) e sincronizam entre aparelhos. O app continua local-first e
  funciona offline; a conta recebe uma cópia em segundo plano, com mescla de 3 vias (marcações
  feitas sem internet em dois aparelhos entram todas) e trava otimista de versão.
- Primeiro login num aparelho com dados: escolher entre somar, usar só a conta ou só o aparelho.
- Sair (os dados ficam no aparelho) e excluir a conta pelo app.
- Abas abertas ao mesmo tempo recarregam a coleção quando outra aba grava (antes, a aba
  desatualizada sobrescrevia o que a outra tinha marcado).
- Tabela `user_collections` com Row Level Security e função `delete_account` em
  `supabase/migrations/`, guia de configuração em `supabase/README.md`.
- Cabeçalhos de segurança na Vercel (`X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy`).

## [1.6.0] - 2026-10-23

Páginas de referência (golpes, itens, naturezas), ferramentas de batalha e captura, o Pokémon do
dia e recursos do app (imagem para compartilhar, recentes, QR do backup e uso offline).

### Adicionado

- Tela de detalhes, sem requisição a mais:
  - Sprites de todos os jogos, com shiny e GIFs animados; o jogo selecionado vem primeiro.
  - Itens segurados pelos selvagens, com a chance em cada versão do jogo.
  - Mudanças entre gerações: tipos, habilidades e stats antigos (Clefairy Normal até a 5ª geração,
    o stat único Special da 1ª).
  - Calculadora de captura: bola (com as de condição, e a Repeat Ball usando o "capturado" do app),
    HP, status, nível e turno, pela fórmula da geração do jogo.
- Golpes (`/moves`): lista com filtros e os valores do jogo; "Quem aprende" cruza até 4 golpes num
  jogo; página de cada golpe (`/move/:slug`) com efeito, efeitos secundários, prioridade, alvo, TM do
  jogo, histórico de valores e aprendizes por método. Os golpes do detalhe viram links.
- Itens e berries (`/items`, `/item/:slug`): por bolso, com efeito, preço, Fling, quem segura na
  natureza e, nas berries, firmeza, sabores, crescimento e Natural Gift.
- Naturezas e IVs (`/stats`): tabela 5×5 das naturezas e calculadora de IV (com característica) ou
  de stats; atalho "Calcular IVs" no card de stats.
- Velocidade (`/speed`): speed tiers no nível 50/100 com Choice Scarf, Tailwind e estágios, por jogo,
  com o time destacado (atalho "Ver velocidade" no team builder).
- Pokémon do dia (`/daily`): até 8 palpites com pistas de geração, tipos, altura, peso e total de
  stats; o mesmo para todos no dia, sem servidor; resultado em emojis, estatísticas (também no
  backup) e modo treino.
- Vistos recentemente na Pokédex e buscas recentes ao focar a busca.
- Imagem PNG do time e do Pokémon para compartilhar, com prévia antes de enviar.
- QR code do link de backup.
- Usar offline: baixa por geração as fichas completas, as imagens e os gritos, com estimativa,
  progresso, cancelar/retomar e apagar.
- Menu em grupos (PokeInfo, Ferramentas, Jogos) e atalho do Pokémon do dia no manifest.

### Alterado

- Dados gerados novos (`scripts/gen-reference-data.mjs`): learnsets por jogo (um chunk por jogo,
  fora do precache), índice de itens, naturezas e características.
- O resumo de captura do card de treino usa a mesma fórmula da calculadora (antes era uma
  aproximação).
- Stats do detalhe calculados com a natureza em divisão inteira, como nos jogos.

### Corrigido

- Contraste do texto primário no tema escuro (chips selecionados, selo "Só Sword"): 4,43:1 -> 8,8:1.

## [1.5.0] - 2026-10-23

Aba Rotas na ordem da história, com busca de local e chance separada por condição do encontro.

### Adicionado

- Rotas na ordem em que aparecem no jogo (Pallet Town, Route 1, Viridian City…), não mais em ordem
  alfabética. Jogos com mais de uma região ou DLC ganham seções: Johto e Kanto em
  Gold/Silver/Crystal/HGSS, Ilhas Sevii em FireRed/LeafGreen, Isle of Armor e Crown Tundra em
  Sword/Shield. Black 2/White 2 seguem o caminho próprio, a partir de Aspertia. Lendários errantes
  e lojas ficam em "Outros encontros", no fim.
- Busca de local na aba Rotas, sem diferenciar maiúsculas nem acentos.
- Chance por condição do encontro: hora do dia, estação, dia da semana, swarm, rádio de
  Hoenn/Sinnoh, Poké Radar, jogo no slot 2 e tipo de árvore no Headbutt (ex.: "Grama · noite 15% ·
  manhã/dia 5%"). Swarm, rádio, radar e slot 2 só aparecem quando o Pokémon depende deles ou a
  chance sobe pelo menos 10 pontos.

### Corrigido

- Chance inflada nas rotas: condições que se excluem eram somadas (o Pidgey da Rota 29 em Gold
  aparecia com 100%; são 55% de manhã e de dia e nada à noite).
- Na lista de uma rota, a imagem do Pokémon ocupava a linha inteira e cortava os nomes dos métodos.

## [1.4.0] - 2026-10-23

Sons opcionais, revisão completa de acessibilidade (axe zerado com sheets e dialogs abertos) e
carregamento inicial 31% menor.

### Adicionado

- Botão de som no cabeçalho de todas as telas e, na primeira visita, um aviso "Toque aqui para
  ativar os sons dos Pokémon" (some ao ativar, fechar, apertar Esc ou trocar de tela).
- Botão "Fechar" nos avisos (snackbars); avisos longos ficam até a pessoa fechar.
- Aviso quando compartilhar um link falha.

### Alterado

- Os gritos começam desligados. Tocar no card, ir ao vizinho ou abrir pela URL só toca com o som
  ligado; o alto-falante do detalhe e a dica do quiz tocam sempre. Quem já tinha reativado o som
  continua com ele.
- Acessibilidade:
  - Sheets e dialogs devolvem o foco a quem os abriu e têm nome acessível.
  - Seleção exposta a leitores de tela: botões de alternância e chips informam se estão
    pressionados; jogo e idioma são radio, versões são checkbox.
  - Trocar de Pokémon no detalhe (vizinho, swipe, evolução) leva o foco ao nome ou o anuncia.
  - O foco não se perde quando o botão focado some (quiz, caçada shiny, time, comparador).
  - Avisos, erros e o resumo da calculadora de tipos são anunciados por uma região viva única;
    os "Carregando" repetidos dos esqueletos saíram.
  - Quiz mostra certo/errado com ícone e texto, não só cor.
  - Comparador e tabela de defesas do time são tabelas de verdade; seções com h2.
  - Textos em inglês da PokéAPI marcados com `lang`.
  - O título da aba acompanha o idioma.
- Performance:
  - Abertura: de 1.283 KB para 885 KB de JS+CSS (gzip: 323 → 253 KB). Rotas, idiomas e sheets
    raros carregam sob demanda.
  - Preconnect para a PokéAPI e o proxy de imagens; registro do service worker sem bloquear a
    pintura.
  - Marcar um capturado re-renderiza só aquele card; artwork com `<img>` nativo (lazy, com
    tamanho reservado).
  - No detalhe, o artwork baixa junto com os dados, com prioridade alta, e os locais de encontro
    (até ~500 KB) só quando a lista chega perto da tela.
  - Detalhes guardados sem reatividade profunda e com limite de 30 por sessão.
  - Caixas fora da tela não são diagramadas.
  - Áreas de uma rota baixadas no máximo 4 por vez.
  - Nomes em espanhol de habilidades e golpes vêm dos dados gerados.
  - Ícones do manifest recomprimidos sem perda (−61 KB).

### Corrigido

- Contraste do chip de Pokédex selecionado no tema escuro, da contagem do filtro de versões e do
  subtítulo do idioma ativo.
- Membros do time eram todos anunciados como "Abrir o time".
- Imagens ao lado do nome escrito eram lidas duas vezes ("Pikachu Pikachu").
- O primeiro toque para marcar um capturado não animava.
- Alvos de toque pequenos (remover do time e do comparador, "outros jogos" da evolução).

## [1.3.0] - 2026-10-23

Tela de detalhes completa, ferramentas novas (tipos, comparação, quiz), recursos de coleção
(caixas, shiny, backup), acessibilidade revisada e imagens ~10× menores.

### Adicionado

#### Tela de detalhes

- Fraquezas e resistências (4×, 2×, ½, ¼, imune) com a tabela de tipos da geração do jogo.
- Golpes por jogo: por nível, TM/HM, ovo, tutor e outros, com tipo, categoria, poder, precisão e PP
  daquele jogo (inclusive valores antigos, como Karate Chop Normal na 1ª geração).
- Treino (EVs ao derrotar, exp. base, taxa de captura com a chance aproximada, felicidade base,
  curva de crescimento) e reprodução (grupos de ovo, gênero, ciclos/passos e a lista de Pokémon
  compatíveis para cruzar).
- Texto da Pokédex do jogo selecionado e todas as entradas por versão.
- Botão para ver o artwork shiny e stats mínimos/máximos nos níveis 50 e 100.
- Sheet de habilidade com a descrição e todos os Pokémon que a têm.
- Botões de comparar e de compartilhar no cabeçalho; deslizar para os lados vai ao anterior/próximo.

#### Listagem e coleção

- Filtros e ordenação ("Filtros"): ordenar por número, nome, total, cada stat, altura ou peso (o card
  mostra o valor) e filtrar por geração, categoria, "fraco a", habilidade, total mínimo e favoritos,
  tudo na URL. Também no team builder.
- Favoritos: coração no detalhe e atalho no menu (`/?fav=1`).
- Caixas de 30 estilo Pokémon HOME para living dex (`?layout=boxes`), com capturados por caixa.
- Capturados na aba Rotas: Poké Bola por Pokémon, contagem por rota e opção de esconder capturados.
- Shiny capturado (separado da captura normal) e contador de shiny hunt por jogo, com Shiny Charm,
  método Masuda, chance por encontro e probabilidade acumulada.
- Backup de capturados, shinies, favoritos e caçadas por arquivo JSON e por link (`/?backup=`),
  com a opção de somar ou substituir ao importar.

#### Ferramentas

- Calculadora de tipos (`/types`): defesa, ataque e tabela 18×18, com as tabelas da 1ª geração, da
  2ª à 5ª e da 6ª em diante.
- Comparação de até 3 Pokémon lado a lado (`/compare`).
- Quiz "Quem é esse Pokémon?" (`/quiz`) com silhueta, grito como dica, filtro por geração e recorde.
- Pokémon aleatório.
- Team builder: copiar e importar no formato do Pokémon Showdown, compartilhar o time e sugestões de
  Pokémon que resistem às fraquezas do time.

#### Navegação e app

- Menu lateral com navegação, idioma, tema manual (sistema, claro ou escuro), backup e sobre.
- Compartilhar pela folha nativa (ou copiando o link), botão voltar ao topo e aviso de offline.
- Manifest com atalhos (time, tipos, favoritos, quiz) e capturas de tela para a instalação.
- Acessibilidade: botão "Pular para o conteúdo", foco no título ao trocar de tela (e no card aberto
  ao voltar para a lista) e anúncio da quantidade de resultados para leitores de tela.

#### Projeto

- Testes de unidade com Vitest e CI no GitHub Actions (lint, type-check, testes e build).
- Geradores de dados em `scripts/`: tabelas da PokéAPI (`src/data/generated/`) e rotas por jogo,
  com o procedimento dos dados da Bulbapedia documentado em `scripts/README.md`.

### Alterado

- O team builder, o detalhe e o filtro "fraco a" usam a tabela de tipos e os tipos dos Pokémon da
  geração do jogo selecionado (ex.: sem Fada antes da 6ª geração, Clefairy Normal em Red/Blue).
- Artworks em WebP redimensionado pelo proxy wsrv.nl, em três larguras fixas, com o PNG original
  como plano B: o primeiro lote da Pokédex baixa ~70 KB de imagens em vez de ~700 KB, e o cache de
  artworks deixa de ocupar ~24 MB (o cache antigo é apagado).
- Contraste revisado (WCAG AA): chips de tipo com texto claro ou escuro conforme a cor,
  multiplicadores e textos secundários mais fortes, chip "secundário" do tema escuro com texto
  escuro. No seletor de tipos, os não escolhidos deixaram de ficar esmaecidos.
- O card da Pokédex virou um link de verdade (abre em nova aba com cmd/ctrl+clique).
- Os botões de idioma e "Sobre" do cabeçalho foram para o menu lateral.
- Animação de captura com a Web Animations API, sem o `@vueuse/motion` (~12 KB gz a menos no JS
  inicial), e `content-visibility` nos cards da grade.
- Rotas regeneradas: entram Birth Island e Navel Rock (Emerald) e Trainers' School (Ultra Sun/Moon).

### Corrigido

- Cards, estágios da evolução, membros do time e Pokémon das rotas não eram alcançáveis pelo
  teclado nem anunciados como botão/link.
- Zoom bloqueado (`user-scalable=no`) e orientação travada em retrato no manifest.
- Chips de filtro sem papel de botão para o leitor de tela.
- Poké Bola de captura com rótulo que mudava junto com o estado; agora diz qual Pokémon é e usa só
  o `aria-pressed`, e o ícone desmarcado ficou mais visível.
- Forma atual nas formas alternativas aparecia desabilitada e quase ilegível.

### Removido

- Dependência `@vueuse/motion`.

## [1.2.0] - 2026-09-12

### Adicionado

- Aba **Rotas** na Home (com um jogo selecionado): os locais do jogo com encontro, cada um com os
  Pokémon, a faixa de nível e a chance por método (ex.: "Grama 50%"), carregados ao abrir a rota.
  Lista de locais gerada a partir de `/location-area` da PokéAPI (`src/data/routes.ts`).
- Rotas de Brilliant Diamond / Shining Pearl, que a PokéAPI não tem, a partir da Bulbapedia
  (`src/data/routes-bdsp.ts`), com os métodos "Enxame" e "Poké Radar".

## [1.1.0] - 2026-09-11

### Adicionado

- Idioma **Español**: interface em espanhol e, quando a PokéAPI tem, nome, categoria e descrição da
  espécie e nomes de habilidades, itens e golpes em espanhol (buscados sob demanda).
- Animações: transição entre telas, entrada do artwork, "pop" da Poké Bola ao capturar, estágios da
  evolução em cascata com destaque no atual e entrada/saída dos membros do time. Todas respeitam
  "reduzir movimento" do sistema.

### Corrigido

- Navegação travando com a transição de página nas telas carregadas sob demanda, e ajustes nas
  animações de captura, da evolução e do time.

## [1.0.0] - 2026-09-11

Primeira versão estável da Pokédex em formato de PWA, consumindo a [PokéAPI](https://pokeapi.co/).

### Adicionado

#### Listagem e busca

- Listagem de todos os Pokémon com scroll infinito (lotes de 24) e cards no padrão Material
  Design 3, com artwork oficial, número, nome e tipos.
- Busca por nome (parcial) ou por número da Pokédex, refletida na URL (`?q=`).
- Filtro por tipo com até dois tipos combinados (`?type=water,ground`), sem requisição extra.
- Tela inicial mantida em `KeepAlive` para preservar a posição do scroll ao voltar dos detalhes.

#### Pokédex por jogo

- Seleção de qualquer jogo da série principal, de Red/Blue a Legends: Z-A, com a Pokédex
  regional na ordem do jogo e o número regional em destaque.
- Chips para alternar entre as Pokédex de jogos com mais de uma (Kalos, ilhas de Alola, DLCs de
  Galar e Paldea).
- Formas regionais (Alola, Galar, Hisui, Paldea) exibidas direto no card da região correspondente.
- Estado completo na URL (`?game=&dex=&q=`); ao abrir um Pokémon a partir de um jogo, a tela de
  detalhes mostra o número regional e o anterior/próximo seguem a ordem daquela Pokédex.

#### Tela de detalhes

- Artwork, categoria da espécie, descrição da Pokédex, altura/peso, gênero, grupos de ovo,
  habilidades (com a oculta marcada), stats base com barras, formas alternativas e navegação
  anterior/próximo. Aceita número ou nome na rota (`/pokemon/:id`).
- Cadeia de evolução com o "como evoluir" descrito para todos os gatilhos da PokéAPI (nível,
  item, troca, amizade, local, hora do dia, golpe conhecido, stats, formas regionais…). O método
  dos jogos atuais fica em destaque e os de jogos antigos ficam recolhidos.
- Grito do Pokémon ao abrir a tela, com botão para repetir e para silenciar. O áudio é
  desbloqueado no toque do card para funcionar no iOS.
- Seção "Onde encontrar" com os locais em que o Pokémon aparece, método de encontro (grama,
  surf, pesca, presente, troca, raid…) e faixa de nível. Com um jogo selecionado mostra só os
  locais dele, com botão para ver os outros; sem jogo, agrupa por jogo em painéis. Encontros que
  só existem em uma versão recebem selo (ex.: "Só Sword").

#### Team builder

- Rota `/team` para montar um time de até 6 Pokémon a partir da mesma listagem filtrada
  (jogo, Pokédex, versão, tipo, busca, capturados).
- Bandeja fixa no rodapé com os 6 slots no celular (abre um sheet com o time completo) e painel
  lateral que acompanha a rolagem no desktop.
- Análise do time: fraquezas, tabela defensiva por tipo de ataque e cobertura ofensiva por STAB,
  com os tipos que ficam sem cobertura.
- Time guardado só na URL (`/team?game=&team=906,909,912`), o que sobrevive a recarregar e
  permite compartilhar o link.

#### Exclusivos de versão

- Selo "Só Sword"/"Só Shield" (e equivalentes) no card e no hero dos detalhes quando a espécie só
  existe em uma das versões do jogo selecionado.
- Chip "Versão" com três grupos (ambas, só a primeira, só a segunda), contagem por grupo e
  filtro na URL (`?versions=both,sword`). Funciona também no team builder.
- Lista estática gerada a partir da Bulbapedia, já que a PokéAPI não tem esse dado.

#### Capturados por jogo

- Poké Bola em cada card e no hero dos detalhes para marcar o Pokémon como capturado no jogo
  selecionado.
- Chips "Capturados" e "Faltam" com contagem da Pokédex atual e filtro na URL (`?caught=`).
- Marcação por espécie, salva no aparelho em um bitset base64 (~170 bytes por jogo).

#### Idioma, tema e PWA

- Alternância entre Português (pt-BR) e English no cabeçalho, começando no idioma do aparelho.
  Em inglês, tipos, stats, grupos de ovo e frases de evolução também são traduzidos.
- Tema claro/escuro seguindo a preferência do sistema.
- Instalável no iOS/Android como app (manifest + service worker) e funcionamento offline:
  índice e mapa de tipos em `localStorage`; Pokédex, espécies, detalhes, locais, artworks e gritos
  em caches do service worker com limites de entradas e validade.
- Tela "Sobre" e rodapé com autor, repositório e fontes de dados.
- Deploy configurado para a Vercel (rewrites de SPA, `sw.js` sem cache, content-type do manifest).

### Limitações conhecidas

- A PokéAPI não tem textos em português: descrição da Pokédex, categoria, habilidades, golpes,
  itens e locais ficam em inglês mesmo no modo Português.
- A lista de jogos e a de exclusivos são estáticas e precisam ser atualizadas manualmente.
- Os locais de encontro cobrem as gerações 1 a 7 e Sword/Shield; a PokéAPI ainda não tem esse
  dado para BDSP, Legends: Arceus, Scarlet/Violet e Legends: Z-A.
- As marcações de captura ficam só no aparelho, sem sincronização entre dispositivos.
- Os gritos vêm só em `.ogg`; em navegadores sem suporte o botão de som não aparece.

[Não lançado]: https://github.com/sudjoao/pokeinfo-pwa/compare/v2.0.1...HEAD
[2.0.1]: https://github.com/sudjoao/pokeinfo-pwa/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.25.0...v2.0.0
[1.25.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.24.0...v1.25.0
[1.24.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.23.0...v1.24.0
[1.23.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.22.0...v1.23.0
[1.22.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.21.0...v1.22.0
[1.21.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.20.0...v1.21.0
[1.20.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.19.0...v1.20.0
[1.19.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.18.2...v1.19.0
[1.18.2]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.18.1...v1.18.2
[1.18.1]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.18.0...v1.18.1
[1.18.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.17.0...v1.18.0
[1.17.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.16.0...v1.17.0
[1.16.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.15.0...v1.16.0
[1.15.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.14.1...v1.15.0
[1.14.1]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.14.0...v1.14.1
[1.14.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.13.0...v1.14.0
[1.13.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.12.0...v1.13.0
[1.12.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.11.3...v1.12.0
[1.11.3]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.11.2...v1.11.3
[1.11.2]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.11.1...v1.11.2
[1.11.1]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.11.0...v1.11.1
[1.11.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.10.0...v1.11.0
[1.10.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.9.2...v1.10.0
[1.9.2]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.9.1...v1.9.2
[1.9.1]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.9.0...v1.9.1
[1.9.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.7.1...v1.8.0
[1.7.1]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.7.0...v1.7.1
[1.7.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/sudjoao/pokeinfo-pwa/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/sudjoao/pokeinfo-pwa/releases/tag/v1.0.0
