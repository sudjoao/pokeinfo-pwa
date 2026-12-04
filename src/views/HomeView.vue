<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onActivated,
  reactive,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue'
import { useRoute, useRouter, type RouteLocationRaw } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useDisplay } from 'vuetify'
import {
  mdiCheckboxMultipleMarkedOutline,
  mdiClipboardListOutline,
  mdiDotsVertical,
  mdiFilterRemoveOutline,
  mdiPackageVariantClosed,
  mdiPokeball,
  mdiShareVariant,
  mdiShimmer,
  mdiViewGridOutline,
} from '@mdi/js'
import { gameContextQuery } from '@/utils/games'
import { ROUTE_GAMES } from '@/data/routeGames'
import { hasLeague } from '@/utils/league'
import { usePokemonList } from '@/composables/usePokemonList'
import { useCry } from '@/composables/useCry'
import { useDexLabel } from '@/composables/useDexLabel'
import { useShortcut } from '@/composables/useShortcut'
import { useDragSelect } from '@/composables/useDragSelect'
import { announce } from '@/composables/useAnnouncer'
import { shareText } from '@/composables/useShare'
import { useCaughtStore } from '@/stores/caught'
import SelectionBar from '@/components/organisms/SelectionBar.vue'
import type { PokemonSummary } from '@/types/pokemon'
import DefaultLayout from '@/components/templates/DefaultLayout.vue'
import SearchField from '@/components/molecules/SearchField.vue'
import RecentStrip from '@/components/molecules/RecentStrip.vue'
import { useRecentStore } from '@/stores/recent'
import { usePokedexStore } from '@/stores/pokedex'
import EmptyState from '@/components/molecules/EmptyState.vue'
import ResultsAnnouncer from '@/components/atoms/ResultsAnnouncer.vue'
import PokemonCardSkeleton from '@/components/molecules/PokemonCardSkeleton.vue'
import { useListShiny } from '@/composables/useListShiny'
import ListFilters from '@/components/organisms/ListFilters.vue'
import PokemonGrid from '@/components/organisms/PokemonGrid.vue'
import PokemonBoxes, { type BoxEntry } from '@/components/organisms/PokemonBoxes.vue'
import AppNotice from '@/components/molecules/AppNotice.vue'
import BackToTop from '@/components/atoms/BackToTop.vue'
import TabSkeleton from '@/components/molecules/TabSkeleton.vue'
import SortMenu from '@/components/molecules/SortMenu.vue'
import GameSwitcher from '@/components/molecules/GameSwitcher.vue'
import GamePickerSheet from '@/components/organisms/GamePickerSheet.vue'
import TypePickerSheet from '@/components/organisms/TypePickerSheet.vue'
import GenerationPickerSheet from '@/components/organisms/GenerationPickerSheet.vue'
import GameListBar from '@/components/organisms/GameListBar.vue'
import VersionPickerSheet from '@/components/organisms/VersionPickerSheet.vue'
import { useMountOnOpen } from '@/composables/useMountOnOpen'
import { usePokemonData } from '@/composables/usePokemonData'
import { readStorage, writeStorage } from '@/utils/storage'

// Só usados ao abrir as abas "Rotas" (com ~170 KB de dados), "Líderes" e "Time" e o sheet de filtros
// (VSelect, VSlider…): ficam fora do carregamento inicial.
// Enquanto o chunk da aba baixa (só na primeira abertura), um esqueleto no lugar do vazio.
const RouteList = defineAsyncComponent({
  loader: () => import('@/components/organisms/RouteList.vue'),
  loadingComponent: TabSkeleton,
  delay: 150,
})
const LeagueList = defineAsyncComponent({
  loader: () => import('@/components/organisms/LeagueList.vue'),
  loadingComponent: TabSkeleton,
  delay: 150,
})
const TeamTab = defineAsyncComponent({
  loader: () => import('@/components/organisms/TeamTab.vue'),
  loadingComponent: TabSkeleton,
  delay: 150,
})
const AdvancedFilterSheet = defineAsyncComponent(
  () => import('@/components/organisms/AdvancedFilterSheet.vue'),
)
const ExportListSheet = defineAsyncComponent(
  () => import('@/components/organisms/ExportListSheet.vue'),
)

const {
  query,
  games,
  recentGames,
  game,
  dex,
  setGame,
  setDex,
  caughtFilter,
  setCaughtFilter,
  typeFilter,
  toggleType,
  clearTypes,
  hasFilters,
  clearFilters,
  versions,
  availability,
  toggleAvailability,
  clearAvailability,
  availabilityCounts,
  megaFilter,
  megaCount,
  toggleMegaFilter,
  caughtIds,
  caughtCount,
  missingCount,
  toggleCaught,
  advanced,
  advancedCount,
  setAdvanced,
  setSort,
  clearMoreFilters,
  moreFiltersCount,
  toggleGeneration,
  clearGenerations,
  generationCounts,
  items,
  source,
  filtered,
  exportSource,
  listKey,
  status,
  errorMessage,
  isEmpty,
  sourceLoading,
  sourceError,
  loadMore,
  refresh,
  retry,
} = usePokemonList()

