<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { mdiOpenInNew } from '@mdi/js'
import type { Game } from '@/data/games'
import type { PokemonEncounters, StaticLocations } from '@/types/pokemon'
import type { SectionStatus } from '@/composables/usePokemonDetail'
import { gamesWithoutEncounterData, groupLocationsByGame, visibleEntries } from '@/utils/encounters'
import LocationRow from '@/components/molecules/LocationRow.vue'
import StaticLocationRow from '@/components/molecules/StaticLocationRow.vue'

const props = defineProps<{
  encounters: PokemonEncounters | null
  /**
   * Locais da Bulbapedia para os jogos que a PokéAPI não cobre (BDSP, Legends: Arceus, SV, Z-A);
   * null se o arquivo não carregou.
   */
  staticLocations: StaticLocations | null
  /** Página da espécie na Bulbapedia (fonte desses locais); null enquanto a espécie carrega. */
  bulbapediaUrl: string | null
  status: SectionStatus
  /** Jogo selecionado na Home (via URL); null mostra todos os jogos. */
  game: Game | null
}>()

const emit = defineEmits<{ retry: [] }>()

const { t } = useI18n()

/** Com um jogo na URL, o usuário pode alternar para a visão de todos os jogos. */
const showAll = ref(false)
watch(
  () => props.game?.slug,
  () => (showAll.value = false),
)

/**
 * No jogo da URL, os primeiros locais e um botão para o resto: a lista chega a 15+ linhas (raides,
 * Wild Area) e, logo depois da evolução, empurrava stats e golpes para longe.
 */
const PREVIEW = 5
const expanded = ref(false)
watch(
  () => [props.game?.slug, props.encounters] as const,
  () => (expanded.value = false),
)

const groups = computed(() =>
  props.encounters ? groupLocationsByGame(props.encounters, props.staticLocations) : [],
)
const filtering = computed(() => props.game !== null && !showAll.value)
const gameLocations = computed(() =>
  props.game ? (props.encounters?.[props.game.slug] ?? []) : [],
)
const visibleLocations = computed(() =>
  expanded.value ? gameLocations.value : gameLocations.value.slice(0, PREVIEW),
)
/** Entradas da Bulbapedia do jogo da URL (só para os jogos sem dados da PokéAPI). */
const gameEntries = computed(() =>
  props.game ? visibleEntries(props.staticLocations?.[props.game.slug]) : [],
)

/** Painel aberto na visão geral: o jogo da URL, se ele tiver locais. */
const openPanel = ref<string | undefined>(undefined)
watch(
  [groups, () => props.game?.slug],
  ([list, slug]) => {
    openPanel.value = list.some((group) => group.game.slug === slug) ? slug : undefined
  },
  { immediate: true },
)

const bulbapediaGames = computed(() =>
  gamesWithoutEncounterData()
    .map((game) => game.title)
    .join(', '),
)
</script>

