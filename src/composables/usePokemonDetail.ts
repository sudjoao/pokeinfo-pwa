import { computed, ref, shallowRef, watch, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ApiError } from '@/services/pokeapi/client'
import { collectSpecies } from '@/services/pokeapi/evolution.service'
import { usePokedexStore } from '@/stores/pokedex'
import { usePokemonDetailStore } from '@/stores/pokemonDetail'
import { buildDexList, type GameContext } from '@/utils/games'
import type { FormRegion } from '@/data/games'
import { describeError } from '@/utils/errors'
import { megaLineOf } from '@/utils/megas'
import { speciesIdOf } from '@/utils/forms'
import { whenIdle } from '@/utils/idle'
import { loadStaticLocations } from '@/utils/staticLocations'
import { HERO_ARTWORK_SIZE, preloadArtwork } from '@/utils/pokemon'
import type {
  EvolutionChain,
  PokemonDetail,
  PokemonEncounters,
  PokemonIndexEntry,
  PokemonSpecies,
  PokemonSummary,
  StaticLocations,
} from '@/types/pokemon'

export type DetailStatus = 'loading' | 'ready' | 'not-found' | 'error'
export type SectionStatus = 'loading' | 'ready' | 'error'

/** Vizinho na navegação anterior/próximo; `dexNumber` só existe com um jogo selecionado. */
export interface NeighborEntry extends PokemonIndexEntry {
  dexNumber?: number
}

/**
 * Orquestra o carregamento da tela de detalhe: primeiro o Pokémon (libera o topo da
 * tela), depois espécie + cadeia de evolução e os locais de encontro em paralelo. Reage à troca do id na rota.
 * Com um jogo selecionado (`context`), a navegação anterior/próximo segue a Pokédex dele.
 */