const { shiny, toggleShiny } = useListShiny()

const router = useRouter()
const route = useRoute()
const recent = useRecentStore()
const pokedexStore = usePokedexStore()

/** Faixa "Vistos recentemente": só na lista sem busca nem filtro (é o "ponto de partida"). */
const recentItems = computed(() =>
  query.value.trim() || typeFilter.value.length || advancedCount.value
    ? []
    : recent.pokemon.flatMap((id) => {
        const entry = pokedexStore.entryOf(id)
        return entry ? [{ id, name: entry.name }] : []
      }),
)

/** A busca que levou a abrir um Pokémon vira "busca recente". */
function rememberSearch(): void {
  if (query.value.trim()) recent.search(query.value)
}

/** Cards (padrão) ou caixas de 30, como no Pokémon HOME (`?layout=boxes`). */
const layout = computed<'cards' | 'boxes'>(() =>
  route.query.layout === 'boxes' ? 'boxes' : 'cards',
)

/**
 * A grade monta vazia e só pede o primeiro lote depois do layout (pôr os cards na mesma pintura
 * piorou o FCP). Nesse intervalo a área reserva uma tela de altura, senão o rodapé aparece logo
 * abaixo dos botões e é empurrado quando os cards chegam (layout shift).
 */
const awaitingFirstBatch = computed(
  () => layout.value === 'cards' && items.value.length === 0 && status.value !== 'error',
)

function setLayout(value: 'cards' | 'boxes'): void {
  const query = { ...route.query }
  if (value === 'boxes') query.layout = 'boxes'
  else delete query.layout
  router.replace({ query })
}
const cry = useCry()
const { t } = useI18n()
const { dexLabel } = useDexLabel()

type HomeTab = 'pokemon' | 'team' | 'routes' | 'leaders'

/**
 * Aba ativa na Home. "team" (o time salvo do jogo) existe sempre; "routes" só com um jogo com dados
 * de encontro selecionado e "leaders" com um jogo que tem ginásios/Elite 4 (Legends: Arceus e Z-A
 * não têm).
 */
const TAB_KEY = 'pokeinfo:home-tab:v1'
const HOME_TABS: readonly HomeTab[] = ['pokemon', 'team', 'routes', 'leaders']
function tabParam(value: unknown): HomeTab | null {
  return typeof value === 'string' && (HOME_TABS as readonly string[]).includes(value)
    ? (value as HomeTab)
    : null
}
/**
 * A aba vai na URL (`?tab=routes`, para o link e o recarregar) e fica salva no aparelho: quem joga
 * pela aba Rotas reabre o app nela. Sem `tab` na URL, vale a salva só na abertura; depois, uma URL
 * sem `tab` (o "Favoritos" do menu, um link com busca) é a aba Pokémon, onde esses filtros vivem.
 */
const view = ref<HomeTab>(
  tabParam(route.query.tab) ?? tabParam(readStorage<string>(TAB_KEY)) ?? 'pokemon',
)
watch(view, (value) => {
  writeStorage(TAB_KEY, value)
  const query = { ...route.query }
  if (value === 'pokemon') delete query.tab
  else query.tab = value
  if ((query.tab ?? null) !== (route.query.tab ?? null)) router.replace({ query })
})
watch(
  () => route.query.tab,
  (value) => {
    if (route.name !== 'home') return
    const next = tabParam(value) ?? 'pokemon'
    if (next !== view.value) view.value = next
  },
)
// Rotas e Líderes não têm busca: digitar nelas leva para a lista de Pokémon, onde ela vale.
watch(query, (value) => {
  if (value.trim() && (view.value === 'routes' || view.value === 'leaders')) view.value = 'pokemon'
})
const hasRoutesTab = computed(() => !!game.value && ROUTE_GAMES.has(game.value.slug))
const hasLeadersTab = computed(() => !!game.value && hasLeague(game.value.slug))
// A aba salva pode não existir neste jogo (ou sem jogo): volta para Pokémon antes de ir à URL.
if (
  (view.value === 'routes' && !hasRoutesTab.value) ||
  (view.value === 'leaders' && !hasLeadersTab.value)
)
  view.value = 'pokemon'
