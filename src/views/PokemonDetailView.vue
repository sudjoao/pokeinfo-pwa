<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  h,
  nextTick,
  onActivated,
  onBeforeUnmount,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
  type Component,
} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  mdiChevronDown,
  mdiCompareHorizontal,
  mdiDotsVertical,
  mdiImageOutline,
  mdiLinkVariant,
} from '@mdi/js'
import { usePokemonDetail, type NeighborEntry } from '@/composables/usePokemonDetail'
import { useCry } from '@/composables/useCry'
import { announce } from '@/composables/useAnnouncer'
import { focusPageTitle } from '@/composables/usePageFocus'
import { useCaughtStore } from '@/stores/caught'
import { useFavoritesStore } from '@/stores/favorites'
import { useHuntsStore, useShinyCaughtStore } from '@/stores/shiny'
import { hasShinies } from '@/utils/shiny'
import ShinyHuntCard from '@/components/organisms/ShinyHuntCard.vue'
import { useDexLabel } from '@/composables/useDexLabel'
import { useListShiny } from '@/composables/useListShiny'
import { gameContextFromQuery, gameContextQuery } from '@/utils/games'
import { exclusiveVersionOf } from '@/utils/exclusives'
import { isMega, megaLabel, pokemonLabel, withoutMegas } from '@/utils/megas'
import { speciesIdOf } from '@/utils/forms'
import { bulbapediaLocationsUrl } from '@/utils/staticLocations'
import { formatDexNumber } from '@/utils/pokemon'
import { speciesDisplayName } from '@/utils/species'
import { LATEST_GENERATION } from '@/utils/typeChart'
import { useMountOnOpen } from '@/composables/useMountOnOpen'
import { useRecentStore } from '@/stores/recent'
import { useShareImage } from '@/composables/useShareImage'
import { useAbilityInfo } from '@/composables/useAbilityInfo'
import { useEggCompatibility } from '@/composables/useEggCompatibility'
import { useSwipe } from '@/composables/useSwipe'
import { useTeam } from '@/composables/useTeam'
import { useShortcut } from '@/composables/useShortcut'
import { prefersReducedMotion } from '@/composables/usePrefersReducedMotion'
import { shareLink } from '@/composables/useShare'
import { readStorage, writeStorage } from '@/utils/storage'
import DetailLayout from '@/components/templates/DetailLayout.vue'
import AppNotice from '@/components/molecules/AppNotice.vue'
import BackToTop from '@/components/atoms/BackToTop.vue'
import CardSkeleton from '@/components/molecules/CardSkeleton.vue'
import NeighborNav, { type NeighborLink } from '@/components/molecules/NeighborNav.vue'
import SectionNav, { type PageSection } from '@/components/molecules/SectionNav.vue'
import EmptyState from '@/components/molecules/EmptyState.vue'
import PokemonHero from '@/components/molecules/PokemonHero.vue'
import AboutGrid from '@/components/molecules/AboutGrid.vue'
import AbilityList from '@/components/molecules/AbilityList.vue'
import StatsList from '@/components/molecules/StatsList.vue'
import VarietyChips from '@/components/molecules/VarietyChips.vue'
import PokedexCard from '@/components/molecules/PokedexCard.vue'
import TrainingCard from '@/components/molecules/TrainingCard.vue'
import BreedingCard from '@/components/molecules/BreedingCard.vue'
import TypeDefenses from '@/components/organisms/TypeDefenses.vue'
import AbilitySheet from '@/components/organisms/AbilitySheet.vue'
import EggCompatSheet from '@/components/organisms/EggCompatSheet.vue'
import EvolutionChain from '@/components/organisms/EvolutionChain.vue'
import MegaEvolutionCard from '@/components/organisms/MegaEvolutionCard.vue'
import LocationList from '@/components/organisms/LocationList.vue'
import PokemonDetailSkeleton from '@/components/organisms/PokemonDetailSkeleton.vue'

const ShareImageDialog = defineAsyncComponent(
  () => import('@/components/organisms/ShareImageDialog.vue'),
)
const CaptureSheet = defineAsyncComponent(() => import('@/components/organisms/CaptureSheet.vue'))

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const { dexLabel } = useDexLabel()