export function usePokemonDetail(
  idOrName: Ref<string>,
  context: Ref<GameContext | null>,
  /** O hero está mostrando o shiny: o artwork pré-carregado (deste e dos vizinhos) é o mesmo. */
  shiny: Ref<boolean> = ref(false),
) {
  const store = usePokemonDetailStore()
  const pokedex = usePokedexStore()
  const { t } = useI18n()

  // shallowRef: os objetos vêm prontos do cache (markRaw) e nunca são alterados por dentro.
  const detail = shallowRef<PokemonDetail | null>(null)
  const species = shallowRef<PokemonSpecies | null>(null)
  const chain = shallowRef<EvolutionChain | null>(null)
  /** Resumos (tipos) das espécies da cadeia, indexados por id da espécie. */
  const chainBaseSummaries = ref<Record<number, PokemonSummary>>({})
  /** Locais de encontro por jogo (null enquanto carrega ou em erro). */
  const encounters = shallowRef<PokemonEncounters | null>(null)
  /**
   * Locais de BDSP, Legends: Arceus, SV e Z-A (Bulbapedia, gerados em build), por espécie. Vêm
   * junto com `encounters`; null se o arquivo não carregou (a tela mostra o link da Bulbapedia).
   */
  const staticLocations = shallowRef<StaticLocations | null>(null)
  /**
   * Os locais ficam no fim da tela e a resposta pode passar de 500 KB (Magikarp): só são pedidos
   * quando a lista chega perto da tela (`requestEncounters`). Depois disso, a troca de Pokémon na
   * mesma tela já carrega junto, porque a pessoa está olhando essa parte.
   */
  let encountersWanted = false

  const status = ref<DetailStatus>('loading')
  const speciesStatus = ref<SectionStatus>('loading')
  const chainStatus = ref<SectionStatus>('loading')
  const encountersStatus = ref<SectionStatus>('loading')
  const loadError = ref<unknown>(null)
  const errorMessage = computed(() =>
    loadError.value ? describeError(loadError.value, t, 'detail.loadError') : null,
  )

  // Requisições não são canceladas (alimentam o cache); resultados antigos são ignorados.
  let generation = 0

  async function loadChain(current: number, chainId: number): Promise<void> {
    chainStatus.value = 'loading'
    try {
      const result = await store.ensureChain(chainId)
      const summaries = await pokedex.ensureSummaries(collectSpecies(result.root))
      if (current !== generation) return
      chainBaseSummaries.value = Object.fromEntries(summaries.map((s) => [s.id, s]))
      chain.value = result
      chainStatus.value = 'ready'
    } catch {
      if (current !== generation) return
      chainStatus.value = 'error'
    }
  }

  async function loadEncounters(current: number, pokemon: PokemonDetail): Promise<void> {
    encountersStatus.value = 'loading'
    try {
      const [result, extra] = await Promise.all([
        store.ensureEncounters(pokemon.id),
        // Falha aqui não derruba a seção: os jogos da PokéAPI continuam aparecendo.
        loadStaticLocations(pokemon.speciesId).catch(() => null),
      ])
      if (current !== generation) return
      encounters.value = result
      staticLocations.value = extra
      encountersStatus.value = 'ready'
    } catch {
      if (current !== generation) return
      encountersStatus.value = 'error'
    }
  }

  async function loadSpecies(current: number, speciesId: number): Promise<void> {
    speciesStatus.value = 'loading'
    try {
      const result = await store.ensureSpecies(speciesId)
      if (current !== generation) return
      species.value = result
      speciesStatus.value = 'ready'
      if (result.evolutionChainId) {
        await loadChain(current, result.evolutionChainId)
      } else {
        chainStatus.value = 'ready'
      }
    } catch {
      if (current !== generation) return
      speciesStatus.value = 'error'
      chainStatus.value = 'error'
    }
  }

  async function load(): Promise<void> {
    const current = ++generation
    status.value = 'loading'
    speciesStatus.value = 'loading'
    chainStatus.value = 'loading'
    encountersStatus.value = 'loading'
    loadError.value = null
    detail.value = null
    species.value = null
    chain.value = null
    chainBaseSummaries.value = {}
    encounters.value = null
    staticLocations.value = null

    const key = idOrName.value.trim().toLowerCase()
    if (!key) {
      status.value = 'not-found'
      return
    }

    // O artwork é a maior imagem da tela (LCP) e a URL sai do id: começa a baixar junto com o
    // JSON do detalhe (~300 KB) em vez de esperar ele chegar e a tela renderizar.
    if (/^\d+$/.test(key)) preloadArtwork(Number(key), HERO_ARTWORK_SIZE, shiny.value)

    try {
      const result = await store.ensureDetail(/^\d+$/.test(key) ? Number(key) : key)
      if (current !== generation) return
      detail.value = result
      status.value = 'ready'
      await Promise.all([
        loadSpecies(current, result.speciesId),
        encountersWanted ? loadEncounters(current, result) : undefined,
      ])
    } catch (error) {
      if (current !== generation) return
      if (error instanceof ApiError && error.status === 404) {
        status.value = 'not-found'
      } else {
        status.value = 'error'
        loadError.value = error
      }
    }
  }

  async function retry(): Promise<void> {
    if (status.value !== 'ready' || !detail.value) {
      await load()
      return
    }
    const current = generation
    const pending: Promise<void>[] = []
    if (speciesStatus.value !== 'ready' || chainStatus.value !== 'ready') {
      pending.push(loadSpecies(current, detail.value.speciesId))
    }
    if (encountersWanted && encountersStatus.value !== 'ready') {
      pending.push(loadEncounters(current, detail.value))
    }
    await Promise.all(pending)
  }

  /** Chamado quando a lista de locais se aproxima da tela. */
  function requestEncounters(): void {
    if (encountersWanted) return
    encountersWanted = true
    if (status.value === 'ready' && detail.value) loadEncounters(generation, detail.value)
  }

  // Pokédex do jogo selecionado (se houver). Falhas aqui não bloqueiam a tela:
  // sem as entradas, a navegação simplesmente volta a seguir a ordem nacional.
  const dexList = computed(() => {
    const dex = context.value?.dex
    const entries = dex ? pokedex.dexEntries[dex.slug] : undefined
    return dex && entries ? buildDexList(entries, dex, pokedex.regionalForms) : null
  })

  watch(
    () => context.value?.dex.slug,
    (slug) => {
      if (slug) pokedex.ensureDexEntries(slug).catch(() => {})
    },
    { immediate: true },
  )

  /** Posição do Pokémon atual na Pokédex do jogo: pela forma exata ou, se não houver, pela espécie. */
  const dexPosition = computed(() => {
    const list = dexList.value
    const current = detail.value
    if (!list || !current) return -1
    const byForm = list.findIndex((entry) => entry.id === current.id)
    return byForm >= 0 ? byForm : list.findIndex((entry) => entry.speciesId === current.speciesId)
  })

  /** Número do Pokémon atual na Pokédex do jogo selecionado (null fora dela). */
  const dexNumber = computed(() =>
    dexPosition.value >= 0 ? (dexList.value?.[dexPosition.value]?.dexNumber ?? null) : null,
  )

  /** Só as espécies do índice nacional: depois da última (#1025) não vem a forma 10001. */
  const nationalSpecies = computed(() => pokedex.index.filter((entry) => entry.id < 10000))

  // Navegação anterior/próximo: pela Pokédex do jogo quando o Pokémon está nela,
  // senão pelo índice nacional (que já fica em cache). Numa forma alternativa (id > 10000) a
  // posição é a da espécie dela: do Raichu de Alola, "próximo" é o Sandshrew, não a forma 10101.
  const neighbors = computed<{ list: readonly NeighborEntry[]; position: number }>(() => {
    if (dexPosition.value >= 0 && dexList.value) {
      return { list: dexList.value, position: dexPosition.value }
    }
    const id = detail.value?.id
    const species = id === undefined ? undefined : speciesIdOf(id)
    const list = nationalSpecies.value
    const position = species === undefined ? -1 : list.findIndex((entry) => entry.id === species)
    return { list, position }
  })
  const previous = computed<NeighborEntry | null>(() => {
    const { list, position } = neighbors.value
    return position > 0 ? (list[position - 1] ?? null) : null
  })
  const next = computed<NeighborEntry | null>(() => {
    const { list, position } = neighbors.value
    return position >= 0 ? (list[position + 1] ?? null) : null
  })

  /**
   * Megas da forma aberta que existem no jogo selecionado (todas, sem jogo), com a forma de onde
   * partem; null quando não há nenhuma.
   */
  const megaLine = computed(() =>
    detail.value && species.value
      ? megaLineOf(species.value.varieties, detail.value.id, context.value?.game.slug ?? null)
      : null,
  )

  /** Resumos (tipos) dos estágios da linha de megas, do mapa embutido no build: sem requisição. */
  const megaSummaries = computed<Record<number, PokemonSummary>>(() => {
    const line = megaLine.value
    if (!line) return {}
    return Object.fromEntries(
      [line.base, ...line.megas].map(({ pokemonId, name }) => [
        pokemonId,
        { id: pokemonId, name, types: pokedex.typesOf(pokemonId) ?? [] },
      ]),
    )
  })

  /**
   * Região da forma aberta (Raichu de Alola) ou da Pokédex do jogo (Sword/Shield → Galar): a
   * cadeia de evolução mostra as formas regionais dela, como a lista faz com os cards.
   */
  const FORM_REGION = /-(alola|galar|hisui|paldea)(?:-|$)/
  const formRegion = computed<FormRegion | null>(() => {
    const match = detail.value ? FORM_REGION.exec(detail.value.name) : null
    if (match) return match[1] as FormRegion
    return context.value?.dex.formRegion ?? null
  })

  /** Espécie da cadeia -> forma regional dela na região atual (só as que têm uma). */
  const chainForms = computed<Record<number, PokemonIndexEntry>>(() => {
    const region = formRegion.value
    const current = chain.value
    if (!region || !current) return {}
    const forms = pokedex.regionalForms[region]
    return Object.fromEntries(
      collectSpecies(current.root).flatMap((species) => {
        const form = forms.get(species.name)
        return form ? [[species.id, form]] : []
      }),
    )
  })

  /** Resumos da cadeia já trocados pela forma regional (artwork e tipos dela), quando houver. */
  const chainSummaries = computed<Record<number, PokemonSummary>>(() => {
    const result = { ...chainBaseSummaries.value }
    for (const [speciesId, form] of Object.entries(chainForms.value)) {
      const types = pokedex.typesOf(form.id)
      if (types) result[Number(speciesId)] = { id: form.id, name: form.name, types }
    }
    return result
  })

  watch(idOrName, load, { immediate: true })

  /**
   * Vizinhos prontos antes do toque: o artwork deles começa a baixar já, e a ficha (~300 KB cada)
   * quando o navegador ficar ocioso, para o deslizar/seta não mostrar o esqueleto inteiro. Não
   * baixa a ficha com economia de dados ligada; o store deduplica e guarda em cache.
   */
  function prefetchNeighbors(): void {
    const targets = [next.value, previous.value].filter((entry) => entry !== null)
    for (const entry of targets) preloadArtwork(entry.id, HERO_ARTWORK_SIZE, shiny.value)
    const connection = (navigator as { connection?: { saveData?: boolean } }).connection
    if (connection?.saveData) return
    whenIdle(() => {
      for (const entry of targets) {
        if (status.value === 'ready') store.ensureDetail(entry.id).catch(() => {})
      }
    })
  }
  watch([status, () => next.value?.id, () => previous.value?.id], ([state]) => {
    if (state === 'ready') prefetchNeighbors()
  })

  return {
    detail,
    species,
    chain,
    chainSummaries,
    chainForms,
    megaLine,
    megaSummaries,
    encounters,
    staticLocations,
    status,
    speciesStatus,
    chainStatus,
    encountersStatus,
    errorMessage,
    dexNumber,
    previous,
    next,
    retry,
    requestEncounters,
  }
}
