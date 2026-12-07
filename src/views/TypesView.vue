<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { mdiBookOpenVariant, mdiLightningBolt, mdiShareVariant } from '@mdi/js'
import { announce } from '@/composables/useAnnouncer'
import { shareLink } from '@/composables/useShare'
import { useRoute, useRouter, type LocationQueryRaw } from 'vue-router'
import { useI18n } from 'vue-i18n'
import type { PokemonType } from '@/types/pokemon'
import { usePokedexStore } from '@/stores/pokedex'
import { pickerLabel } from '@/utils/search'
import { isPokemonType, TYPE_COLORS, TYPE_TEXT_COLORS } from '@/utils/pokemon'
import { attackMultiplier, battleTypes, LATEST_GENERATION } from '@/utils/typeChart'
import DetailLayout from '@/components/templates/DetailLayout.vue'
import TypeToggle from '@/components/atoms/TypeToggle.vue'
import PokemonAvatar from '@/components/atoms/PokemonAvatar.vue'
import MultiplierBadge from '@/components/atoms/MultiplierBadge.vue'
import MultiplierGroups from '@/components/molecules/MultiplierGroups.vue'
import AppNotice from '@/components/molecules/AppNotice.vue'

type Mode = 'defense' | 'attack' | 'chart'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()

/** As três tabelas que existiram: 1ª geração, 2ª a 5ª e 6ª em diante (usa a última de cada faixa). */
const GENERATION_OPTIONS = [
  { value: 1, key: 'types.gen1' },
  { value: 5, key: 'types.gen2to5' },
  { value: LATEST_GENERATION, key: 'types.gen6plus' },
] as const

// Estado na URL (`/types?mode=defense&types=fire,flying&gen=5`): dá para compartilhar o cálculo.
const mode = computed<Mode>(() =>
  route.query.mode === 'attack' || route.query.mode === 'chart' ? route.query.mode : 'defense',
)
/** A tabela tem item próprio no menu: o título acompanha o modo. */
const title = computed(() => t(mode.value === 'chart' ? 'types.chartTitle' : 'types.title'))
const generation = computed(() => {
  const gen = Number(route.query.gen)
  return GENERATION_OPTIONS.some((option) => option.value === gen) ? gen : LATEST_GENERATION
})
const available = computed(() => battleTypes(generation.value))
const selected = computed<PokemonType[]>(() => {
  const raw = typeof route.query.types === 'string' ? route.query.types.split(',') : []
  const valid = raw.filter(isPokemonType).filter((type) => available.value.includes(type))
  return [...new Set(valid)].slice(0, mode.value === 'attack' ? 1 : 2)
})

function update(change: { mode?: Mode; types?: PokemonType[]; gen?: number }): void {
  const next = {
    mode: change.mode ?? mode.value,
    types: change.types ?? selected.value,
    gen: change.gen ?? generation.value,
  }
  const query: LocationQueryRaw = {}
  if (next.mode !== 'defense') query.mode = next.mode
  if (next.types.length) query.types = next.types.join(',')
  if (next.gen !== LATEST_GENERATION) query.gen = String(next.gen)
  router.replace({ query })
}

function setMode(value: Mode): void {
  // Ataque usa um tipo só: fica com o primeiro escolhido.
  update({ mode: value, types: value === 'attack' ? selected.value.slice(0, 1) : selected.value })
}

function toggle(type: PokemonType): void {
  const current = selected.value
  if (current.includes(type)) update({ types: current.filter((item) => item !== type) })
  else if (mode.value === 'attack') update({ types: [type] })
  else update({ types: current.length < 2 ? [...current, type] : [current[0]!, type] })
}

// Defesa a partir de um Pokémon: preenche os tipos dele (os que existem na geração escolhida).
const pokedex = usePokedexStore()
const pokemonItems = computed(() =>
  pokedex.index.map((entry) => ({ value: entry.id, title: pickerLabel(entry.id, entry.name) })),
)
const fromPokemon = ref<number | null>(null)

function typesOfPokemon(id: number): PokemonType[] {
  return ((pokedex.typesOf(id) ?? []) as PokemonType[]).filter((type) =>
    available.value.includes(type),
  )
}