/**
 * Cards carregados sob demanda (a tabela de golpes, ~16 KB gz, vem num chunk próprio, em paralelo
 * com o resto da tela). Enquanto o chunk baixa, no lugar fica um card com o título e um esqueleto:
 * sem ele a coluna ficava vazia e a página pulava quando o card chegava (e a lista de locais, que
 * só é pedida quando chega perto da tela, parecia perto antes da hora).
 */
function asyncCard(loader: () => Promise<{ default: Component }>, titleKey: string) {
  return defineAsyncComponent({
    loader,
    loadingComponent: () => h(CardSkeleton, { title: t(titleKey) }),
    delay: 0,
  })
}
const MovesCard = asyncCard(() => import('@/components/organisms/MovesCard.vue'), 'moves.title')
const SpritesCard = asyncCard(
  () => import('@/components/organisms/SpritesCard.vue'),
  'sprites.title',
)
const HeldItemsCard = asyncCard(
  () => import('@/components/organisms/HeldItemsCard.vue'),
  'heldItems.title',
)
const GenerationChangesCard = asyncCard(
  () => import('@/components/organisms/GenerationChangesCard.vue'),
  'changes.title',
)

const idParam = computed(() => String(route.params.id ?? ''))
/** Jogo selecionado na Home, preservado na URL (`?game=&dex=`). */
const context = computed(() => gameContextFromQuery(route.query))

/**
 * Artwork shiny no hero: começa como a lista está (a preferência "Shiny" dos cards) e continua
 * ligado ao navegar entre Pokémon (para comparar shinies). Trocar aqui não muda a lista.
 */
const shiny = ref(useListShiny().shiny.value)

const {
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
} = usePokemonDetail(idParam, context, shiny)

/**
 * A lista de locais chegou perto da tela: só agora os encontros (resposta grande) são pedidos.
 * Enquanto espécie e evolução carregam a página fica curta e a lista "parece" perto; por isso só
 * vale depois que essas seções assentam.
 */
const locationsNear = ref(false)
function onLocationsNear(visible: boolean): void {
  locationsNear.value = visible
}
watch([locationsNear, speciesStatus, chainStatus], ([near, speciesState, chainState]) => {
  if (near && speciesState !== 'loading' && chainState !== 'loading') requestEncounters()
})

/** Fonte dos locais de BDSP, Legends: Arceus, SV e Z-A (e saída quando o arquivo não carregou). */
const bulbapediaUrl = computed(() =>
  species.value ? bulbapediaLocationsUrl(species.value.id, species.value.name) : null,
)

const regional = computed(() =>
  context.value && dexNumber.value !== null
    ? {
        number: dexNumber.value,
        dexLabel: dexLabel(context.value.dex),
        gameTitle: context.value.game.title,
      }
    : null,
)

/**
 * Rótulo dos vizinhos: número regional quando a navegação segue a Pokédex do jogo; na Nacional,
 * o da espécie (uma forma, como o Raichu de Alola, tem id 10100 mas é o #0026).
 */
function neighborNumber(entry: NeighborEntry): string {
  return entry.dexNumber === undefined
    ? formatDexNumber(speciesIdOf(entry.id))
    : formatDexNumber(entry.dexNumber, 3)
}

function neighborLink(entry: NeighborEntry | null): NeighborLink | null {
  return entry
    ? { id: entry.id, number: neighborNumber(entry), name: pokemonLabel(entry.id, entry.name) }
    : null
}
const previousLink = computed(() => neighborLink(previous.value))
const nextLink = computed(() => neighborLink(next.value))

const cry = useCry()

const caughtStore = useCaughtStore()
const recent = useRecentStore()
const captureOpen = ref(false)
const captureMounted = useMountOnOpen(captureOpen)
/** Estado de captura no jogo da URL; undefined (sem jogo) esconde o botão no hero. */
const caught = computed(() =>
  context.value && detail.value
    ? caughtStore.isCaught(context.value.game.slug, detail.value.speciesId)
    : undefined,
)

function toggleCaught(): void {
  if (context.value && detail.value) {
    caughtStore.toggle(context.value.game.slug, detail.value.speciesId)
  }
}

/** Versão do jogo da URL em que a espécie é exclusiva (null quando existe nas duas ou sem jogo). */
const exclusiveTo = computed(() =>
  context.value && detail.value
    ? (exclusiveVersionOf(context.value.game.slug, detail.value.speciesId)?.title ?? null)
    : null,
)

