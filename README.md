# PokeInfo

Pokédex em formato de **PWA** (Progressive Web App) para consultar informações sobre Pokémon:
tipos, número na Pokédex, stats, habilidades e cadeias de evolução, com Pokédex por jogo, coleção
(capturados, shinies, favoritos e time), ferramentas de consulta (golpes, itens, calculadora e tabela
de tipos, comparar, naturezas e IVs, velocidade) e jogos (Pokémon do dia e quiz). Feita para ser
instalada na tela inicial do iPhone e funcionar mesmo offline, consumindo dados da
[PokéAPI](https://pokeapi.co/).

## Funcionalidades

- Listagem de todos os Pokémon com **scroll infinito** (lotes de 24).
- **Busca** por nome (parcial, ex.: `pika`; sem distinguir acento, espaço, ponto ou apóstrofo:
  `mr mime`, `flabebe`, `farfetch'd`) ou por número da Pokédex (ex.: `25` ou `#025`), refletida na
  URL (`?q=pika`).
- **Pokédex por jogo**: escolha um jogo da série principal (de Red/Blue a Legends: Z-A) e veja a
  Pokédex regional dele na ordem do jogo, com o número regional em destaque e o nacional ao lado.
  Jogos com mais de uma Pokédex (Kalos, ilhas de Alola, DLCs de Galar e Paldea…) ganham chips para
  alternar entre elas. Nas regiões com formas regionais (Alola, Galar, Hisui, Paldea) o card já
  mostra a forma daquela região. A busca numérica acha o número regional e também o nacional. Tudo fica na URL
  (`?game=sword-shield&dex=crown-tundra&q=snom`). Ao abrir um Pokémon a partir de um jogo, a tela
  de detalhes mostra o número regional e o anterior/próximo seguem a ordem da Pokédex daquele jogo.
- Cards no padrão **Material Design 3** com artwork oficial, número, nome e tipos traduzidos.
- **Tela de detalhes** (`/pokemon/:id`, aceita número ou nome): artwork (com botão para ver a versão
  shiny), categoria da espécie, altura/peso, habilidades (com a oculta marcada), stats base com barras,
  formas alternativas e navegação anterior/próximo. A ficha segue a ordem do que se consulta durante
  o jogo: hero (com os botões **Capturado**, **No time** e favorito), formas, fraquezas, evolução,
  onde encontrar, stats e habilidades e golpes; o resto (Pokédex, dados, treino, reprodução, itens,
  mudanças entre gerações, sprites e a caçada de shiny sem contador) fica em **Mais detalhes**,
  recolhido (o aparelho lembra se ficou aberto). Chips grudados levam a cada seção (`#evolution`,
  `#locations`…). No celular, a cadeia de evolução sem ramificação cabe numa linha. Também:
  - **Pokédex por jogo**: com um jogo selecionado, o texto da Pokédex é o de uma versão dele; dá para
    abrir todas as entradas (textos repetidos entre versões aparecem uma vez só).
  - **Fraquezas e resistências** (4×, 2×, ½, ¼, imune) com a tabela de tipos da geração do jogo.
  - **Stats mínimos e máximos** nos níveis 50 e 100 (natureza, IV e EV extremos).
  - **Treino** (EVs ao derrotar, exp. base, taxa de captura, felicidade base, curva de crescimento)
    com a **calculadora de captura** (bola, HP, status, nível, turno; fórmula da geração do jogo, e a
    Repeat Ball usa o "capturado" do app) e **reprodução** (grupos de ovo, gênero, ciclos/passos e a lista de
    Pokémon compatíveis para cruzar, vinda de `/egg-group`).
  - **Habilidades**: tocar numa habilidade abre a descrição e todos os Pokémon que a têm.
  - **Golpes por jogo**: por nível, TM/HM, ovo, tutor e outros, com tipo, categoria, poder, precisão
    e PP do jogo escolhido (inclusive valores antigos, como Karate Chop Normal na 1ª geração). Os
    golpes já vêm em `/pokemon/{id}`; os dados de cada golpe ficam numa tabela gerada
    (`src/data/generated/moves.ts`), carregada num chunk próprio. Cada golpe é um link para a
    página dele.
  - **Sprites nos jogos** (da 1ª geração à atual, com shiny e GIFs animados), **itens segurados**
    pelos selvagens com a chance em cada versão (Light Ball: Sword 5% · Shield 1%) e **mudanças
    entre gerações** (tipos, habilidades e stats antigos, como Clefairy Normal até a 5ª geração),
    tudo do mesmo `/pokemon/{id}`, sem requisição a mais.
- **Cadeia de evolução** com o "como evoluir" em português para todos os gatilhos da PokéAPI
  (nível, item, troca, amizade, local, hora do dia, golpe conhecido, stats, formas regionais…).
  O método padrão dos jogos atuais fica em destaque; métodos de jogos antigos ficam recolhidos
  (no celular, num menu "+N").
- **Grito do Pokémon**: começa desligado; o botão de som no cabeçalho liga os gritos ao abrir
  um Pokémon (um aviso aponta para ele na primeira visita). O alto-falante do detalhe toca sempre.
- **Onde encontrar**: a tela de detalhes lista os locais em que o Pokémon aparece, com método de
  encontro (grama, surf, pesca, presente, troca, raid…) e faixa de nível. Ao abrir a partir de um
  jogo, mostra só os locais daquele jogo (com um botão para ver os outros); sem jogo, agrupa por
  jogo em painéis. Quando o encontro só existe em uma das versões, a linha ganha o selo "Só Sword".
  Vem de `/pokemon/{id}/encounters` (uma requisição por Pokémon, só na tela de detalhes). Para
  Brilliant Diamond / Shining Pearl, Legends: Arceus, Scarlet / Violet e Legends: Z-A, que a
  PokéAPI não cobre, os locais vêm da Bulbapedia (texto em inglês, sem nível nem chance, com selos
  de versão e de DLC), gerados em build e separados por faixa de espécies (3 a 9 KB gz por arquivo).
- **Filtro por tipo**: chip "Tipo" abre um seletor com os 18 tipos; dá para escolher até dois
  (o Pokémon precisa ter os dois, ex.: Água/Terra). Combina com jogo, busca e captura e vai na URL
  (`?type=water,ground`). Não faz requisição: usa o mapa de tipos embutido no app.
- **Filtros e ordenação** (valem também na aba Time): ordenar por número, nome, total de stats, cada
  stat, altura ou peso (botão da barra da lista; o card mostra o valor); chip "Geração" com a região
  e a contagem de cada uma (as formas regionais, megas e Gigantamax contam na geração em que
  estrearam); e, no chip "Filtros", megas, categoria (lendário, mítico, bebê, comum), "fraco a" um tipo (com a tabela da geração do jogo), habilidade,
  total mínimo e só favoritos. Tudo na URL (`?sort=total&desc=1&gen=1&cat=legendary`). Os stats e
  habilidades vêm de uma tabela gerada (~26 KB gz) baixada só quando algum desses filtros é usado.
- **Favoritos**: coração no detalhe; o menu tem o atalho "Favoritos" (`/?fav=1`).
- **Calculadora de tipos** (`/types`): defesa (até 2 tipos), ataque (1 tipo) e a tabela 18×18, com as
  tabelas da 1ª geração, da 2ª à 5ª e da 6ª em diante; tudo na URL para compartilhar o cálculo. Na
  defesa, "Usar os tipos de um Pokémon" preenche os tipos de quem foi escolhido. A tabela tem item
  próprio no menu e atalho no ícone instalado (**Tabela de tipos**, `/types?mode=chart`).
- **Comparar** (`/compare?ids=6,9,3`): até 3 Pokémon lado a lado (stats com o maior destacado, total,
  altura, peso, habilidades e fraquezas, com o multiplicador dentro da chip do tipo). O nome de cada
  coluna fica preso no topo ao rolar, e o menu ⋮ da coluna move ou remove. Atalhos "Do seu time" e
  "Vistos recentemente" adicionam com um toque. O detalhe tem um botão que já abre a comparação.
- **Golpes** (`/moves`): todos os golpes aprendíveis com busca e uma linha de chips (jogo, tipo,
  categoria e ordenação por poder, precisão ou PP), com os valores do jogo escolhido; o cabeçalho
  da tabela fica preso ao rolar. O modo **Quem aprende**
  cruza até 4 golpes num jogo (Earthquake + Ice Beam em Scarlet/Violet). A página do golpe
  (`/move/:slug`) tem efeito, chance de efeito secundário, prioridade, alvo, TM do jogo, histórico
  de valores e quem aprende por nível, TM, ovo e tutor. Os learnsets vêm de arquivos gerados, um por
  jogo, baixados só quando aquele jogo é pedido.
- **Itens e berries** (`/items`, `/item/:slug`): os ~1.600 itens dos jogos, com busca e chips de
  jogo e bolso;
  cada item mostra efeito, preço, Fling e quem segura na natureza; berries têm firmeza, sabores,
  crescimento e Natural Gift.
- **Naturezas e IVs** (`/stats`): tabela 5×5 das naturezas com os sabores e uma calculadora que, com
  nível, natureza, EVs e os stats do jogo, dá a faixa de cada IV (estreitada pela característica),
  ou faz o inverso. Tocar uma natureza na tabela leva ela para a calculadora.
- **Velocidade** (`/speed`): speed tiers no nível 50 ou 100 (mín, neutro, máx, máx com natureza),
  por jogo, e o time destacado (atalho no painel do time). Chips de nível, "Modificadores" (Choice
  Scarf, Tailwind, paralisia e estágios, num painel), Trick Room e jogo.
- **Pokémon do dia** (`/daily`): adivinhe o Pokémon em até 8 palpites com pistas de geração, tipos,
  altura, peso e total de stats. O mesmo para todos no mesmo dia, sem servidor (a data escolhe uma
  posição numa permutação fixa das 1.025 espécies); resultado em emojis para compartilhar,
  estatísticas salvas e no backup, e modo treino. Os palpites ficam numa tabela compacta (uma linha
  cada) e o card "O que você já sabe" junta as pistas (faixas e tipos descartados); as regras e a
  legenda ficam em "Como jogar" (?). Enquanto o desafio do dia não termina, o item no menu tem um
  ponto.
- **Quem é esse Pokémon?** (`/quiz`): silhueta com 4 opções, grito como dica, chip de geração
  (o mesmo sheet da Home), sequência e recorde no canto da imagem, salvos no aparelho. Ao acertar,
  a próxima pergunta vem sozinha em 1,5 s (dá para desligar). O menu também tem "Pokémon aleatório".
- **Team builder** (aba "Time" da Home, `/?tab=team`): monte um time de até 6 Pokémon tocando nos
  cards da mesma listagem filtrada (jogo, Pokédex, versão, tipo, busca, capturados), numa grade
  compacta de 3 colunas no celular. No celular, uma bandeja fixa no rodapé
  mostra os 6 slots enquanto a lista rola e abre um sheet com o time completo; no desktop, o time
  fica num painel lateral que acompanha a rolagem. Nos dois casos aparecem as fraquezas do time,
  a tabela defensiva (quanto cada tipo de ataque causa em cada membro) e a cobertura ofensiva por
  STAB (tipos que o time acerta de forma super efetiva e os que ficam sem cobertura). O time fica
  **salvo no aparelho, um por jogo** (e entra no backup e na sincronização com a conta), e a bandeja
  resume as fraquezas em comum. O link compartilhado (`/?tab=team&game=scarlet-violet&team=906,909,912`;
  o antigo `/team?...` redireciona) carrega o time no jogo dele, com desfazer se já havia outro. A análise usa a tabela de tipos da geração do jogo selecionado.
  O time pode ser **copiado e importado no formato do Pokémon Showdown** (só as espécies; itens,
  golpes e EVs são ignorados na importação), e o painel sugere Pokémon da lista atual que
  **resistem às fraquezas do time** sem serem fracos a elas (tocar adiciona).
- **Exclusivos de versão**: com um jogo de duas versões selecionado (Sword/Shield, Scarlet/Violet…),
  o card mostra um selo "Só Sword" quando a espécie só existe naquela versão, e a chip "Versão" abre
  um seletor com três grupos que cobrem a Pokédex inteira: "Sword e Shield", "Só Sword" e "Só Shield",
  cada um com a contagem da Pokédex atual. Dá para marcar um ou mais grupos; sem marcação aparecem
  todos (`?versions=both,sword`). A tela de detalhes mostra a mesma informação no hero. Funciona também na aba Time. A lista é estática
  (`src/data/exclusives.ts`, gerada a partir da Bulbapedia), porque a PokéAPI não tem esse dado:
  os encontros por área são incompletos nas gerações 8 e 9 e não cobrem presentes, fósseis e evoluções.
- **Capturados por jogo**: com um jogo selecionado, cada card ganha uma Poké Bola para marcar o
  Pokémon como capturado naquele jogo (também no hero da tela de detalhes). Chips "Capturados" e
  "Faltam" filtram a lista e mostram a contagem da Pokédex atual; o filtro vai na URL (`?caught=0`).
  A marcação é por espécie, então as ilhas de Alola e as formas regionais compartilham o mesmo
  estado dentro de um jogo. Fica salva no aparelho em um bitset base64 (~170 bytes por jogo).
  Na aba **Rotas** cada Pokémon também tem a Poké Bola, a rota mostra quantos já foram capturados
  ("3/14") e dá para esconder os capturados.
- **Rotas**: com um jogo com dados de encontro selecionado, a aba **Rotas** lista os locais na ordem
  da história (Pallet Town, Route 1, Viridian City…), divididos por região ou DLC quando o jogo tem
  mais de uma (Johto/Kanto, Ilhas Sevii, Isle of Armor, Crown Tundra), com busca pelo nome. Cada
  local mostra os Pokémon com nível e chance por método, separada por condição quando ela muda:
  hora do dia, estação, swarm, rádio, Poké Radar, slot 2 e tipo de árvore no Headbutt
  ("Grama · noite 15% · manhã/dia 5%"). A ordem é escrita à mão em `src/data/routeOrder.ts`,
  porque a PokéAPI não tem esse dado.
- **Mapa das rotas**: a aba Rotas alterna entre lista e **mapa** (a escolha fica salva). Cada região
  tem um mapa próprio, esquemático (cidades como estações, rotas como linhas com a placa do número,
  rotas por mar tracejadas, cavernas/florestas/torres com ícone), em `src/data/maps/` (um arquivo
  por região, baixado só ao abrir o mapa dela; formato em `src/data/maps/types.ts`). Jogos com mais
  de uma parte (Johto/Kanto, Ilhas Sevii, DLCs de Galar) trocam de mapa por botões. Tocar num local
  abre os Pokémon dele, com anterior/próximo na ordem da história; locais sem Pokémon no jogo
  ficam apagados, os completos ganham um selo verde e a busca destaca os resultados. Zoom por
  botões, pinça e Ctrl + roda; arrastar com o mouse. Um teste
  (`utils/__tests__/routeMap.spec.ts`) garante que todo local com dado está no mapa (ou na lista
  "Fora do mapa", para navio, céu e eventos).
  Dois estilos, escolhidos abaixo do mapa e salvos no aparelho: **Clássico** (padrão), com a cara
  do mapa de bolso dos jogos (as manchas de terreno viram blocos de pixel em `pixelTerrain`,
  `utils/routeMap.ts`, com água rasa na costa, cidades quadradas e estradas largas), e
  **Esquemático**, o desenho liso. Os dois são desenho próprio: o app não usa a arte oficial dos
  mapas. No `npm run dev`, um painel **DEV** abaixo do mapa põe por baixo dos marcadores uma
  imagem da pasta `dev-maps/` (fora do git e do build), para comparar com o mapa oficial; ver
  `dev-maps/README.md`.
- **Shiny**: com um jogo selecionado (2ª geração em diante), o detalhe tem um card para marcar o shiny
  como capturado (separado da captura normal) e um contador de encontros com Shiny Charm e método
  Masuda, mostrando a chance por encontro do jogo (1/8192 até a 5ª geração, 1/4096 depois) e a
  probabilidade de já ter achado. Fica salvo no aparelho e entra no backup.
- **Caixas (living dex)**: um botão alterna a lista entre cards e caixas de 30 (6×5, como no Pokémon
  HOME), na ordem da Pokédex atual e com os filtros aplicados (`?layout=boxes`). Cada caixa mostra o
  intervalo de números e quantos foram capturados; com um jogo selecionado, tocar marca/desmarca.
- **Backup**: em menu (☰) → Ajustes, "Backup dos dados" baixa um JSON com capturados, shinies capturados,
  favoritos, caçadas e times, importa esse arquivo e gera um **link** (`/?backup=...`, ~200 caracteres por
  jogo marcado) que, aberto em outro aparelho, pergunta se deve somar ou substituir os dados. O
  link também aparece como **QR code**, para passar os dados apontando a câmera.
- **Conta Google (opcional)**: o botão de conta no cabeçalho da Pokédex ("Entrar com o Google") guarda capturados, shinies, favoritos,
  caçadas e o Pokémon do dia na conta (Supabase) e sincroniza o Mac e o iPhone. O app continua
  funcionando no aparelho e sem internet; a conta recebe uma cópia em segundo plano, com mescla de
  3 vias para não perder marcações feitas offline nos dois aparelhos. Sair mantém os dados no
  aparelho; dá para excluir a conta pelo app. Detalhes e configuração em
  [`supabase/README.md`](supabase/README.md).
- **Menu lateral** só com navegação, em grupos que cabem sem rolar no celular: Coleção (Pokédex,
  Favoritos, Time), Consulta (Golpes, Itens, Calculadora e Tabela de tipos, Comparar), Calculadoras (Naturezas e IVs,
  Velocidade) e Jogos (Pokémon do dia, quiz, aleatório). No fim, **Ajustes** abre um painel com
  **tema** (sistema, claro ou escuro, salvo no aparelho), sons dos Pokémon, idioma, conta, backup,
  uso offline, instalar o app e créditos.
- **Idioma** (em Ajustes) alterna entre *Português* (interface em pt-BR, com os textos que só
  existem em inglês na PokéAPI mantidos assim) e *English* (tudo em inglês, inclusive tipos, stats,
  grupos de ovo e as frases de evolução). Começa no idioma do aparelho e a escolha fica salva.
- Tema claro/escuro seguindo a preferência do sistema (ou escolhido em Ajustes).
- **Vistos recentemente** (faixa no topo da Pokédex) e **buscas recentes** (ao focar a busca vazia),
  salvos no aparelho e fora do backup.
- **Compartilhar** o Pokémon ou o time pela folha nativa do aparelho (link ou **imagem** PNG gerada
  no aparelho, com prévia antes de enviar), **deslizar**
  para os lados no detalhe para ir ao anterior/próximo, botão **voltar ao topo** nas listas longas e
  aviso quando o aparelho está **offline**.
- **Instalação**: logo própria em todos os ícones (favicon, Android com versão maskable, iOS e
  desktop) e telas de abertura do iPhone claras e escuras; o manifest tem atalhos (time, calculadora
  e tabela de tipos, favoritos, Pokémon do dia, quiz) e capturas de tela.
- **Acessibilidade** (WCAG 2.2 AA, verificado com axe nas telas principais nos dois temas): cards,
  estágios da evolução, membros do time e linhas de rota são links/botões nativos, alcançáveis pelo
  teclado (o card da Pokédex é um link de verdade: abre em nova aba com cmd/ctrl+clique); chips de
  tipo com texto claro ou escuro conforme o contraste com a cor do tipo; zoom liberado e orientação
  livre; botão "Pular para o conteúdo"; ao trocar de tela o foco vai para o título (e, ao voltar
  para a lista, para o card que foi aberto); a quantidade de resultados é anunciada ao leitor de
  tela depois de buscar ou filtrar.
- **Offline**: índice e mapa de tipos vêm embutidos no app; artworks e respostas recentes ficam no service worker.
  Em **Usar offline** (menu) dá para baixar, por geração, as fichas completas, as imagens e os gritos
  (com estimativa de tamanho, progresso, cancelar/retomar e apagar), guardados em caches próprios.
- Instalável no iOS/Android como app (manifest + service worker).

### Limitações conhecidas

- A PokéAPI não tem textos em português: mesmo no modo *Português*, descrição da Pokédex, categoria
  da espécie, nomes de habilidades, golpes, itens e locais ficam em inglês (como nos jogos).
- Legends: Z-A ainda não tem golpes na PokéAPI (nem no REST), então a busca "quem aprende" e os
  aprendizes por jogo não incluem esse jogo.
- A lista de jogos é estática (`src/data/games.ts`): quando a PokéAPI incluir um jogo novo, é preciso
  adicioná-lo ali. Versões japonesas, Colosseum/XD (sem Pokédex) e jogos fora da série principal
  ficam de fora; DLCs aparecem como Pokédex do jogo base.
- Na Pokédex de Alola o app mostra a forma de Alola mesmo quando a forma de Kanto também é obtível.
- Sem entrar com o Google, as marcações ficam só no aparelho (o backup por arquivo ou link faz a
  ponte). Com a conta, a sincronização acontece ao abrir o app e logo depois de cada marcação, não em
  tempo real.
- Os exclusivos de versão são por espécie: uma espécie com uma forma em cada versão (Basculin,
  Tauros de Paldea, Kyurem…) não conta como exclusiva. Exclusivos das DLCs e da White Forest entram
  no jogo base, e Red/Blue segue a distribuição internacional. Jogos de versão única (Yellow,
  Emerald, Platinum, Legends) não têm o filtro.
- A análise de tipos segue a geração do jogo selecionado (tabela da 1ª geração, da 2ª à 5ª e da 6ª em
  diante, e os tipos antigos de Pokémon como Clefairy e Magnemite), a partir das tabelas geradas em
  `src/data/generated/`. A cobertura ofensiva olha só os tipos do próprio Pokémon (STAB), não os
  golpes que ele aprende, e cada tipo defensor isolado.
- Os locais de encontro da PokéAPI cobrem as gerações 1 a 7 e Sword/Shield (com as DLCs) e só
  listam encontros selvagens, presentes e trocas (evoluções e ovos não entram). Brilliant Diamond /
  Shining Pearl, Legends: Arceus, Scarlet / Violet e Legends: Z-A vêm da seção "Game locations" da
  Bulbapedia (`scripts/gen-locations.mjs`), como a wiki escreve: regiões, raids, trocas e
  evoluções, em inglês.
  O nome da área é montado a partir do slug da API (`kanto-route-1-area` → "Kanto Route 1").
- Os gritos vêm só em `.ogg` (Vorbis). Safari toca a partir do macOS 14.1 / iOS 17.4 (suporte
  completo no 18.4); em navegadores sem suporte o botão de som não aparece. No iOS o áudio só
  toca depois de um toque do usuário, por isso o grito é disparado no toque do card, e o botão
  lateral de silencioso do iPhone também silencia o app.
- O grito é baixado com `fetch` e tocado por blob, em vez de apontar o `<audio>` para a URL:
  o Safari pede mídia por faixas (`Range`) e o cache do service worker guardaria só a primeira
  resposta parcial, deixando o som mudo nas próximas visitas.

## Dados gerados

`scripts/gen-pokemon-data.mjs` monta `src/data/generated/` a partir da PokéAPI: stats, altura, peso,
geração, flags e habilidades de todos os Pokémon (`pokemon.ts`), golpes com os valores antigos
(`moves.ts`) e as exceções da tabela de tipos e os tipos antigos de Pokémon (`typesPast.ts`). Usa o
GraphQL beta só no script (o app não depende dele) e completa pelo REST o que ainda não estiver lá.
Rodar de novo quando sair jogo ou geração nova: `node scripts/gen-pokemon-data.mjs`.
`scripts/gen-reference-data.mjs` gera os learnsets por jogo (`learnsets/*.ts`, um chunk por jogo, fora
do precache), o índice de itens, as naturezas e as características. As rotas
(`src/data/routes.ts`) vêm de `scripts/gen-routes.mjs` (um teste falha se aparecer local novo fora da
ordem da história em `src/data/routeOrder.ts`); os exclusivos, as rotas de BDSP, os times dos
líderes (`scripts/gen-trainers.mjs`) e os locais dos jogos sem dados da PokéAPI
(`scripts/gen-locations.mjs`) vêm da Bulbapedia, com o procedimento descrito em [`scripts/README.md`](scripts/README.md).

## Tecnologias

| Camada | Ferramenta |
| --- | --- |
| Framework | [Vue 3](https://vuejs.org/) (Composition API + `<script setup>`) e TypeScript |
| Build | [Vite 8](https://vite.dev/) |
| UI / Material Design | [Vuetify 4](https://vuetifyjs.com/) com ícones SVG de [`@mdi/js`](https://pictogrammers.com/library/mdi/); no build, `build/purgeVuetifyUtilities.ts` tira do CSS os utilitários do Vuetify que o código não usa (CSS inicial de 277 KB para 97 KB) e `build/splitMdiIcons.ts` transforma cada ícone importado num módulo próprio, para cada tela baixar só os ícones que usa |
| Estado | [Pinia](https://pinia.vuejs.org/) |
| Idiomas | [vue-i18n](https://vue-i18n.intlify.dev/) (mensagens em `src/locales`, pré-compiladas pelo `unplugin-vue-i18n`) |
| Rotas | [Vue Router](https://router.vuejs.org/) |
| PWA | [vite-plugin-pwa](https://vite-pwa-org.netlify.app/) (Workbox) |
| Dados | [PokéAPI v2](https://pokeapi.co/docs/v2) (imagens redimensionadas pelo [wsrv.nl](https://wsrv.nl/)) |
| QR code | [uqr](https://github.com/unjs/uqr) (MIT, só no backup) |
| Conta e sincronização | [Supabase](https://supabase.com/) (Auth com Google + Postgres com RLS), SDK carregado sob demanda |
| Qualidade | ESLint, oxlint, Prettier, vue-tsc; CodeQL, Dependabot e `npm audit` no CI |
| Deploy | [Vercel](https://vercel.com/) |

## Arquitetura

Os componentes seguem **Atomic Design**; dados e regras ficam fora dos componentes, em
services, store e composables. Só a view (página) fala com o store; os demais componentes
recebem tudo por props e se comunicam por emits.

```
src/
  App.vue                     # casca: menu, Ajustes, avisos, atalhos de teclado
  main.ts                     # boot (idioma pré-carregado, índice e mapa de tipos em paralelo)
  plugins/                    # vuetify.ts (tema, cores, defaults do Material) e i18n.ts
  router/                     # rotas (views sob demanda, exceto a Home), título da aba, jogo salvo
  types/                      # tipos de domínio (PokemonSummary, PokemonType…)
  locales/                    # pt-BR.json (referência dos tipos), en.json, es.json
  data/                       # escritos à mão: jogos e Pokédex (games.ts), tabela de tipos atual,
                              # exclusivos, ordem das rotas, mapas das regiões (maps/), créditos
  data/generated/             # gerados por scripts/ (índice, stats, golpes, learnsets, itens,
                              # megas, locais e líderes); não editar à mão
  services/
    pokeapi/                  # cliente HTTP (SAFE_PATH), DTOs e mapeamento para o domínio
                              # (pokemon, pokedex, species, evolution, encounter, move, item…)
    cloud/                    # cliente Supabase, sincronização da coleção e keep-alive
  stores/                     # Pinia: índice e Pokédex (pokedex), detalhe em memória
                              # (pokemonDetail), coleção (caught, shiny, favorites, teams), daily,
                              # recent, account, reference e vocabulary
  composables/                # lógica reativa: lista e filtros (usePokemonList), detalhe, time,
                              # grito, backup, compartilhar, offline, service worker, gestos…
  utils/                      # funções puras e regras (tipos, evolução, jogos, busca, backup,
                              # sync, daily, speed, stats, captura…); a maior parte dos testes
  components/
    atoms/                    # TypeChip, StatBar, PokemonArtwork, PokemonAvatar, CatchToggle…
    molecules/                # PokemonCard, SearchField, FilterChipRow (linha de chips que rola),
                              # OptionFilterChip, SortChip, GameFilterChip, RecentStrip…
    organisms/                # AppHeader, AppMenu, ListFilters, PokemonGrid, sheets (jogo, tipo,
                              # geração, Ajustes, backup, offline), time, rotas, mapa, cards do detalhe
    templates/                # DefaultLayout (Home) e DetailLayout (voltar + ações + filtros)
  views/                      # uma por rota: Home (em KeepAlive), detalhe, golpes, itens, tipos,
                              # comparar, naturezas e IVs, velocidade, Pokémon do dia, quiz, login
  dev/                        # só no `npm run dev` (mapa oficial por baixo do mapa do app)
build/                        # plugins de build: CSP, purge do CSS do Vuetify, pré-carga do idioma,
                              # um módulo por ícone do @mdi/js
scripts/                      # geradores de dados e da logo/ícones (ver scripts/README.md) e notas
                              # de release
public/                       # logo.svg, ícones, telas de abertura (splash/) e capturas do manifest
```

### Fluxo de dados

1. O índice completo da Pokédex (`{ id, name }` de cada Pokémon e forma) e os tipos de cada um vêm
   embutidos no build (`src/data/generated/dexIndex.ts`, ~9 KB comprimidos, gerado por
   `scripts/gen-dex-index.mjs`): a lista abre sem nenhuma requisição à PokéAPI. Uma vez por semana,
   em segundo plano, o app confere o índice da API (`/pokemon?limit=100000`) atrás de Pokémon
   lançados depois do build e guarda só esses (`pokeinfo:index-extra:v1`).
2. A busca filtra esse índice localmente, sem novas requisições.
   Com um jogo selecionado, a fonte da lista passa a ser a Pokédex regional (`/pokedex/{slug}`,
   uma requisição de 12 a 45 KB por dex), e as formas regionais são resolvidas a partir do
   próprio índice (ex.: `zorua` na dex de Hisui vira `zorua-hisui`).
3. O scroll infinito monta os cards do próximo lote com o índice e o mapa de tipos; só um Pokémon fora
   do mapa (mais novo que o build) busca `/pokemon/{id}`, uma vez, e guarda só os tipos.
4. O artwork é montado a partir do id, sem depender do JSON de detalhe. Ele passa pelo proxy
   [wsrv.nl](https://wsrv.nl/), que redimensiona e converte para WebP em três larguras fixas
   (96, 240 e 480 px, para telas 2×): o PNG original tem 475 px e ~120 KB, o do card fica com ~13 KB.
   Se o proxy falhar, a imagem cai para o PNG original do repositório de sprites.
5. A tela de detalhes busca `/pokemon/{id}`, depois `/pokemon-species/{id}` e
   `/evolution-chain/{id}`; os tipos dos estágios da evolução vêm do mapa de tipos.
   A URL do grito também é derivada do id, o que permite tocá-lo ainda no toque do card.
6. Os locais de encontro vêm de `/pokemon/{id}/encounters` em paralelo com a espécie; a resposta
   crua é repetitiva (uma entrada por área × versão × nível), então o app guarda só uma linha por
   área e por jogo, e as versões da API são mapeadas para os jogos de `data/games.ts`.

### Estratégia de cache

O objetivo é funcionar offline sem inflar o armazenamento do usuário:

| Onde | O que | Limite |
| --- | --- | --- |
| `localStorage` | só os Pokémon mais novos que o build e a data da última conferência (`pokeinfo:index-extra:v1`) | quase sempre ~50 bytes |
| `localStorage` | capturados por jogo (`pokeinfo:caught:v1`), um bitset em base64 por jogo | ~170 bytes por jogo (~4 KB no total) |
| Service worker `pokeapi-index` | resposta do índice (conferência semanal) | 3 entradas, 7 dias |
| Service worker `pokeapi-pokedex` | Pokédex regionais por jogo (12 a 45 KB) | 12 entradas, 30 dias |
| Service worker `pokeapi-species` | espécies e cadeias de evolução (~2 a 50 KB) | 100 entradas, 30 dias |
| Service worker `pokeapi-detail` | respostas de detalhe da PokéAPI (~300 KB cada) | 60 entradas, 30 dias |
| Service worker `pokeapi-encounters` | locais de encontro por Pokémon (1 a 10 KB comprimidos) | 60 entradas, 30 dias |
| Service worker `pokemon-artwork-webp` | artworks em WebP via wsrv.nl (~13 KB no card, ~40 KB no detalhe) | 1.500 entradas, 30 dias |
| Service worker `pokeapi-artwork-v2` | PNG original, só quando o proxy falha (~120 KB cada) | 30 entradas, 30 dias |
| Service worker `pokeapi-cries-v2` | gritos dos Pokémon (~7 KB cada) | 60 entradas, 30 dias |
| Service worker `pokeapi-vocabulary` | habilidades, itens, golpes, berries, máquinas (o `/move` traz os aprendizes) | 300 entradas, 30 dias |
| Service worker `pokeapi-sprites` | sprites por jogo, animados e de itens (1 a 30 KB) | 400 entradas, 30 dias |
| Service worker `generated-learnsets` | learnsets por jogo (5 a 99 KB gz), fora do precache | 30 entradas, 90 dias |
| Caches `pokeinfo-offline-*-v1` | só o que a pessoa baixa em "Usar offline" (fichas, imagens, gritos) | sem limite de entradas; apagar pela sheet |
| `localStorage` | favoritos, shinies, caçadas e times por jogo (`favorites`, `shiny`, `hunts`, `teams`) | poucos KB |
| `localStorage` | Pokémon do dia (`pokeinfo:daily:v1`), quiz e recentes (`pokeinfo:recent:v1`) | poucos KB |
| `localStorage` | preferências: jogo salvo, tema, idioma, som, aba e estilo do mapa, avançar sozinho no quiz… | bytes cada |
| `localStorage` | só com conta: sessão do Supabase (`pokeinfo:auth:v1`) e a base da última sincronização (`pokeinfo:sync:v1`, mesmo tamanho da coleção) | poucos KB |

Os cards não fazem requisição por Pokémon: os tipos vêm do mapa embutido no build, montado pelo
script a partir dos 18 endpoints `/type/{nome}`. Antes o app fazia essas 18 requisições (~385 KB,
~70 KB comprimidos) mais a do índice na primeira visita, antes de mostrar o primeiro card; ler os
tipos de `/pokemon/{id}` custaria ~290 KB por card, quase tudo lista de golpes. Só um Pokémon que
não esteja no mapa (lançado depois do build) dispara uma busca individual.

Detalhes, espécies, cadeias e locais ficam só em memória durante a sessão (store `pokemonDetail`),
assim como as entradas das Pokédex regionais (store `pokedex`); nada disso vai para o `localStorage`.

## Como rodar

Requer Node.js 22.18+ ou 24.12+.

```sh
npm install
npm run dev        # servidor de desenvolvimento
npm test           # vitest
npm run build      # type-check + build de produção em dist/
npm run preview    # serve o build localmente (necessário para testar o service worker)
npm run lint       # oxlint + eslint
npm run type-check # vue-tsc
npm run format     # prettier
```

## Instalar no iPhone

1. Abra a URL do deploy no **Safari**.
2. Toque em **Compartilhar** → **Adicionar à Tela de Início**.
3. O app abre em tela cheia (`display: standalone`), com ícone e splash próprios.

A logo (um "P" com a lente azul de um aparelho de consulta) e todos os ícones saem de
`scripts/gen-icons.mjs`: `public/logo.svg` (favicon SVG e marca do menu), `favicon.ico`, os PNGs do
manifesto (incluindo o maskable, com zona segura), o `apple-touch-icon.png` e as 20 telas de abertura
do iPhone (claras e escuras). Para mudar a logo, edite o desenho no script e rode
`node scripts/gen-icons.mjs` (usa o Chrome sem janela, sem dependências). O iOS guarda o ícone da
Tela de Início: depois de trocar a logo, é preciso remover e adicionar o app de novo.

## Deploy

O projeto está configurado para a Vercel (`vercel.json`): rewrites para SPA, `sw.js` sem cache,
o content-type correto para o `manifest.webmanifest` e cabeçalhos de segurança (ver
[Segurança](#segurança)). Basta conectar o repositório.

Os arquivos de `/assets` têm hash no nome e saem com `immutable` (um ano): quem abre pelo navegador,
sem o service worker, não revalida dezenas de chunks a cada visita. Eles ficam fora do rewrite da
SPA, então um chunk de um deploy antigo dá 404 em vez de receber o `index.html` como JavaScript.
Ícones e capturas de tela ficam em cache por uma semana.

Para a conta Google, configure o Supabase e o Google Cloud e adicione `VITE_SUPABASE_URL` e
`VITE_SUPABASE_PUBLISHABLE_KEY` nas variáveis da Vercel: passo a passo em
[`supabase/README.md`](supabase/README.md).

## Segurança

O app guarda pouca coisa sensível (a coleção e, para quem entra, a sessão da conta Google), mas a
sessão fica no `localStorage`: um script injetado conseguiria lê-la. Por isso as camadas abaixo.

- **Content Security Policy** gerada no build (`build/contentSecurityPolicy.ts`) num `<meta>` do
  `index.html`: scripts só do próprio site (o inline de pré-carga do idioma entra pelo hash),
  conexões só com a PokéAPI, o wsrv.nl, o GitHub e o projeto Supabase do `.env`, imagens também
  da foto do Google; sem `eval`, plugins nem iframes. O build falha se o hash não bater com o
  HTML final. Ao usar uma origem nova (outra API, CDN de imagem), acrescente-a em `SOURCES`.
- **Cabeçalhos** (`vercel.json`): `frame-ancestors 'none'` e `X-Frame-Options` (sem iframe),
  `nosniff`, `Referrer-Policy`, `Cross-Origin-Opener-Policy` e `Cross-Origin-Resource-Policy`,
  `Permissions-Policy` fechando câmera, microfone, localização, pagamento e hardware. HSTS vem da
  Vercel (`max-age` de 2 anos com `preload`).
- **Entrada validada**: backups (arquivo até 1 MB, link e conta) passam por `parseBackupData`, com
  tamanho máximo de cada campo; caminhos da PokéAPI montados com parâmetros da URL só saem no
  formato da API (`SAFE_PATH` em `services/pokeapi/client.ts`); o destino depois do login só aceita
  caminhos do app (`safeNextPath`). Nenhum `v-html` (o ESLint barra, junto com `eval` e
  `new Function`).
- **Conta**: login Google por PKCE, Row Level Security em todas as operações e chave publicável no
  bundle por design; detalhes em [`supabase/README.md`](supabase/README.md#segurança).
- **Dependências e CI**: `npm audit` (alto ou crítico no bundle derruba o CI), `npm audit signatures`,
  CodeQL (`security-extended`) a cada push e toda segunda, Dependabot semanal, ações do GitHub
  fixadas por SHA com token só de leitura, e `allowScripts` no `package.json` (só `esbuild` e
  `fsevents` rodam script de instalação).
- **Relatos**: [`SECURITY.md`](SECURITY.md) e `/.well-known/security.txt` (renovar o `Expires`
  todo ano).

## Versões

As mudanças ficam em [`CHANGELOG.md`](CHANGELOG.md), na seção "Não lançado", até a próxima versão.
Para lançar:

1. Renomeie a seção para `## [X.Y.Z] - AAAA-MM-DD`, adicione o link de comparação no fim do arquivo
   e rode `npm version X.Y.Z --no-git-tag-version`.
2. Faça o commit `chore: release vX.Y.Z`, crie a tag anotada (`git tag -a vX.Y.Z -m vX.Y.Z`) e
   envie as duas (`git push origin main vX.Y.Z`).

O workflow `release.yml` cria a release do GitHub com a seção do CHANGELOG
(`node scripts/release-notes.mjs X.Y.Z` mostra o texto). Ele também cria as releases que faltarem
e atualiza as notas das existentes, então basta corrigir o CHANGELOG e rodá-lo de novo pela aba
Actions.

## Créditos

Feito por [sudjoao](https://github.com/sudjoao). Código-fonte em
[github.com/sudjoao/pokeinfo-pwa](https://github.com/sudjoao/pokeinfo-pwa); os créditos também
aparecem no app, em menu → Ajustes → "Sobre" e no rodapé da lista.

Dados e imagens fornecidos pela [PokéAPI](https://pokeapi.co/); exclusivos de versão, times dos
líderes e locais de BDSP, Legends: Arceus, Scarlet/Violet e Legends: Z-A a partir da
[Bulbapedia](https://bulbapedia.bulbagarden.net/). Pokémon é marca registrada da
Nintendo/Creatures Inc./GAME FREAK inc.; este projeto é um estudo sem fins comerciais.

## Licença

O código do PokeInfo está sob a licença [MIT](LICENSE). Ela cobre o código e a logo do app, não os
dados nem as imagens de terceiros: nomes, artworks, sprites e gritos dos Pokémon pertencem aos donos
da marca e são servidos pela PokéAPI, e os textos da Bulbapedia seguem a licença da wiki.