function pickPokemon(id: number | null): void {
  fromPokemon.value = id
  if (id) update({ types: typesOfPokemon(id) })
}

// Tipos mudados na mão (ou outra geração) deixam de ser "os do Pokémon": o campo limpa.
watch(selected, (types) => {
  const id = fromPokemon.value
  if (id && typesOfPokemon(id).join() !== types.join()) fromPokemon.value = null
})

const entries = computed(() => {
  if (!selected.value.length) return []
  return available.value.map((type) =>
    mode.value === 'attack'
      ? { type, multiplier: attackMultiplier(selected.value[0]!, [type], generation.value) }
      : { type, multiplier: attackMultiplier(type, selected.value, generation.value) },
  )
})

// Anuncia só um resumo a cada troca: com aria-live no card inteiro o leitor lia até 18 grupos.
watch(entries, (list) => {
  if (!list.length) return
  const count = (test: (m: number) => boolean) =>
    list.filter((entry) => test(entry.multiplier)).length
  announce(
    t(mode.value === 'attack' ? 'types.summaryAttack' : 'types.summaryDefense', {
      weak: count((m) => m > 1),
      resist: count((m) => m > 0 && m < 1),
      immune: count((m) => m === 0),
    }),
  )
})

function abbreviation(type: PokemonType): string {
  return t(`type.${type}`).slice(0, 3)
}

/** Os tipos escolhidos levam à Pokédex (defesa: Pokémon desses tipos) ou aos golpes (ataque). */
const pokemonLink = computed(() =>
  mode.value === 'defense' && selected.value.length
    ? { name: 'home', query: { type: selected.value.join(',') } }
    : null,
)
const movesLink = computed(() =>
  mode.value === 'attack' && selected.value[0]
    ? { name: 'moves', query: { type: selected.value[0] } }
    : null,
)

const notice = ref<string | null>(null)

function share(): void {
  shareLink(title.value, window.location.href).then((result) => {
    if (result === 'copied') notice.value = t('common.linkCopied')
    else if (result === 'failed') notice.value = t('common.shareFailed')
  })
}

function goBack(): void {
  if (window.history.state?.back) router.back()
  else router.push({ name: 'home' })
}
</script>