/**
 * Nome como a lista mostra: "Mega Charizard X" nas megas (não "Charizard Mega X") e o nome em
 * espanhol da espécie no idioma `es`. Vale para o título da aba, o h1, o hero e os diálogos.
 */
const displayName = computed(() => {
  const current = detail.value
  if (!current) return ''
  return isMega(current.id)
    ? megaLabel(current.name)
    : speciesDisplayName(species.value, current.name, locale.value)
})
const title = computed(() => displayName.value || t('app.name'))

watch(
  [displayName, locale],
  ([name]) => {
    document.title = name ? t('app.detailTitle', { name }) : t('app.dexTitle')
  },
  { immediate: true },
)

watch(detail, (value) => {
  // Se a tela foi aberta por um toque no card, o grito já tocou dentro do gesto;
  // aqui cobrimos a abertura por URL direta (o iOS pode recusar sem gesto, e tudo bem).
  if (value) cry.autoPlay(value.id, value.cryUrl)
  // Também cobre a abertura por URL direta, por isso o registro fica aqui e não no card.
  if (value) recent.visit(value.id)
})

// Troca de Pokémon na mesma tela (vizinho, swipe, evolução, forma): o leitor de tela não percebe
// sozinho. Se o foco ficou num controle que ainda existe (ex.: "próximo"), só anuncia o nome,
// para a pessoa poder seguir apertando; se ele sumiu (o estágio atual vira texto), vai para o h1.
let shownId: number | undefined
watch(
  () => detail.value?.id,
  (id) => {
    // Entre um e outro o detalhe fica undefined (carregando): compara com o último mostrado.
    if (id === undefined) return
    const previousId = shownId
    shownId = id
    if (previousId === undefined || id === previousId) return
    nextTick(() => {
      const active = document.activeElement
      if (!active || active === document.body || !active.isConnected) focusPageTitle()
      else announce(title.value)
    })
  },
)

/**
 * Navega para outro Pokémon tocando o grito ainda dentro do gesto do usuário; mantém o jogo na URL.
 * Usa replace para o histórico ficar sempre "lista → detalhe": por mais Pokémon que a pessoa
 * percorra (vizinhos, evoluções, formas), voltar leva direto à listagem com os filtros de antes.
 */
function goTo(id: number): void {
  cry.play(id)
  router.replace({ name: 'pokemon', params: { id }, query: gameContextQuery(context.value) })
}

function goBack(): void {
  if (window.history.state?.back) router.back()
  else router.push({ name: 'home', query: gameContextQuery(context.value) })
}

/** As megas ficam na seção própria (e só nos jogos em que existem), fora dos chips de formas. */
const formVarieties = computed(() => withoutMegas(species.value?.varieties ?? []))
const showVarieties = computed(() => formVarieties.value.length > 1)

const favorites = useFavoritesStore()

const shinyCaught = useShinyCaughtStore()
const hunts = useHuntsStore()
/** Caçada de shiny do jogo da URL (só com jogo e a partir da 2ª geração, quando existe shiny). */
const shinyContext = computed(() =>
  context.value && detail.value && hasShinies(context.value.game.generation)
    ? { game: context.value.game, speciesId: detail.value.speciesId }
    : null,
)
const hunt = computed(() =>
  shinyContext.value
    ? hunts.huntOf(shinyContext.value.game.slug, shinyContext.value.speciesId)
    : null,
)

/**
 * Caçada em andamento (contador acima de zero ao abrir a ficha) fica à vista, antes dos golpes; sem
 * caçada, o card vai para "Mais detalhes". Decidido ao abrir cada Pokémon, não a cada toque: o card
 * não pode pular de lugar no primeiro "+1".
 */
const huntPinned = ref(false)
watch(
  () => detail.value?.id,
  () => {
    huntPinned.value = (hunt.value?.count ?? 0) > 0
  },
  { immediate: true },
)

function updateHunt(change: { count?: number; charm?: boolean; masuda?: boolean }): void {
  const target = shinyContext.value
  if (target) hunts.update(target.game.slug, target.speciesId, change)
}

/** Desfaz o último "Zerar" (o contador pode estar em milhares e o toque é fácil de errar). */
const undoHuntReset = shallowRef<(() => void) | null>(null)