if (view.value !== 'pokemon') router.replace({ query: { ...route.query, tab: view.value } })
// Trocar de jogo mantém a aba (o Time mostra o do jogo novo); só volta para Pokémon se ela sumiu.
watch([hasRoutesTab, hasLeadersTab], ([routes, leaders]) => {
  if ((view.value === 'routes' && !routes) || (view.value === 'leaders' && !leaders))
    view.value = 'pokemon'
})

/**
 * As abas ficam grudadas no topo: trocar de aba lá embaixo da lista mostraria o meio (ou o fim) da
 * outra. Cada aba guarda a própria rolagem (até trocar de jogo); a primeira visita começa do topo.
 */
const tabScroll = new Map<HomeTab, number>()
watch(view, (next, previous) => {
  tabScroll.set(previous, window.scrollY)
  const top = tabScroll.get(next) ?? 0
  nextTick(() => window.scrollTo({ top }))
})
watch(
  () => game.value?.slug,
  () => tabScroll.clear(),
)

const pickerOpen = ref(false)
const typesOpen = ref(false)
const generationsOpen = ref(false)
const versionsOpen = ref(false)
const advancedOpen = ref(false)
const advancedMounted = useMountOnOpen(advancedOpen)
const pokemonData = usePokemonData()

/** Abre "Filtros" e já baixa a tabela (lista de habilidades, ordenação por stats). */
function openAdvanced(): void {
  advancedOpen.value = true
  pokemonData.load().catch(() => {})
}

/** Abre "Geração" e já baixa a tabela (a geração de cada Pokémon e as contagens vêm dela). */
function openGenerations(): void {
  generationsOpen.value = true
  pokemonData.load().catch(() => {})
}

/** Quantos a lista mostra com os filtros (os sheets dizem no botão); nada enquanto carrega. */
const resultCount = computed(() =>
  sourceLoading.value || sourceError.value ? undefined : filtered.value.length,
)

/** Busca ou filtros além do jogo e do filtro de captura (a exportação escolhe o recorte de captura). */
const narrowed = computed(
  () =>
    Boolean(query.value.trim()) ||
    typeFilter.value.length > 0 ||
    availability.value.length > 0 ||
    megaFilter.value ||
    advancedCount.value > 0,
)

const exportOpen = ref(false)
const exportMounted = useMountOnOpen(exportOpen)
/** Lista lida ao abrir: o estado de captura e os filtros daquele momento. */
const exportEntries = shallowRef<readonly BoxEntry[]>([])
/**
 * "Exportar" já abre no que a tela mostra quando há filtro de captura; sem ele, nos que faltam
 * (o uso principal: levar a lista para pesquisar onde capturar).
 */
const exportScope = computed(() => caughtFilter.value ?? 'missing')
/** O sheet está exportando a seleção (abre em "todos", sem o aviso de filtros). */
const exportSelection = ref(false)
const notice = ref<string | null>(null)

function openExport(): void {
  exportEntries.value = exportSource()
  exportSelection.value = false
  exportOpen.value = true
}

/*
 * Seleção múltipla: "Selecionar" troca o toque no card (abrir a ficha) por escolher, e a barra do
 * rodapé marca a captura de todos de uma vez ou copia a lista deles. A chave é o id da forma
 * (o card); a captura vai para a espécie, como no toque na Poké Bola.
 */
const caughtStore = useCaughtStore()
const selecting = ref(false)
const selectedIds = reactive(new Set<number>())
const selectionBarHeight = ref(0)
/** O "⋯" das ações da lista: ao sair da seleção (a barra some), o foco volta para ele. */
const moreButton = useTemplateRef<{ $el: HTMLElement }>('moreButton')

function startSelection(): void {
  selecting.value = true
  announce(t('select.started'))
}

/** Sai do modo; o foco volta ao "⋯" (a barra, onde ele estava, some). */
function exitSelection(options: { focus?: boolean; silent?: boolean } = {}): void {
  if (!selecting.value) return
  selecting.value = false
  selectedIds.clear()
  if (!options.silent) announce(t('select.ended'))
  if (options.focus) nextTick(() => moreButton.value?.$el.focus())
}

function toggleSelecting(): void {
  if (selecting.value) exitSelection()
  else startSelection()
}

function toggleSelected(id: number): void {
  if (selectedIds.has(id)) selectedIds.delete(id)
  else selectedIds.add(id)
}

function setSelected(ids: readonly number[], selected: boolean): void {
  for (const id of ids) {
    if (selected) selectedIds.add(id)
    else selectedIds.delete(id)
  }
}

/** "Selecionar todos" vale para a lista inteira com os filtros, não só os cards já carregados. */
const allSelected = computed(
  () => filtered.value.length > 0 && filtered.value.every((entry) => selectedIds.has(entry.id)),
)

function toggleAll(): void {
  const select = !allSelected.value
  setSelected(
    filtered.value.map((entry) => entry.id),
    select,
  )
  announce(t('select.count', selectedIds.size))
}