<template>
  <DetailLayout :title="title" @back="goBack">
    <template #actions>
      <v-btn :icon="mdiShareVariant" :aria-label="t('common.share')" @click="share" />
    </template>
    <div class="d-flex flex-column ga-4">
      <v-btn-toggle
        :model-value="mode"
        mandatory
        divided
        variant="outlined"
        density="comfortable"
        class="align-self-start"
        :aria-label="t('types.title')"
        @update:model-value="setMode"
      >
        <v-btn value="defense" :aria-pressed="mode === 'defense'">{{ t('types.defense') }}</v-btn>
        <v-btn value="attack" :aria-pressed="mode === 'attack'">{{ t('types.attack') }}</v-btn>
        <v-btn value="chart" :aria-pressed="mode === 'chart'">{{ t('types.chart') }}</v-btn>
      </v-btn-toggle>

      <div>
        <div id="types-generation" class="text-label-large mb-1">{{ t('types.generation') }}</div>
        <v-btn-toggle
          :model-value="generation"
          mandatory
          divided
          variant="outlined"
          density="compact"
          aria-labelledby="types-generation"
          @update:model-value="update({ gen: $event })"
        >
          <v-btn
            v-for="option in GENERATION_OPTIONS"
            :key="option.value"
            :value="option.value"
            size="small"
            :aria-pressed="generation === option.value"
          >
            {{ t(option.key) }}
          </v-btn>
        </v-btn-toggle>
      </div>

      <template v-if="mode !== 'chart'">
        <v-card>
          <v-card-text>
            <v-autocomplete
              v-if="mode === 'defense'"
              :model-value="fromPokemon"
              :items="pokemonItems"
              :label="t('types.fromPokemon')"
              autocorrect="off"
              autocapitalize="off"
              spellcheck="false"
              density="compact"
              variant="outlined"
              hide-details
              clearable
              auto-select-first
              class="mb-4"
              @update:model-value="pickPokemon"
            >
              <template #prepend-inner>
                <PokemonAvatar v-if="fromPokemon" :id="fromPokemon" name="" :size="28" decorative />
              </template>
            </v-autocomplete>
            <p class="text-body-medium mb-3">
              {{ mode === 'attack' ? t('types.pickAttack') : t('types.pickDefense') }}
            </p>
            <div class="d-flex flex-wrap ga-2">
              <TypeToggle
                v-for="type in available"
                :key="type"
                :type="type"
                :selected="selected.includes(type)"
                @toggle="toggle"
              />
            </div>
          </v-card-text>
        </v-card>

        <v-card>
          <v-card-text>
            <p v-if="!entries.length" class="mb-0 opacity-70">{{ t('types.empty') }}</p>
            <MultiplierGroups
              v-else
              :entries="entries"
              :mode="mode"
              :heading-level="2"
              show-neutral
            />
            <v-btn
              v-if="pokemonLink"
              :to="pokemonLink"
              variant="tonal"
              size="small"
              class="mt-4"
              :prepend-icon="mdiBookOpenVariant"
            >
              {{ t('types.viewPokemon', selected.length) }}
            </v-btn>
            <v-btn
              v-else-if="movesLink"
              :to="movesLink"
              variant="tonal"
              size="small"
              class="mt-4"
              :prepend-icon="mdiLightningBolt"
            >
              {{ t('types.viewMoves', { type: t(`type.${selected[0]}`) }) }}
            </v-btn>
          </v-card-text>
        </v-card>
      </template>

      <v-card v-else>
        <v-card-text>
          <p class="text-body-small opacity-70">{{ t('types.chartCaption') }}</p>
          <div class="types-chart" tabindex="0" role="region" :aria-label="t('types.chartScroll')">
            <table class="types-chart__table">
              <thead>
                <tr>
                  <td />
                  <th v-for="defender in available" :key="defender" scope="col">
                    <span class="d-sr-only">{{ t(`type.${defender}`) }}</span>
                    <abbr
                      class="types-chart__type"
                      aria-hidden="true"
                      :title="t(`type.${defender}`)"
                      :style="{
                        background: TYPE_COLORS[defender],
                        color: TYPE_TEXT_COLORS[defender],
                      }"
                      >{{ abbreviation(defender) }}</abbr
                    >
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="attacker in available" :key="attacker">
                  <th scope="row">
                    <span class="d-sr-only">{{ t(`type.${attacker}`) }}</span>
                    <abbr
                      class="types-chart__type"
                      aria-hidden="true"
                      :title="t(`type.${attacker}`)"
                      :style="{
                        background: TYPE_COLORS[attacker],
                        color: TYPE_TEXT_COLORS[attacker],
                      }"
                      >{{ abbreviation(attacker) }}</abbr
                    >
                  </th>
                  <td v-for="defender in available" :key="defender">
                    <MultiplierBadge
                      :multiplier="attackMultiplier(attacker, [defender], generation)"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </v-card-text>
      </v-card>
    </div>
    <AppNotice :text="notice" :timeout="2500" @close="notice = null" />
  </DetailLayout>
</template>

<style scoped>
.types-chart {
  overflow-x: auto;
  /* A tabela rola por dentro: o cabeçalho e a 1ª coluna grudam dentro desta área. */
  max-height: 80dvh;
}

/* Rolando para o lado ou para baixo, o tipo do golpe (linha) e o de quem recebe (coluna) ficam à vista. */
.types-chart__table thead th,
.types-chart__table thead td {
  position: sticky;
  top: 0;
  z-index: 2;
  background: rgb(var(--v-theme-surface));
}

.types-chart__table tbody th {
  position: sticky;
  left: 0;
  z-index: 1;
  background: rgb(var(--v-theme-surface));
}

.types-chart__table thead td {
  left: 0;
  z-index: 3;
}

.types-chart:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
}

.types-chart__table {
  border-collapse: collapse;
}

.types-chart__table th,
.types-chart__table td {
  padding: 2px;
  text-align: center;
}

.types-chart__type {
  display: inline-block;
  min-width: 34px;
  padding: 2px 4px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  text-decoration: none;
}
</style>
