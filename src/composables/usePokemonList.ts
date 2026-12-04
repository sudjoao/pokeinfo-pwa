import { computed, ref, shallowRef, toRaw, watch } from 'vue'
import { useRoute, useRouter, type LocationQuery, type LocationQueryRaw } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { GAMES, type Game, type GameDex } from '@/data/games'
import { usePokedexStore } from '@/stores/pokedex'
import { useCaughtStore } from '@/stores/caught'
import { useFavoritesStore } from '@/stores/favorites'
import { usePokemonData } from '@/composables/usePokemonData'
import {
  ADVANCED_QUERY_KEYS,
  activeCount,
  advancedToQuery,
  applyAdvanced,
  EMPTY_ADVANCED,
  needsTable,
  parseAdvanced,
  sortValue,
  type AdvancedFilters,
  type SortKey,
} from '@/utils/advancedFilters'
import { useDebouncedRef } from '@/composables/useDebouncedRef'
import { buildDexList, findGame, resolveDex } from '@/utils/games'
import { recentGames, rememberRecentGame, saveGame } from '@/utils/lastGame'
import { describeError } from '@/utils/errors'
import { nameMatches, normalizeSearch, searchNumber } from '@/utils/search'
import { battleTypes } from '@/utils/typeChart'
import { formatHeight, formatWeight, isPokemonType } from '@/utils/pokemon'
import { exclusiveVersionOf, exclusiveVersions } from '@/utils/exclusives'
import { hasMegaEvolution, megaEntriesOf } from '@/utils/megas'
import type { ExclusiveVersion } from '@/data/exclusives'
import type {
  PokemonIndexEntry,
  PokemonListItem,
  PokemonSummary,
  PokemonType,
} from '@/types/pokemon'

export const PAGE_SIZE = 24

/** Um Pokémon tem no máximo dois tipos, então o filtro também para em dois. */
export const MAX_TYPE_FILTERS = 2

export type ListStatus = 'idle' | 'loading' | 'error' | 'done'

/** Filtro de captura: só capturados, só os que faltam, ou todos (null). */
export type CaughtFilter = 'caught' | 'missing' | null

function caughtFilterParam(value: unknown): CaughtFilter {
  if (value === '1') return 'caught'
  if (value === '0') return 'missing'
  return null
}

/** `?type=fire,flying` -> ['fire', 'flying'] (ignora nomes inválidos e repetidos). */
function typeFilterParam(value: unknown): PokemonType[] {
  if (typeof value !== 'string' || !value) return []
  const types = value.split(',').filter(isPokemonType)
  return [...new Set(types)].slice(0, MAX_TYPE_FILTERS)
}

/** Entrada da fonte da lista: o índice nacional ou a Pokédex do jogo, já resolvida para a forma. */
interface ListSource extends PokemonIndexEntry {
  dexNumber?: number
  speciesId?: number
}

/** Id usado na marcação de captura: a espécie (número nacional), mesmo quando o card é uma forma regional. */
function speciesOf(entry: ListSource): number {
  return entry.speciesId ?? entry.id
}

/**
 * Predicado de busca já resolvido para a query (número ou trecho do nome). O número casa o regional
 * da Pokédex do jogo e também o nacional ("25" em Sword/Shield acha o #25 de Galar e o Pikachu):
 * quem decora os números nacionais não precisa saber qual dos dois a lista está mostrando.
 */
function matcherFor(query: string): (entry: ListSource) => boolean {
  if (!query) return () => true
  const number = searchNumber(query)
  if (number !== null) {
    return (entry) => speciesOf(entry) === number || entry.dexNumber === number
  }
  const normalized = normalizeSearch(query)
  return (entry) => nameMatches(entry.name, normalized)
}

function queryParam(value: unknown): string | null {
  return typeof value === 'string' && value ? value : null
}

/** `?versions=both,sword` -> ['both', 'sword'] (a validação contra o jogo é feita depois). */
function listParam(value: unknown): string[] {
  if (typeof value !== 'string' || !value) return []
  return [...new Set(value.split(',').filter(Boolean))]
}