/** Na grade, o card vira botão de seleção; fora do modo, abre a ficha (com o grito). */
function onGridSelect(pokemon: PokemonSummary): void {
  if (selecting.value) toggleSelected(pokemon.id)
  else onCardOpen(pokemon)
}

/** Selecionados na ordem da Pokédex (a fonte), não na ordem dos toques. */
function selectedEntries(): BoxEntry[] {
  return source.value.filter((entry) => selectedIds.has(entry.id))
}

/** Marcação em lote: só as espécies que mudam entram no desfazer (e na contagem do aviso). */
const markUndo = shallowRef<{ text: string; game: string; ids: number[]; caught: boolean } | null>(
  null,
)

function markSelected(caught: boolean): void {
  const current = game.value
  if (!current) return
  const marked = caughtStore.caughtIn(current.slug)
  const species = new Set(selectedEntries().map((entry) => entry.speciesId ?? entry.id))
  const changed = [...species].filter((id) => marked.has(id) !== caught)
  exitSelection({ focus: true, silent: true })
  if (!changed.length) {
    notice.value = t(caught ? 'select.alreadyCaught' : 'select.alreadyMissing')
    return
  }
  caughtStore.setMany(current.slug, changed, caught)
  markUndo.value = {
    text: t(caught ? 'select.markedCaught' : 'select.markedMissing', changed.length),
    game: current.slug,
    ids: changed,
    caught,
  }
}

function undoMark(): void {
  const last = markUndo.value
  if (last) caughtStore.setMany(last.game, last.ids, !last.caught)
}

function copySelection(): void {
  exportEntries.value = selectedEntries()
  exportSelection.value = true
  exportOpen.value = true
}

useShortcut(['Escape'], () => exitSelection({ focus: true }))

/** No celular a aba Time tem a bandeja no rodapé; a seleção tem a barra dela. */
const { mdAndUp } = useDisplay()
const backToTopOffset = computed(() => {
  if (selecting.value) return selectionBarHeight.value
  return view.value === 'team' && !mdAndUp.value ? 104 : 0
})

const listArea = useTemplateRef<HTMLElement>('listArea')
useDragSelect({
  container: listArea,
  active: selecting,
  order: () => filtered.value.map((entry) => entry.id),
  isSelected: (id) => selectedIds.has(id),
  apply: (id, selected) => setSelected([id], selected),
  // A lista some embaixo do cabeçalho e das abas grudadas, e da barra da seleção.
  topInset: () => document.querySelector('.home-tabs')?.getBoundingClientRect().bottom ?? 0,
  bottomInset: () => selectionBarHeight.value,
})

// Outro jogo ou Pokédex é outra lista (e outra captura); a seleção também não vale nas outras abas.
watch([() => game.value?.slug, () => dex.value?.slug, megaFilter], () =>
  exitSelection({ silent: true }),
)
watch(view, (value) => value !== 'pokemon' && exitSelection({ silent: true }))
// Busca ou filtro novo esconde cards: o que sumiu sai da seleção. Senão "Selecionar todos" e a
// marcação em lote pegariam Pokémon que não estão na tela, e a contagem da barra não bateria.
watch(filtered, (list) => {
  if (!selectedIds.size) return
  const visible = new Set(list.map((entry) => entry.id))
  for (const id of selectedIds) if (!visible.has(id)) selectedIds.delete(id)
})

function onExportCopied(count: number): void {
  notice.value = t('export.copied', count)
}

/** Link absoluto da ficha, com o jogo (é lá que fica "Onde encontrar"). */
function pokemonLink(id: number): string {
  const href = router.resolve({ name: 'pokemon', params: { id }, query: contextQuery.value }).href
  return new URL(href, window.location.origin).href
}

/**
 * Nas abas Rotas e Líderes os filtros da lista não valem: a linha de chips sai e o cabeçalho
 * encolhe (o jogo, o único que importa lá, fica na linha do título).
 */
const showListFilters = computed(() => view.value !== 'routes' && view.value !== 'leaders')

/** Altura do cabeçalho: busca (48) + linha de chips (32) + espaçamentos; sem os chips, só a busca. */
const headerExtensionHeight = computed(() => (showListFilters.value ? 108 : 60))

/** Só "Favoritos" ligado e nenhum favorito: explica onde se favorita, em vez de "tente outra busca". */
const noFavorites = computed(
  () => advanced.value.favorites && advancedCount.value === 1 && !query.value.trim(),
)

/** Filtro "Faltam" sem mais nada e nenhum faltante: a Pokédex do jogo está completa. */
const dexComplete = computed(
  () =>
    isEmpty.value &&
    !!game.value &&
    !!dex.value &&
    caughtFilter.value === 'missing' &&
    !query.value.trim() &&
    !typeFilter.value.length &&
    !availability.value.length &&
    !megaFilter.value &&
    !advancedCount.value &&
    source.value.length > 0,
)