function resetHunt(): void {
  const target = shinyContext.value
  if (!target) return
  const previous = hunts.huntOf(target.game.slug, target.speciesId)
  hunts.reset(target.game.slug, target.speciesId)
  undoHuntReset.value = previous?.count
    ? () => hunts.update(target.game.slug, target.speciesId, previous)
    : null
}
const favorite = computed(() => (detail.value ? favorites.isFavorite(detail.value.id) : false))

const ability = useAbilityInfo()
const egg = useEggCompatibility()

// Deslizar para os lados troca de Pokémon (anterior/próximo), como virar página.
useSwipe(useTemplateRef<HTMLElement>('swipeArea'), {
  onNext: () => next.value && goTo(next.value.id),
  onPrevious: () => previous.value && goTo(previous.value.id),
})
// No teclado, as setas fazem o mesmo.
useShortcut(['ArrowLeft', 'ArrowRight'], (event) => {
  const target = event.key === 'ArrowRight' ? next.value : previous.value
  if (target) goTo(target.id)
})

const notice = ref<string | null>(null)

/*
 * Atalhos para as seções (chips grudados sob o cabeçalho), na ordem da página: o que se consulta
 * durante o jogo primeiro, e o resto em "Mais detalhes". A rolagem para abaixo do cabeçalho e dos
 * chips pelo scroll-padding-top do <html> (main.css).
 */
const SECTION_IDS = ['defenses', 'evolution', 'locations', 'stats', 'moves', 'more'] as const
/** Seções dentro de "Mais detalhes": um link antigo com `#about` abre o bloco antes de rolar. */
const MORE_IDS = ['about', 'training', 'breeding'] as const

/**
 * "Mais detalhes" (Pokédex, dados, treino, reprodução, sprites…) começa recolhido; quem abre uma
 * vez costuma querer ver sempre, então o estado fica salvo no aparelho.
 */
const MORE_KEY = 'pokeinfo:detail-more:v1'
const moreOpen = ref(readStorage<boolean>(MORE_KEY) === true)
watch(moreOpen, (open) => writeStorage(MORE_KEY, open))
const sections = computed<PageSection[]>(() =>
  SECTION_IDS.map((id) => ({ id, label: t(`detail.sections.${id}`) })),
)
const activeSection = ref<string | null>(null)
let sectionObserver: IntersectionObserver | null = null

/** Observa as seções: a que cruza a faixa logo abaixo do cabeçalho fica marcada nos chips. */
function watchSections(): void {
  sectionObserver?.disconnect()
  sectionObserver = null
  if (typeof IntersectionObserver === 'undefined') return
  const visible = new Map<string, number>()
  sectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.set(entry.target.id, entry.boundingClientRect.top)
        else visible.delete(entry.target.id)
      }
      // Entre as visíveis, a mais alta na tela.
      let best: string | null = null
      let top = Infinity
      for (const [id, y] of visible) {
        if (y < top) {
          top = y
          best = id
        }
      }
      if (best) activeSection.value = best
    },
    { rootMargin: '-140px 0px -45% 0px' },
  )
  for (const { id } of sections.value) {
    const el = document.getElementById(id)
    if (el) sectionObserver.observe(el)
  }
}

function goToSection(id: string): void {
  const el = document.getElementById(id)
  if (!el) return
  // O atalho para "Mais" abre o bloco: só o título dele não ajuda.
  if (id === 'more') moreOpen.value = true
  router.replace({ query: route.query, hash: `#${id}` })
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  activeSection.value = id
}

// Com a ficha pronta, começa a observar (as seções existem só então); um link com #seção (ou
// trocar de Pokémon com o hash na URL) rola até ela.
watch(
  () => [status.value, detail.value?.id] as const,
  ([state]) => {
    if (state !== 'ready') return
    nextTick(() => {
      watchSections()
      const hash = route.hash.slice(1)
      const inMore = MORE_IDS.includes(hash as (typeof MORE_IDS)[number])
      if (inMore) moreOpen.value = true
      if (hash && (inMore || SECTION_IDS.includes(hash as (typeof SECTION_IDS)[number]))) {
        // Abrir "Mais detalhes" monta os cards dele: espera o próximo render para achar a seção.
        nextTick(() => document.getElementById(hash)?.scrollIntoView({ block: 'start' }))
        activeSection.value = inMore ? 'more' : hash
      }
    })
  },
  { flush: 'post' },
)
onActivated(() => nextTick(watchSections))
onBeforeUnmount(() => sectionObserver?.disconnect())