<template>
  <v-card>
    <v-card-title class="d-flex align-center justify-space-between flex-wrap ga-2">
      <h2 class="text-title-medium">{{ t('detail.locations') }}</h2>
      <v-btn
        v-if="game && status === 'ready'"
        size="small"
        variant="text"
        color="primary"
        class="text-none"
        @click="showAll = !showAll"
      >
        {{
          showAll
            ? t('detail.locationsShowGame', { game: game.title })
            : t('detail.locationsShowAll')
        }}
      </v-btn>
    </v-card-title>

    <v-card-text>
      <v-skeleton-loader
        aria-hidden="true"
        v-if="status === 'loading'"
        type="list-item-two-line@3"
      />

      <div
        v-else-if="status === 'error' || !encounters"
        class="d-flex flex-column align-start ga-2"
      >
        <span>{{ t('detail.locationsError') }}</span>
        <v-btn color="primary" variant="tonal" size="small" @click="emit('retry')">
          {{ t('common.retry') }}
        </v-btn>
      </div>

      <!-- Só o jogo da URL, sem dados da PokéAPI: locais da Bulbapedia -->
      <template v-else-if="filtering && game && !game.hasEncounterData">
        <p class="text-label-medium opacity-70 mb-2">
          {{ t('detail.locationsIn', { game: game.title }) }}
        </p>
        <p v-if="!staticLocations" class="text-body-medium opacity-70 mb-0">
          {{ t('detail.locationsNoData', { game: game.title }) }}
        </p>
        <p v-else-if="!gameEntries.length" class="text-body-medium opacity-70 mb-0">
          {{ t('detail.locationsUnavailable', { game: game.title }) }}
        </p>
        <ul v-else class="location-list">
          <StaticLocationRow
            v-for="(entry, index) in gameEntries"
            :key="index"
            :entry="entry"
            :game="game"
          />
        </ul>
        <p v-if="staticLocations" class="text-body-small opacity-70 mt-3 mb-0">
          {{ t('detail.locationsFromBulbapedia', { games: game.title }) }}
        </p>
      </template>

      <!-- Só o jogo da URL -->
      <template v-else-if="filtering && game">
        <p class="text-label-medium opacity-70 mb-2">
          {{ t('detail.locationsIn', { game: game.title }) }}
        </p>
        <p v-if="!gameLocations.length" class="text-body-medium opacity-70 mb-0">
          {{ t('detail.locationsNoneInGame', { game: game.title }) }}
        </p>
        <template v-else>
          <ul class="location-list">
            <LocationRow
              v-for="location in visibleLocations"
              :key="location.area"
              :location="location"
              :game="game"
            />
          </ul>
          <v-btn
            v-if="gameLocations.length > PREVIEW"
            variant="text"
            color="primary"
            class="text-none mt-1 px-2"
            :aria-expanded="expanded"
            @click="expanded = !expanded"
          >
            {{
              expanded
                ? t('common.less')
                : t('detail.locationsShowMore', { n: gameLocations.length })
            }}
          </v-btn>
        </template>
        <p class="text-body-small opacity-70 mt-2 mb-0">
          {{ t('detail.locationsHint') }}
        </p>
      </template>

      <!-- Todos os jogos, um painel por jogo -->
      <template v-else>
        <p v-if="!groups.length" class="text-body-medium opacity-70 mb-0">
          {{ t('detail.locationsNone') }}
        </p>
        <v-expansion-panels v-else v-model="openPanel" variant="accordion">
          <v-expansion-panel
            v-for="group in groups"
            :key="group.game.slug"
            :value="group.game.slug"
          >
            <v-expansion-panel-title>
              <span class="text-body-medium font-weight-medium">{{ group.game.title }}</span>
              <span v-if="group.locations" class="text-label-small opacity-70 ms-2">
                {{ t('detail.locationsCount', group.locations.length) }}
              </span>
            </v-expansion-panel-title>
            <v-expansion-panel-text>
              <ul class="location-list">
                <template v-if="group.locations">
                  <LocationRow
                    v-for="location in group.locations"
                    :key="location.area"
                    :location="location"
                    :game="group.game"
                  />
                </template>
                <template v-else>
                  <StaticLocationRow
                    v-for="(entry, index) in group.entries"
                    :key="index"
                    :entry="entry"
                    :game="group.game"
                  />
                </template>
              </ul>
            </v-expansion-panel-text>
          </v-expansion-panel>
        </v-expansion-panels>
        <p class="text-body-small opacity-70 mt-3 mb-0">
          {{ t('detail.locationsHint') }}
          {{
            staticLocations
              ? t('detail.locationsFromBulbapedia', { games: bulbapediaGames })
              : t('detail.locationsMissingGames', { games: bulbapediaGames })
          }}
        </p>
      </template>

      <v-btn
        v-if="
          status === 'ready' &&
          encounters &&
          bulbapediaUrl &&
          (!filtering || !game?.hasEncounterData)
        "
        :href="bulbapediaUrl"
        target="_blank"
        rel="noopener"
        variant="text"
        size="small"
        color="primary"
        :append-icon="mdiOpenInNew"
        class="text-none mt-1 px-1"
      >
        {{ t('detail.locationsBulbapedia') }}
        <span class="d-sr-only">{{ t('league.opensNewTab') }}</span>
      </v-btn>
    </v-card-text>
  </v-card>
</template>

<style scoped>
.location-list {
  padding: 0;
  margin: 0;
}
</style>