async function shareComplete(): Promise<void> {
  if (!game.value || !dex.value) return
  const text = t('home.completeShare', {
    dex: dexLabel(dex.value),
    game: game.value.title,
    total: source.value.length,
    url: `${window.location.origin}/?game=${game.value.slug}`,
  })
  const result = await shareText(text)
  if (result === 'copied') notice.value = t('common.copied')
  else if (result === 'failed') notice.value = t('common.shareFailed')
}

const emptyTitle = computed(() => {
  if (noFavorites.value) return t('home.noFavoritesTitle')
  if (
    !game.value ||
    !caughtFilter.value ||
    query.value.trim() ||
    typeFilter.value.length ||
    availability.value.length ||
    megaFilter.value
  ) {
    return t('home.emptyTitle')
  }
  return caughtFilter.value === 'caught' ? t('home.noneCaughtTitle') : t('home.completeTitle')
})

const emptyMessage = computed(() => {
  if (noFavorites.value) return t('home.noFavoritesMessage')
  if (
    typeFilter.value.length ||
    availability.value.length ||
    megaFilter.value ||
    advancedCount.value
  )
    return t('home.emptyFiltered')
  const params = { dex: dex.value ? dexLabel(dex.value) : '', game: game.value?.title }
  if (game.value && dex.value && caughtFilter.value && !query.value.trim()) {
    return caughtFilter.value === 'caught'
      ? t('home.noneCaughtMessage', params)
      : t('home.completeMessage', params)
  }
  return game.value && dex.value ? t('home.emptyDex', params) : t('home.emptyNational')
})

/** Jogo e Pokédex atuais no formato da URL, para levar o contexto às outras telas. */
const contextQuery = computed(() =>
  gameContextQuery(game.value && dex.value ? { game: game.value, dex: dex.value } : null),
)

/** Detalhe do Pokémon; o jogo selecionado vai junto para mostrar o número regional e navegar pela dex. */
function pokemonRoute(pokemon: PokemonSummary): RouteLocationRaw {
  return { name: 'pokemon', params: { id: pokemon.id }, query: contextQuery.value }
}

/** Último Pokémon aberto pela grade: ao voltar, o foco do teclado retorna ao card dele. */
let lastOpenedId: number | null = null

/**
 * O card é um link e navega sozinho; aqui só toca o grito, dentro do toque, porque o iOS
 * bloqueia áudio fora de um gesto do usuário.
 */
function onCardOpen(pokemon: PokemonSummary): void {
  lastOpenedId = pokemon.id
  rememberSearch()
  cry.play(pokemon.id)
}

/** Navegação da aba de rotas (que só tem o id, sem o resumo completo). */
function openPokemonId(id: number): void {
  rememberSearch()
  cry.play(id)
  router.push({ name: 'pokemon', params: { id }, query: contextQuery.value })
}

// A Home fica em KeepAlive: ao voltar do detalhe, devolve o foco ao card que foi aberto (sem rolar,
// a posição já é restaurada pelo router) em vez de mandar quem usa teclado para o topo da página.
onActivated(() => {
  // Marcou (ou desmarcou) no detalhe: "Faltam"/"Capturados" passam a refletir isso.
  void refresh()
  const id = lastOpenedId
  if (id === null) return
  lastOpenedId = null
  nextTick(() => {
    document
      .querySelector<HTMLElement>(`[data-pokemon-id="${id}"] .stretched-action`)
      ?.focus({ preventScroll: true })
  })
})
</script>