/**
 * O nome do Pokémon já está no hero: o cabeçalho só mostra o título quando o nome do hero sai da
 * tela (rolando para baixo), em vez de repetir o nome duas vezes no topo.
 */
const heroRef = useTemplateRef<HTMLElement>('hero')
const heroNameVisible = ref(false)
let heroObserver: IntersectionObserver | null = null
watch(heroRef, (el) => {
  heroObserver?.disconnect()
  heroObserver = null
  heroNameVisible.value = false
  const name = el?.querySelector('h2')
  if (!name || typeof IntersectionObserver === 'undefined') return
  heroObserver = new IntersectionObserver(
    ([entry]) => {
      heroNameVisible.value = entry?.isIntersecting ?? false
    },
    // A faixa do cabeçalho (64 px + área segura, aproximada) conta como fora da tela.
    { rootMargin: '-72px 0px 0px 0px' },
  )
  heroObserver.observe(name)
})
onBeforeUnmount(() => heroObserver?.disconnect())

/** Time do jogo da URL (um por jogo, salvo no aparelho): o botão do cabeçalho põe e tira a forma aberta. */
const team = useTeam(() => context.value?.game)
const inTeam = computed(() => !!detail.value && team.has(detail.value.id))

function toggleTeam(): void {
  const current = detail.value
  const game = context.value?.game
  if (!current || !game) return
  const result = team.toggle(current.id)
  const name = displayName.value
  notice.value =
    result === 'full'
      ? t('team.full')
      : t(result === 'added' ? 'team.addedFromDetail' : 'team.removedFromDetail', {
          name,
          game: game.title,
        })
}

function share(): void {
  if (!detail.value) return
  shareLink(title.value, window.location.href).then((result) => {
    if (result === 'copied') notice.value = t('common.linkCopied')
    else if (result === 'failed') notice.value = t('common.shareFailed')
  })
}

const shareImage = useShareImage()
const shareImageMounted = useMountOnOpen(shareImage.open)

function openShareImage(): void {
  const current = detail.value
  if (!current) return
  shareImage.generate(
    async () => {
      const { pokemonImage } = await import('@/utils/shareImage')
      return pokemonImage(current, {
        title: 'PokeInfo',
        subtitle: context.value?.game.title,
        type: (type) => t(`type.${type}`),
        stat: (name) => t(`statShort.${name}`),
        footer: window.location.host,
      })
    },
    `pokeinfo-${current.name}.png`,
    title.value,
  )
}

async function sendShareImage(): Promise<void> {
  const result = await shareImage.share()
  if (result === 'downloaded') notice.value = t('shareImage.downloaded')
  else if (result === 'failed') notice.value = t('common.shareFailed')
  else if (result === 'shared') shareImage.open.value = false
}
</script>