/** Chave do grupo "disponível nas duas versões" no filtro de versão. */
export const BOTH_VERSIONS = 'both'

/** Grupo de disponibilidade da espécie no jogo: o slug da versão exclusiva ou "both". */
function availabilityOf(gameSlug: string | undefined, speciesId: number): string {
  return exclusiveVersionOf(gameSlug, speciesId)?.slug ?? BOTH_VERSIONS
}

/** Parâmetros da URL que esta lista controla; os demais (ex.: `team`) são preservados. */
const OWN_QUERY_KEYS = [
  'q',
  'game',
  'dex',
  'caught',
  'type',
  'versions',
  'mega',
  ...ADVANCED_QUERY_KEYS,
]

function foreignQuery(query: LocationQuery): LocationQueryRaw {
  const result: LocationQueryRaw = {}
  for (const [key, value] of Object.entries(query)) {
    if (!OWN_QUERY_KEYS.includes(key)) result[key] = value
  }
  return result
}

/**
 * Orquestra busca + filtros (jogo, captura, tipo) + scroll infinito sobre a Pokédex.
 * A fonte da lista é o índice nacional ou a Pokédex regional do jogo escolhido;
 * os filtros são aplicados localmente e os lotes carregam só os resumos necessários.
 */
export function usePokemonList() {
  const store = usePokedexStore()
  const caughtStore = useCaughtStore()
  const favoritesStore = useFavoritesStore()
  const pokemonData = usePokemonData()
  const route = useRoute()
  const router = useRouter()
  const { t, locale } = useI18n()

  /** Rótulo do critério de ordenação para o card; null na ordem por número ou nome. */
  function sortLabelOf(id: number, sort: SortKey): string | undefined {
    if (sort === 'number' || sort === 'name') return undefined
    const value = sortValue(pokemonData.table.value?.rows[id], sort)
    if (value === null) return undefined
    if (sort === 'height') return formatHeight(value / 10, locale.value)
    if (sort === 'weight') return formatWeight(value / 10, locale.value)
    const name = sort === 'total' ? t('filters.sort.total') : t(`stat.${sort}`)
    return `${name} ${value}`
  }

  const query = ref(queryParam(route.query.q) ?? '')
  const debouncedQuery = useDebouncedRef(query, 300)
  const normalizedQuery = computed(() => debouncedQuery.value.trim().toLowerCase())

  const gameSlug = ref<string | null>(queryParam(route.query.game))
  const dexSlug = ref<string | null>(queryParam(route.query.dex))

  const game = computed<Game | null>(() => findGame(gameSlug.value))
  const dex = computed<GameDex | null>(() =>
    game.value ? resolveDex(game.value, dexSlug.value) : null,
  )

  const caughtFilter = ref<CaughtFilter>(caughtFilterParam(route.query.caught))
  const typeFilter = ref<PokemonType[]>(typeFilterParam(route.query.type))

  /** Versões do jogo atual que têm exclusivos (vazio em jogos de versão única). */
  const versions = computed<readonly ExclusiveVersion[]>(() => exclusiveVersions(game.value?.slug))
  /** Chaves válidas do filtro de versão: "both" (nas duas) + o slug de cada versão. */
  const availabilityKeys = computed<string[]>(() => [
    BOTH_VERSIONS,
    ...versions.value.map((item) => item.slug),
  ])
  /**
   * Filtro de disponibilidade (`?versions=both,sword`): quais grupos aparecem. Vazio = todos.
   * Os três grupos cobrem a Pokédex inteira, então marcar os três equivale a não filtrar.
   */
  const availability = ref<string[]>(listParam(route.query.versions))
  /** Filtro já validado contra o jogo atual (chaves de outro jogo são ignoradas). */
  const activeAvailability = computed(() =>
    game.value ? availability.value.filter((key) => availabilityKeys.value.includes(key)) : [],
  )

  /** Ordenação e filtros do botão "Filtros" (geração, categoria, fraqueza, habilidade…). */
  const advanced = ref<AdvancedFilters>(parseAdvanced(route.query))
  const advancedCount = computed(() => activeCount(advanced.value))

  /** Pedido de ver só as megas (`?mega=1`); vale onde a Pokédex atual tem alguma. */
  const megaOnly = ref(route.query.mega === '1')

  /** Índice nacional ou Pokédex do jogo, antes de trocar pelas megas. */
  const baseSource = computed<ListSource[]>(() => {
    if (!dex.value) return store.index
    const entries = store.dexEntries[dex.value.slug]
    return entries ? buildDexList(entries, dex.value, store.regionalForms) : []
  })

  /** Megas das espécies da Pokédex atual que existem no jogo (todas, na Nacional). */
  const megaEntries = computed<ListSource[]>(() => {
    const slug = game.value?.slug ?? null
    if (slug && !hasMegaEvolution(slug)) return []
    return megaEntriesOf(baseSource.value, slug, (id) => store.entryOf(id)?.name)
  })
  const megaCount = computed(() => megaEntries.value.length)

  /**
   * Filtro de megas em vigor. Com a Pokédex ainda baixando não dá para contar: mantém o pedido,
   * senão abrir um link com `?mega=1` perderia o parâmetro antes de a lista chegar.
   */
  const megaFilter = computed(() => {
    if (!megaOnly.value) return false
    const slug = game.value?.slug
    if (slug && !hasMegaEvolution(slug)) return false
    const pending = Boolean(dex.value) && !store.dexEntries[dex.value!.slug]
    return pending || megaCount.value > 0
  })

  function toggleMegaFilter(): void {
    megaOnly.value = !megaFilter.value
  }

  /** Quantos filtros do sheet "Filtros" estão ativos (a geração tem chip própria; as megas, não). */
  const moreFiltersCount = computed(
    () =>
      advancedCount.value -
      Number(advanced.value.generations.length > 0) +
      Number(megaFilter.value),
  )

  const source = computed<ListSource[]>(() =>
    megaFilter.value ? megaEntries.value : baseSource.value,
  )

  function setAdvanced(value: AdvancedFilters): void {
    advanced.value = value
  }

  /** "Limpar" do sheet "Filtros": só o que ele mostra (a geração e a ordenação têm controle próprio). */
  function clearMoreFilters(): void {
    megaOnly.value = false
    const { sort, desc, generations } = advanced.value
    advanced.value = { ...EMPTY_ADVANCED, sort, desc, generations }
  }

  /** Liga/desliga uma geração de estreia (várias valem juntas: "1 ou 4"). */
  function toggleGeneration(generation: number): void {
    const current = advanced.value.generations
    const generations = current.includes(generation)
      ? current.filter((item) => item !== generation)
      : [...current, generation].sort((a, b) => a - b)
    advanced.value = { ...advanced.value, generations }
  }

  function clearGenerations(): void {
    advanced.value = { ...advanced.value, generations: [] }
  }

  /** Lê os parâmetros próprios da URL, como na abertura: um link com outro jogo ou busca manda. */
  function readOwnQuery(next: LocationQuery): void {
    const q = queryParam(next.q) ?? ''
    query.value = q
    // Sem esperar o debounce: a lista e a URL já saem com a busca do link.
    debouncedQuery.value = q
    gameSlug.value = queryParam(next.game)
    dexSlug.value = queryParam(next.dex)
    caughtFilter.value = caughtFilterParam(next.caught)
    typeFilter.value = typeFilterParam(next.type)
    availability.value = listParam(next.versions)
    megaOnly.value = next.mega === '1'
    advanced.value = parseAdvanced(next)
  }

  // Links de fora da lista (ex.: "Favoritos" no menu, `/?fav=1`) mudam a URL com a tela já viva
  // (a Home e o team builder ficam em KeepAlive). Só reage na própria rota: a Home em cache
  // continua observando a URL enquanto o team builder está aberto.
  const ownRoute = route.name
  /** A última query que este composable escreveu: ao vê-la de volta, não há o que reprocessar. */
  let written = ''
  watch(
    () => route.query,
    (next) => {
      if (route.name !== ownRoute) return
      if (JSON.stringify(next) === written) return
      const parsed = parseAdvanced(next)
      const same =
        JSON.stringify(advancedToQuery(parsed)) === JSON.stringify(advancedToQuery(advanced.value))
      if (!same) {
        advanced.value = parsed
        return
      }
      const own = buildQuery()
      // A URL diz outro jogo, busca ou filtro do que a tela tem (o team builder aberto pela aba
      // Time depois de trocar de jogo na Home, um número regional na ficha, "Ver Pokémon desse
      // tipo"): o link manda, como se a tela abrisse agora.
      const conflict = OWN_QUERY_KEYS.some(
        (key) => key in next && String(next[key]) !== String(own[key] ?? ''),
      )
      if (conflict) {
        readOwnQuery(next)
        return
      }
      // "Pokédex" no menu (`/`) com a lista já aberta num jogo: a URL só deixou de dizer o que a
      // tela tem, e volta a dizer o jogo e os filtros (senão um recarregar ou compartilhar perderia
      // o contexto).
      const canonical = { ...foreignQuery(next), ...own }
      if (JSON.stringify(canonical) !== JSON.stringify({ ...next }))
        router.replace({ query: canonical })
    },
  )

  // A tabela de stats/habilidades só é baixada quando algum filtro precisa dela.
  const tableLoading = ref(false)
  watch(
    advanced,
    (value) => {
      if (!needsTable(value) || pokemonData.table.value) return
      tableLoading.value = true
      pokemonData
        .load()
        .catch(() => {})
        .finally(() => (tableLoading.value = false))
    },
    { immediate: true },
  )

  function setGame(slug: string | null): void {
    gameSlug.value = slug
    dexSlug.value = null
    caughtFilter.value = null
    availability.value = []
    // Fairy antes da 6ª geração (ou Dark/Steel na 1ª) deixaria a lista vazia sem explicar.
    const next = findGame(slug)
    if (!next) return
    const types = battleTypes(next.generation)
    if (typeFilter.value.some((type) => !types.includes(type)))
      typeFilter.value = typeFilter.value.filter((type) => types.includes(type))
    if (advanced.value.weakTo && !types.includes(advanced.value.weakTo))
      advanced.value = { ...advanced.value, weakTo: null }
  }

  function toggleAvailability(key: string): void {
    const current = activeAvailability.value
    availability.value = current.includes(key)
      ? current.filter((item) => item !== key)
      : [...current, key]
  }

  function clearAvailability(): void {
    availability.value = []
  }

  function setCaughtFilter(filter: CaughtFilter): void {
    caughtFilter.value = filter
  }

  function setDex(slug: string): void {
    dexSlug.value = slug
  }

  /** Liga/desliga um tipo; com dois já escolhidos, o novo substitui o mais recente. */
  function toggleType(type: PokemonType): void {
    const current = typeFilter.value
    if (current.includes(type)) {
      typeFilter.value = current.filter((item) => item !== type)
    } else if (current.length < MAX_TYPE_FILTERS) {
      typeFilter.value = [...current, type]
    } else {
      typeFilter.value = [...current.slice(0, MAX_TYPE_FILTERS - 1), type]
    }
  }

  function clearTypes(): void {
    typeFilter.value = []
  }

  /** Busca ou algum filtro restringe a lista (o jogo e a Pokédex não contam: são a fonte). */
  const hasFilters = computed(
    () =>
      Boolean(query.value.trim()) ||
      caughtFilter.value !== null ||
      typeFilter.value.length > 0 ||
      activeAvailability.value.length > 0 ||
      megaFilter.value ||
      advancedCount.value > 0,
  )

  /** Saída do estado vazio: tira busca e filtros, mantendo o jogo, a Pokédex e a ordenação. */
  function clearFilters(): void {
    query.value = ''
    caughtFilter.value = null
    typeFilter.value = []
    availability.value = []
    megaOnly.value = false
    advanced.value = { ...EMPTY_ADVANCED, sort: advanced.value.sort, desc: advanced.value.desc }
  }

  function setSort(sort: SortKey, desc: boolean): void {
    advanced.value = { ...advanced.value, sort, desc }
  }

  // Carregamento das entradas da Pokédex do jogo (uma requisição por dex, cacheada na store).
  const dexLoading = ref(false)
  const dexError = ref<unknown>(null)

  async function loadDex(): Promise<void> {
    const current = dex.value
    dexError.value = null
    if (!current || store.dexEntries[current.slug]) {
      dexLoading.value = false
      return
    }
    dexLoading.value = true
    try {
      await store.ensureDexEntries(current.slug)
    } catch (error) {
      if (dex.value?.slug !== current.slug) return
      dexError.value = error
    } finally {
      if (dex.value?.slug === current.slug) dexLoading.value = false
    }
  }

  /**
   * Filtros aplicados à fonte. O de captura lê o conjunto sem rastreamento reativo: marcar um
   * card não pode encolher a lista no meio da paginação (o próximo lote pularia um Pokémon).
   * O de tipo exige que o Pokémon tenha todos os tipos escolhidos (lê o mapa de tipos, que já
   * está pronto antes de a lista aparecer). A lista só reaplica os filtros quando eles mudam.
   */
  const filterRevision = ref(0)
  const filtered = computed(() => {
    void filterRevision.value
    return filterSource(game.value ? caughtFilter.value : null)
  })

  /** A fonte com a busca e os filtros, e o de captura só quando `status` não é null. */
  function filterSource(status: CaughtFilter): ListSource[] {
    const matches = matcherFor(normalizedQuery.value)
    const caught = caughtStore.caughtInRaw(game.value?.slug)
    const types = typeFilter.value
    const gameKey = game.value?.slug
    const groups = activeAvailability.value
    const basic = source.value.filter((entry) => {
      if (!matches(entry)) return false
      if (status !== null && caught.has(speciesOf(entry)) !== (status === 'caught')) return false
      if (groups.length && !groups.includes(availabilityOf(gameKey, speciesOf(entry)))) return false
      if (types.length === 0) return true
      const own = store.typesOf(entry.id)
      return own !== undefined && types.every((type) => own.includes(type))
    })
    const table = pokemonData.table.value
    return applyAdvanced(basic, advanced.value, {
      rows: table?.rows ?? null,
      abilityIndex: table?.abilityIndex ?? null,
      typesOf: (id) => store.typesOf(id),
      // Sem rastreamento, pelo mesmo motivo da captura: desfavoritar não encolhe a lista no meio.
      favorites: toRaw(favoritesStore.ids),
      generation: game.value?.generation,
    })
  }

  /**
   * Lista da exportação: busca e filtros da tela, sem o de captura (a exportação escolhe entre
   * faltantes, capturados e todos). Lida na hora de abrir, com o estado de captura em dia.
   */
  function exportSource(): ListSource[] {
    return filterSource(null)
  }

  /** Quantos Pokémon da Pokédex atual há em cada grupo ("both" e cada versão). */
  const availabilityCounts = computed<Record<string, number>>(() => {
    const counts: Record<string, number> = {}
    const gameKey = game.value?.slug
    if (!gameKey || versions.value.length === 0) return counts
    for (const key of availabilityKeys.value) counts[key] = 0
    for (const entry of source.value) {
      const key = availabilityOf(gameKey, speciesOf(entry))
      counts[key] = (counts[key] ?? 0) + 1
    }
    return counts
  })

  /**
   * Quantos Pokémon da fonte atual estrearam em cada geração (o sheet de geração mostra); null
   * enquanto a tabela de dados não chegou.
   */
  const generationCounts = computed<Record<number, number> | null>(() => {
    const rows = pokemonData.table.value?.rows
    if (!rows) return null
    const counts: Record<number, number> = {}
    for (const entry of source.value) {
      const generation = rows[entry.id]?.[8]
      if (generation) counts[generation] = (counts[generation] ?? 0) + 1
    }
    return counts
  })

  /** Ids de espécie capturados no jogo atual (reativo por id: só o card tocado re-renderiza). */
  const caughtIds = computed(() => caughtStore.caughtIn(game.value?.slug))

  /**
   * Capturados e faltantes dentro da Pokédex atual (o conjunto do jogo pode ter espécies de outras
   * dexes). Lê o conjunto sem rastrear cada id: a dependência é a revisão do store (uma por toque),
   * não ~1.300 chaves.
   */
  const caughtCount = computed(() => {
    void caughtStore.revision
    const ids = caughtStore.caughtInRaw(game.value?.slug)
    let count = 0
    for (const entry of source.value) if (ids.has(speciesOf(entry))) count++
    return count
  })
  const missingCount = computed(() => source.value.length - caughtCount.value)

  function toggleCaught(speciesId: number): void {
    if (game.value) caughtStore.toggle(game.value.slug, speciesId)
  }

  // shallowRef: os itens não mudam depois de carregados; a lista é substituída a cada lote.
  const items = shallowRef<PokemonListItem[]>([])
  const status = ref<ListStatus>('idle')
  const loadError = ref<unknown>(null)
  const errorMessage = computed(() =>
    loadError.value ? describeError(loadError.value, t, 'home.loadMoreError') : null,
  )
  /** Muda a cada reset; usado como :key para reiniciar o scroll infinito. */
  const listKey = ref(0)

  const sourceLoading = computed(() => dexLoading.value || tableLoading.value)
  const sourceError = computed(() =>
    dexError.value ? describeError(dexError.value, t, 'error.loadDex') : null,
  )
  const sourceReady = computed(
    () =>
      !sourceLoading.value &&
      !sourceError.value &&
      (!dex.value || Boolean(store.dexEntries[dex.value.slug])),
  )

  const hasMore = computed(() => items.value.length < filtered.value.length)
  const isEmpty = computed(() => sourceReady.value && filtered.value.length === 0)

  let generation = 0

  async function loadMore(): Promise<ListStatus> {
    if (status.value === 'loading') return status.value
    if (!hasMore.value) {
      status.value = 'done'
      return status.value
    }

    const current = ++generation
    status.value = 'loading'
    loadError.value = null

    const batch = filtered.value.slice(items.value.length, items.value.length + PAGE_SIZE)
    const gameKey = game.value?.slug

    try {
      const summaries = await store.ensureSummaries(batch)
      if (current !== generation) return status.value
      items.value = [...items.value, ...toListItems(batch, summaries, gameKey)]
      status.value = hasMore.value ? 'idle' : 'done'
    } catch (error) {
      if (current !== generation) return status.value
      loadError.value = error
      status.value = 'error'
    }
    return status.value
  }

  /** Itens da lista a partir das entradas da fonte e dos resumos carregados. */
  function toListItems(
    batch: readonly ListSource[],
    summaries: readonly PokemonSummary[],
    gameKey: string | undefined,
  ): PokemonListItem[] {
    return summaries.map((summary, i) => {
      const entry = batch[i]
      return {
        ...summary,
        dexNumber: entry?.dexNumber,
        speciesId: entry?.speciesId,
        exclusiveTo: entry ? exclusiveVersionOf(gameKey, speciesOf(entry))?.title : undefined,
        sortLabel: sortLabelOf(summary.id, advanced.value.sort),
      }
    })
  }

  /**
   * Reaplica o filtro de captura ao voltar para a lista (do detalhe, onde também se marca): os
   * cards que não cabem mais no filtro saem e os que voltaram entram, no lugar certo, sem reiniciar
   * a lista nem perder a rolagem. Marcar na própria grade continua não mexendo na lista.
   */
  async function refresh(): Promise<void> {
    if (!game.value || !caughtFilter.value) return
    filterRevision.value++
    const next = filtered.value
    const count = Math.min(items.value.length, next.length)
    const batch = next.slice(0, count)
    if (
      batch.length === items.value.length &&
      batch.every((entry, i) => entry.id === items.value[i]?.id)
    )
      return
    const current = ++generation
    try {
      const summaries = await store.ensureSummaries(batch)
      if (current !== generation) return
      // Os cards que continuam na lista mantêm o mesmo objeto (o v-memo da grade não os refaz);
      // só os que entraram ganham um item novo.
      const previous = new Map(items.value.map((item) => [item.id, item]))
      const fresh = toListItems(batch, summaries, game.value?.slug)
      items.value = fresh.map((item) => previous.get(item.id) ?? item)
      if (status.value !== 'loading') status.value = hasMore.value ? 'idle' : 'done'
    } catch {
      // Os resumos já estavam em memória; se algo falhar, a lista fica como estava.
    }
  }

  function reset(): void {
    generation++
    listKey.value++
    items.value = []
    status.value = 'idle'
    loadError.value = null
  }

  async function retry(): Promise<void> {
    if (dexError.value) {
      await loadDex()
      return
    }
    status.value = 'idle'
    await loadMore()
  }

  function buildQuery(): LocationQueryRaw {
    const result: LocationQueryRaw = {}
    if (normalizedQuery.value) result.q = normalizedQuery.value
    if (game.value) {
      result.game = game.value.slug
      if (game.value.dexes.length > 1 && dex.value) result.dex = dex.value.slug
      if (caughtFilter.value) result.caught = caughtFilter.value === 'caught' ? '1' : '0'
      if (activeAvailability.value.length) result.versions = activeAvailability.value.join(',')
    }
    if (typeFilter.value.length) result.type = typeFilter.value.join(',')
    if (megaFilter.value) result.mega = '1'
    return { ...result, ...advancedToQuery(advanced.value) }
  }

  watch(
    [
      normalizedQuery,
      () => game.value?.slug,
      () => dex.value?.slug,
      caughtFilter,
      typeFilter,
      activeAvailability,
      megaFilter,
      advanced,
    ],
    () => {
      const query = { ...foreignQuery(route.query), ...buildQuery() }
      written = JSON.stringify(query)
      router.replace({ query })
    },
  )

  watch(dex, () => loadDex())

  // A escolha de jogo/Pokédex vale para a próxima visita (o router a devolve à URL).
  watch([() => game.value?.slug, () => dex.value?.slug], () => saveGame(game.value, dex.value))

  /** Jogos usados por último (fora o atual), no topo do seletor de jogo. */
  const recent = ref<string[]>(recentGames())
  watch(
    () => game.value?.slug,
    () => {
      rememberRecentGame(game.value)
      recent.value = recentGames()
    },
    { immediate: true },
  )
  const recentGameList = computed<Game[]>(() =>
    recent.value
      .filter((slug) => slug !== game.value?.slug)
      .flatMap((slug) => {
        const found = findGame(slug)
        return found ? [found] : []
      }),
  )

  // Qualquer filtro novo reinicia a lista e volta ao topo (a URL muda por replace, que não rola).
  watch(
    [
      source,
      normalizedQuery,
      caughtFilter,
      typeFilter,
      activeAvailability,
      advanced,
      () => pokemonData.table.value,
    ],
    () => {
      reset()
      window.scrollTo({ top: 0 })
    },
  )

  loadDex()

  return {
    query,
    games: GAMES,
    recentGames: recentGameList,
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
    availability: activeAvailability,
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
    source,
    filtered,
    exportSource,
    items,
    status,
    errorMessage,
    listKey,
    hasMore,
    isEmpty,
    sourceLoading,
    sourceError,
    loadMore,
    refresh,
    retry,
  }
}