<template>
  <DefaultLayout :extension-height="headerExtensionHeight" collapsible-header>
    <template #title>
      <GameSwitcher :label="game?.title ?? null" @click="pickerOpen = true" />
    </template>
    <template #header>
      <SearchField v-model="query" :recent="recent.searches" @clear-recent="recent.clearSearches" />
      <ListFilters
        v-if="showListFilters"
        class="mt-2"
        :game="game"
        :types="typeFilter"
        :generations="advanced.generations"
        :versions="versions"
        :availability="availability"
        :more-count="moreFiltersCount"
        @open-game="pickerOpen = true"
        @open-types="typesOpen = true"
        @open-generations="openGenerations"
        @open-versions="versionsOpen = true"
        @open-advanced="openAdvanced"
      />
    </template>

    <v-tabs v-model="view" class="home-tabs mb-3" density="compact">
      <v-tab value="pokemon">{{ t('home.pokemonTab') }}</v-tab>
      <v-tab value="team">{{ t('home.teamTab') }}</v-tab>
      <v-tab v-if="hasRoutesTab" value="routes">{{ t('home.routesTab') }}</v-tab>
      <v-tab v-if="hasLeadersTab" value="leaders">{{ t('home.leadersTab') }}</v-tab>
    </v-tabs>

    <RouteList
      v-if="view === 'routes' && game"
      :game="game"
      :caught-ids="caughtIds"
      @select="openPokemonId"
      @toggle-caught="toggleCaught"
    />

    <LeagueList v-else-if="view === 'leaders' && game" :game="game" @select="openPokemonId" />

    <!-- Time: a mesma lista (busca e filtros do cabeçalho), compacta; tocar entra ou sai do time. -->
    <TeamTab v-else-if="view === 'team'" :game="game" :dex="dex" :candidates="filtered">
      <template #default="{ teamIds, toggle }">
        <GameListBar
          v-if="game && dex"
          class="mb-3"
          :game="game"
          :dex="dex"
          :caught-filter="caughtFilter"
          :caught-count="caughtCount"
          :missing-count="missingCount"
          @select-dex="setDex"
          @select-caught="setCaughtFilter"
        />
        <ResultsAnnouncer :count="filtered.length" :ready="!sourceLoading && !sourceError" />
        <div
          v-if="hasFilters && !sourceLoading && !sourceError && !isEmpty"
          class="d-flex align-center flex-wrap ga-2 mb-2 text-body-small"
        >
          <span class="opacity-70" aria-hidden="true">{{
            t('home.resultsCount', filtered.length)
          }}</span>
          <v-btn
            variant="text"
            size="small"
            density="comfortable"
            :prepend-icon="mdiFilterRemoveOutline"
            class="text-none"
            @click="clearFilters"
          >
            {{ t('home.clearFilters') }}
          </v-btn>
        </div>
        <div class="d-flex align-center ga-3 mb-3">
          <SortMenu
            :sort="advanced.sort"
            :desc="advanced.desc"
            :disabled="sourceLoading || !!sourceError"
            @update="setSort"
          />
          <p class="team-pick-hint text-body-small flex-grow-1 mb-0">{{ t('team.pickHint') }}</p>
          <v-btn
            :icon="mdiShimmer"
            :variant="shiny ? 'flat' : 'tonal'"
            :color="shiny ? 'secondary' : undefined"
            density="comfortable"
            :aria-pressed="shiny"
            :aria-label="t('home.shinyToggle')"
            :title="t('home.shinyToggle')"
            @click="toggleShiny"
          />
        </div>

        <v-row v-if="sourceLoading" density="compact">
          <v-col v-for="n in 12" :key="n" cols="4" sm="3" lg="2">
            <PokemonCardSkeleton />
          </v-col>
        </v-row>
        <EmptyState
          v-else-if="sourceError"
          variant="error"
          :title="t('home.loadErrorTitle')"
          :message="sourceError"
          :action-label="t('common.retry')"
          @action="retry"
        />
        <EmptyState
          v-else-if="isEmpty"
          :title="t('home.emptyTitle')"
          :message="t('home.emptyFiltered')"
          :action-label="hasFilters ? t('home.clearFilters') : undefined"
          :action-icon="mdiFilterRemoveOutline"
          @action="clearFilters"
        />
        <PokemonGrid
          v-else
          :key="listKey"
          :items="items"
          :status="status"
          :error-message="errorMessage"
          :selected-ids="teamIds"
          :shiny="shiny"
          compact
          wide
          @load="loadMore"
          @retry="retry"
          @select="toggle($event.id)"
        />
      </template>
    </TeamTab>

    <template v-else>
      <GameListBar
        v-if="game && dex"
        class="mb-3"
        :game="game"
        :dex="dex"
        :caught-filter="caughtFilter"
        :caught-count="caughtCount"
        :missing-count="missingCount"
        @select-dex="setDex"
        @select-caught="setCaughtFilter"
      />
      <RecentStrip
        v-if="recentItems.length && layout === 'cards' && !selecting"
        :items="recentItems"
        class="mb-3"
        @select="openPokemonId"
        @clear="recent.clearPokemon"
      />
      <ResultsAnnouncer :count="filtered.length" :ready="!sourceLoading && !sourceError" />

      <!-- Com busca ou filtro, a contagem fica visível e dá para limpar sem chegar ao estado vazio. -->
      <div
        v-if="hasFilters && !sourceLoading && !sourceError && !isEmpty"
        class="d-flex align-center flex-wrap ga-2 mb-2 text-body-small"
      >
        <span class="opacity-70" aria-hidden="true">{{
          t('home.resultsCount', filtered.length)
        }}</span>
        <v-btn
          variant="text"
          size="small"
          density="comfortable"
          :prepend-icon="mdiFilterRemoveOutline"
          class="text-none"
          @click="clearFilters"
        >
          {{ t('home.clearFilters') }}
        </v-btn>
      </div>

      <!-- Uma linha só: ordenação à esquerda; exibição e o "⋯" (exportar, selecionar) à direita. -->
      <div class="list-toolbar d-flex align-center ga-2 mb-2">
        <SortMenu
          :sort="advanced.sort"
          :desc="advanced.desc"
          :disabled="sourceLoading || !!sourceError"
          @update="setSort"
        />
        <v-spacer />
        <!-- Arte shiny é exibição, não filtro: fica junto de Cards/Caixas (entre as chips parecia "só shinies"). -->
        <v-btn
          :icon="mdiShimmer"
          :variant="shiny ? 'flat' : 'tonal'"
          :color="shiny ? 'secondary' : undefined"
          density="comfortable"
          :aria-pressed="shiny"
          :aria-label="t('home.shinyToggle')"
          :title="t('home.shinyToggle')"
          @click="toggleShiny"
        />
        <v-btn-toggle
          :model-value="layout"
          mandatory
          density="compact"
          variant="outlined"
          divided
          :aria-label="t('boxes.layout')"
          @update:model-value="setLayout"
        >
          <v-btn
            value="cards"
            :icon="mdiViewGridOutline"
            :aria-pressed="layout === 'cards'"
            :aria-label="t('boxes.cards')"
          />
          <v-btn
            value="boxes"
            :icon="mdiPackageVariantClosed"
            :aria-pressed="layout === 'boxes'"
            :aria-label="t('boxes.boxes')"
          />
        </v-btn-toggle>
        <v-menu location="bottom end">
          <template #activator="{ props: menuProps }">
            <v-btn
              ref="moreButton"
              v-bind="menuProps"
              :icon="mdiDotsVertical"
              variant="text"
              density="comfortable"
              :aria-label="t('listActions.more')"
              :title="t('listActions.more')"
            />
          </template>
          <v-list density="compact" :aria-label="t('listActions.more')">
            <v-list-item
              :prepend-icon="mdiCheckboxMultipleMarkedOutline"
              :title="t('listActions.select')"
              :active="selecting"
              :disabled="!selecting && (sourceLoading || !!sourceError || isEmpty)"
              @click="toggleSelecting"
            />
            <v-list-item
              :prepend-icon="mdiClipboardListOutline"
              :title="t('listActions.export')"
              :disabled="sourceLoading || !!sourceError"
              aria-haspopup="dialog"
              @click="openExport"
            />
          </v-list>
        </v-menu>
      </div>

      <SelectionBar
        v-if="selecting"
        :count="selectedIds.size"
        :total="filtered.length"
        :all-selected="allSelected"
        :can-mark="!!game"
        @close="exitSelection({ focus: true })"
        @toggle-all="toggleAll"
        @mark="markSelected"
        @copy="copySelection"
        @resize="selectionBarHeight = $event"
      />

      <v-row v-if="sourceLoading" density="compact">
        <v-col v-for="n in 12" :key="n" cols="6" sm="4" md="3" lg="2">
          <PokemonCardSkeleton />
        </v-col>
      </v-row>

      <EmptyState
        v-else-if="sourceError"
        variant="error"
        :title="t('home.loadErrorTitle')"
        :message="sourceError"
        :action-label="t('common.retry')"
        @action="retry"
      />

      <section v-else-if="dexComplete" class="dex-complete text-center py-8" aria-live="polite">
        <v-icon :icon="mdiPokeball" size="72" color="primary" class="dex-complete__icon" />
        <h2 class="text-headline-small mt-4 mb-2">{{ t('home.completeTitle') }}</h2>
        <p class="text-body-medium mb-6">
          {{
            t('home.completeCount', {
              total: source.length,
              dex: dex ? dexLabel(dex) : '',
              game: game?.title,
            })
          }}
        </p>
        <div class="d-flex flex-wrap justify-center ga-2">
          <v-btn color="primary" :prepend-icon="mdiShareVariant" @click="shareComplete">
            {{ t('common.share') }}
          </v-btn>
          <v-btn variant="tonal" @click="setCaughtFilter('caught')">
            {{ t('home.viewCaught') }}
          </v-btn>
        </div>
      </section>

      <EmptyState
        v-else-if="isEmpty"
        :title="emptyTitle"
        :message="emptyMessage"
        :action-label="hasFilters ? t('home.clearFilters') : undefined"
        :action-icon="mdiFilterRemoveOutline"
        @action="clearFilters"
      />

      <div
        v-else
        ref="listArea"
        class="list-area"
        :class="{ 'list-area--selecting': selecting, 'list-area--pending': awaitingFirstBatch }"
      >
        <p v-if="selecting" class="text-body-small mb-3">{{ t('select.hint') }}</p>
        <PokemonBoxes
          v-if="layout === 'boxes'"
          :items="filtered"
          :caught-ids="game ? caughtIds : undefined"
          :selecting="selecting"
          :selected-ids="selectedIds"
          :shiny="shiny"
          @toggle-caught="toggleCaught"
          @open="openPokemonId"
          @select="toggleSelected"
          @select-many="setSelected"
        />

        <PokemonGrid
          v-else
          :key="listKey"
          :items="items"
          :status="status"
          :error-message="errorMessage"
          :caught-ids="game ? caughtIds : undefined"
          :selected-ids="selecting ? selectedIds : undefined"
          :selectable="selecting"
          :link-to="selecting ? undefined : pokemonRoute"
          :shiny="shiny"
          @load="loadMore"
          @retry="retry"
          @select="onGridSelect"
          @toggle-caught="toggleCaught"
        />
      </div>

      <!-- A barra de seleção cobre o fim da lista: o espaço dela entra embaixo. -->
      <div v-if="selecting" :style="{ height: `${selectionBarHeight}px` }" aria-hidden="true" />
    </template>

    <GamePickerSheet
      v-model="pickerOpen"
      :games="games"
      :recent="recentGames"
      :selected="game?.slug ?? null"
      @select="setGame"
    />

    <TypePickerSheet
      v-model="typesOpen"
      :selected="typeFilter"
      :count="resultCount"
      @toggle="toggleType"
      @clear="clearTypes"
    />

    <GenerationPickerSheet
      v-model="generationsOpen"
      :selected="advanced.generations"
      :counts="generationCounts"
      :count="resultCount"
      @toggle="toggleGeneration"
      @clear="clearGenerations"
    />

    <VersionPickerSheet
      v-if="game"
      v-model="versionsOpen"
      :game-title="game.title"
      :versions="versions"
      :selected="availability"
      :counts="availabilityCounts"
      @toggle="toggleAvailability"
      @clear="clearAvailability"
    />

    <BackToTop :offset="backToTopOffset" />

    <ExportListSheet
      v-if="exportMounted"
      v-model="exportOpen"
      :entries="exportEntries"
      :caught-ids="game ? caughtIds : undefined"
      :game="game"
      :dex="dex"
      :initial-scope="exportSelection ? 'all' : exportScope"
      :filtered="!exportSelection && narrowed"
      :selection="exportSelection"
      :link-for="pokemonLink"
      @copied="onExportCopied"
    />

    <AppNotice :text="notice" location="top" @close="notice = null" />
    <AppNotice
      :text="markUndo?.text ?? null"
      location="top"
      :action-label="t('common.undo')"
      @action="undoMark"
      @close="markUndo = null"
    />

    <AdvancedFilterSheet
      v-if="advancedMounted"
      v-model="advancedOpen"
      :filters="advanced"
      :abilities="pokemonData.table.value?.abilities ?? null"
      :count="resultCount"
      :mega-filter="megaFilter"
      :mega-count="megaCount"
      @update="setAdvanced"
      @clear="clearMoreFilters"
      @toggle-mega="toggleMegaFilter"
    />
  </DefaultLayout>