<template>
  <DetailLayout
    :title="title"
    :ready="status !== 'loading'"
    :title-hidden="heroNameVisible"
    @back="goBack"
  >
    <template #actions>
      <!-- Capturado, time e favorito ficam no hero; aqui, o que leva para fora da ficha. -->
      <v-menu v-if="detail" location="bottom end">
        <template #activator="{ props: menuProps }">
          <v-btn v-bind="menuProps" :icon="mdiDotsVertical" :aria-label="t('detail.moreActions')" />
        </template>
        <v-list density="compact">
          <v-list-item
            :prepend-icon="mdiLinkVariant"
            :title="t('detail.shareLink')"
            @click="share"
          />
          <v-list-item
            :prepend-icon="mdiImageOutline"
            :title="t('shareImage.button')"
            aria-haspopup="dialog"
            @click="openShareImage"
          />
          <v-list-item
            :prepend-icon="mdiCompareHorizontal"
            :title="t('compare.withThis')"
            :to="{
              name: 'compare',
              query: { ids: String(detail.id), ...gameContextQuery(context) },
            }"
          />
        </v-list>
      </v-menu>
    </template>

    <div ref="swipeArea">
      <PokemonDetailSkeleton v-if="status === 'loading'" />

      <EmptyState
        v-else-if="status === 'not-found'"
        :title="t('detail.notFoundTitle')"
        :message="t('detail.notFoundMessage')"
        :action-label="t('detail.backToDex')"
        @action="goBack"
      />

      <EmptyState
        v-else-if="status === 'error' || !detail"
        variant="error"
        :title="t('detail.errorTitle')"
        :message="errorMessage ?? undefined"
        :action-label="t('common.retry')"
        @action="retry"
      />

      <template v-else>
        <NeighborNav class="mb-3" :previous="previousLink" :next="nextLink" @select="goTo" />
        <SectionNav
          class="mb-3"
          :sections="sections"
          :active="activeSection"
          @select="goToSection"
        />

        <!--
          Celular: uma coluna, na ordem do que se consulta durante o jogo (o `order` de cada bloco;
          as colunas viram `display: contents`). Desktop: hero e formas à esquerda, fraquezas e
          stats à direita, e o resto em largura total.
        -->
        <div class="detail-grid">
          <div class="detail-grid__col">
            <div ref="hero" class="detail-block detail-block--hero">
              <PokemonHero
                :pokemon="detail"
                :name="displayName"
                :species="species"
                :regional="regional"
                :caught="caught"
                :in-team="context ? inTeam : undefined"
                :game-title="context?.game.title"
                :exclusive-to="exclusiveTo"
                :show-cry="cry.supported"
                :cry-playing="cry.playing.value"
                :shiny="shiny"
                :favorite="favorite"
                @toggle-favorite="favorites.toggle(detail.id)"
                @play-cry="cry.listen(detail.id, detail.cryUrl ?? undefined)"
                @toggle-caught="toggleCaught"
                @toggle-team="toggleTeam"
                @toggle-shiny="shiny = !shiny"
              />
            </div>
            <!-- As formas (regional, Gigantamax…) são navegação: ficam junto do hero. -->
            <VarietyChips
              v-if="showVarieties && species"
              class="detail-block detail-block--forms"
              :varieties="formVarieties"
              :species-name="species.name"
              :current-id="detail.id"
              @select="goTo"
            />
          </div>

          <div class="detail-grid__col">
            <TypeDefenses
              id="defenses"
              class="detail-section detail-block detail-block--defenses"
              :pokemon-id="detail.id"
              :types="detail.types"
              :abilities="detail.abilities"
              :generation="context?.game.generation"
              :game-title="context?.game.title"
            />
            <StatsList
              id="stats"
              class="detail-section detail-block detail-block--stats"
              :stats="detail.stats"
              :pokemon-id="detail.id"
            />
            <AbilityList
              class="detail-block detail-block--abilities"
              :abilities="detail.abilities"
              @open="ability.show"
            />
          </div>

          <div id="evolution" class="detail-section detail-block detail-block--evolution">
            <v-card v-if="chainStatus === 'loading'">
              <v-card-title tag="h2" class="text-title-medium">{{
                t('detail.evolution')
              }}</v-card-title>
              <v-skeleton-loader aria-hidden="true" type="list-item-avatar-two-line@2" />
            </v-card>
            <v-card v-else-if="chainStatus === 'error' || !chain">
              <v-card-title tag="h2" class="text-title-medium">{{
                t('detail.evolution')
              }}</v-card-title>
              <v-card-text class="d-flex flex-column align-start ga-2">
                <span>{{ t('detail.evolutionError') }}</span>
                <v-btn color="primary" variant="tonal" size="small" @click="retry">
                  {{ t('common.retry') }}
                </v-btn>
              </v-card-text>
            </v-card>
            <EvolutionChain
              v-else
              :chain="chain"
              :summaries="chainSummaries"
              :forms="chainForms"
              :current-species-id="detail.speciesId"
              @select="goTo"
            />
            <MegaEvolutionCard
              v-if="megaLine"
              class="mt-4"
              :line="megaLine"
              :summaries="megaSummaries"
              :current-id="detail.id"
              :species-id="detail.speciesId"
              @select="goTo"
            />
          </div>

          <div id="locations" class="detail-section detail-block detail-block--locations">
            <LocationList
              v-intersect="{ handler: onLocationsNear, options: { rootMargin: '400px 0px' } }"
              :encounters="encounters"
              :static-locations="staticLocations"
              :bulbapedia-url="bulbapediaUrl"
              :status="encountersStatus"
              :game="context?.game ?? null"
              @retry="retry"
            />
          </div>

          <!-- Caçada em andamento: à vista (sem caçada, o card fica em "Mais detalhes"). -->
          <ShinyHuntCard
            v-if="shinyContext && huntPinned"
            class="detail-block detail-block--hunt"
            :game-title="shinyContext.game.title"
            :generation="shinyContext.game.generation"
            :caught="shinyCaught.isCaught(shinyContext.game.slug, shinyContext.speciesId)"
            :hunt="hunt"
            @toggle-caught="shinyCaught.toggle(shinyContext.game.slug, shinyContext.speciesId)"
            @count="updateHunt({ count: (hunt?.count ?? 0) + $event })"
            @set-charm="updateHunt({ charm: $event })"
            @set-masuda="updateHunt({ masuda: $event })"
            @reset="resetHunt"
          />

          <div id="moves" class="detail-section detail-block detail-block--moves">
            <MovesCard
              :moves="detail.moves"
              :types="detail.types"
              :version-group="context?.game.slug ?? null"
            />
          </div>

          <section
            id="more"
            class="detail-section detail-block detail-block--more"
            aria-labelledby="detail-more-title"
          >
            <h2 id="detail-more-title" class="detail-more__heading">
              <button
                type="button"
                class="detail-more__toggle"
                :aria-expanded="moreOpen"
                aria-controls="detail-more-body"
                @click="moreOpen = !moreOpen"
              >
                <span class="d-flex flex-column align-start text-start">
                  <span class="text-title-medium">{{ t('detail.moreTitle') }}</span>
                  <span class="text-body-small opacity-70">{{ t('detail.moreSummary') }}</span>
                </span>
                <v-icon
                  :icon="mdiChevronDown"
                  class="detail-more__chevron"
                  :class="{ 'detail-more__chevron--open': moreOpen }"
                />
              </button>
            </h2>
            <!-- Recolhido não monta nada: sprites, itens e mudanças são chunks à parte. -->
            <v-row v-if="moreOpen" id="detail-more-body" class="mt-1">
              <v-col v-if="species || speciesStatus === 'loading'" cols="12" md="6">
                <v-card v-if="speciesStatus === 'loading'">
                  <v-skeleton-loader aria-hidden="true" type="paragraph" />
                </v-card>
                <PokedexCard
                  v-else-if="species"
                  class="fill-height"
                  :texts="species.pokedexTexts"
                  :game="context?.game ?? null"
                />
              </v-col>
              <v-col cols="12" md="6">
                <AboutGrid
                  id="about"
                  class="detail-section fill-height"
                  :pokemon="detail"
                  :species="species"
                />
              </v-col>
              <v-col id="training" class="detail-section" cols="12" md="6">
                <TrainingCard
                  :pokemon="detail"
                  :species="species"
                  :generation="context?.game.generation"
                  class="fill-height"
                  @open-capture="captureOpen = true"
                />
              </v-col>
              <v-col v-if="species" id="breeding" class="detail-section" cols="12" md="6">
                <BreedingCard
                  :species="species"
                  class="fill-height"
                  @open-compatible="egg.show(species)"
                />
              </v-col>
              <v-col v-if="detail.heldItems.length" cols="12" md="6">
                <HeldItemsCard
                  :items="detail.heldItems"
                  :game="context?.game ?? null"
                  class="fill-height"
                />
              </v-col>
              <v-col
                v-if="
                  detail.pastTypes.length || detail.pastAbilities.length || detail.pastStats.length
                "
                cols="12"
                md="6"
              >
                <GenerationChangesCard
                  :past-types="detail.pastTypes"
                  :past-abilities="detail.pastAbilities"
                  :past-stats="detail.pastStats"
                  :stats="detail.stats"
                  class="fill-height"
                />
              </v-col>
              <v-col v-if="shinyContext && !huntPinned" cols="12" md="6">
                <ShinyHuntCard
                  class="fill-height"
                  :game-title="shinyContext.game.title"
                  :generation="shinyContext.game.generation"
                  :caught="shinyCaught.isCaught(shinyContext.game.slug, shinyContext.speciesId)"
                  :hunt="hunt"
                  @toggle-caught="
                    shinyCaught.toggle(shinyContext.game.slug, shinyContext.speciesId)
                  "
                  @count="updateHunt({ count: (hunt?.count ?? 0) + $event })"
                  @set-charm="updateHunt({ charm: $event })"
                  @set-masuda="updateHunt({ masuda: $event })"
                  @reset="resetHunt"
                />
              </v-col>
              <v-col v-if="detail.sprites.length" cols="12">
                <SpritesCard
                  :key="detail.id"
                  :sprites="detail.sprites"
                  :game="context?.game ?? null"
                  :shiny="shiny"
                />
              </v-col>
            </v-row>
          </section>
        </div>

        <!-- A página é longa (golpes, locais): os vizinhos de novo no fim, para seguir sem voltar ao topo. -->
        <NeighborNav
          v-if="previousLink || nextLink"
          class="mt-4"
          :label="t('detail.neighborsLabelEnd')"
          :previous="previousLink"
          :next="nextLink"
          @select="goTo"
        />

        <AbilitySheet
          v-model="ability.open.value"
          :title="ability.title.value"
          :description="ability.description.value"
          :description-lang="ability.descriptionLang.value"
          :status="ability.status.value"
          :holders="ability.holders.value"
          @select="goTo"
          @retry="ability.retry"
        />
        <ShareImageDialog
          v-if="shareImageMounted"
          v-model="shareImage.open.value"
          :status="shareImage.status.value"
          :url="shareImage.url.value"
          :alt="t('shareImage.pokemonAlt', { name: displayName })"
          @share="sendShareImage"
        />
        <CaptureSheet
          v-if="captureMounted && species"
          v-model="captureOpen"
          :name="displayName"
          :capture-rate="species.captureRate"
          :types="detail.types"
          :generation="context?.game.generation ?? LATEST_GENERATION"
          :caught="caught ?? false"
        />
        <EggCompatSheet
          v-model="egg.open.value"
          :status="egg.status.value"
          :species="egg.species.value"
          :is-ditto="egg.isDitto.value"
          @select="goTo"
          @retry="egg.retry"
        />
      </template>
    </div>
    <BackToTop />
    <AppNotice :text="notice" :timeout="2500" @close="notice = null" />
    <AppNotice
      :text="undoHuntReset ? t('shiny.resetDone') : null"
      :action-label="t('common.undo')"
      @action="undoHuntReset?.()"
      @close="undoHuntReset = null"
    />
  </DetailLayout>