</template>

<style scoped>
/* Pokédex completa: a Poké Bola dá dois pulinhos (não repete, e some com movimento reduzido). */
.dex-complete__icon {
  animation: dex-complete-bounce 0.9s ease-in-out 2;
}

@keyframes dex-complete-bounce {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  30% {
    transform: translateY(-18px) rotate(-12deg);
  }
  60% {
    transform: translateY(0) rotate(0deg);
  }
  80% {
    transform: translateY(-6px) rotate(6deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .dex-complete__icon {
    animation: none;
  }
}

/*
 * Selecionando, segurar e arrastar escolhe vários: sem seleção de texto, sem o menu de "salvar
 * imagem" do iOS e sem arrastar a imagem do card como arquivo.
 */
.list-area--selecting {
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}

.list-area--selecting :deep(img) {
  -webkit-user-drag: none;
  pointer-events: none;
}

.list-area--pending {
  min-height: 100vh;
}

/*
 * Abas grudadas logo abaixo do cabeçalho (busca e filtros), por cima da lista que rola. Sobem junto
 * quando a linha do título se esconde (`--header-collapse`, ver useCollapsingHeader).
 */
.home-tabs {
  position: sticky;
  top: calc(var(--v-layout-top, 0px) + var(--safe-top) - var(--header-collapse, 0px));
  z-index: 2;
  background: rgb(var(--v-theme-background));
  transition: top 0.2s ease;
}

@media (prefers-reduced-motion: reduce) {
  .home-tabs {
    transition: none;
  }
}
</style>