</template>

<style scoped>
/*
 * Celular: uma coluna; as duas colunas do desktop viram `display: contents`, e cada bloco vai para
 * o seu lugar pelo `order` (hero, formas, fraquezas, evolução, locais, stats, habilidades, caçada,
 * golpes, mais).
 */
.detail-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-grid__col {
  display: contents;
}

.detail-block--hero {
  order: 1;
}
.detail-block--forms {
  order: 2;
}
.detail-block--defenses {
  order: 3;
}
.detail-block--evolution {
  order: 4;
}
.detail-block--locations {
  order: 5;
}
.detail-block--stats {
  order: 6;
}
.detail-block--abilities {
  order: 7;
}
.detail-block--hunt {
  order: 8;
}
.detail-block--moves {
  order: 9;
}
.detail-block--more {
  order: 10;
}

/* Desktop: hero e formas à esquerda, fraquezas/stats/habilidades à direita; o resto embaixo. */
@media (min-width: 960px) {
  .detail-grid {
    display: grid;
    grid-template-columns: 5fr 7fr;
    align-items: start;
  }

  .detail-grid__col {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .detail-grid > .detail-block {
    grid-column: 1 / -1;
  }

  /* O hero acompanha a rolagem enquanto fraquezas, stats e habilidades descem ao lado. */
  .detail-grid__col:first-child {
    position: sticky;
    top: calc(var(--v-layout-top, 0px) + var(--safe-top) + 60px);
  }
}

.detail-more__heading {
  margin: 0;
  font: inherit;
}

/* Cabeçalho de "Mais detalhes": a linha inteira é o botão (alvo grande, com o resumo do conteúdo). */
.detail-more__toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 16px;
  border: 0;
  border-radius: 12px;
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
}

.detail-more__toggle:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.detail-more__chevron {
  flex: 0 0 auto;
  transition: rotate 0.2s ease;
}

.detail-more__chevron--open {
  rotate: 180deg;
}

@media (prefers-reduced-motion: reduce) {
  .detail-more__chevron {
    transition: none;
  }
}
</style>
