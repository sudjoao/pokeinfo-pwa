<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  ref,
  useTemplateRef,
  type ComponentPublicInstance,
} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { gameContextFromQuery, gameContextQuery } from '@/utils/games'
import { useI18n } from 'vue-i18n'
import { mdiArrowLeft, mdiArrowRight, mdiClose, mdiDotsVertical, mdiShareVariant } from '@mdi/js'
import { shareLink } from '@/composables/useShare'
import { usePokedexStore } from '@/stores/pokedex'
import { useTeamsStore } from '@/stores/teams'
import { useRecentStore } from '@/stores/recent'
import { savedGame } from '@/utils/lastGame'
import { usePokemonData } from '@/composables/usePokemonData'
import { focusPageTitle } from '@/composables/usePageFocus'
import { STAT_NAMES, type PokemonType } from '@/types/pokemon'
import { formatHeight, formatPokemonName, formatWeight } from '@/utils/pokemon'
import { rowTotal } from '@/utils/advancedFilters'
import { pickerLabel } from '@/utils/search'
import { attackMultiplier, battleTypes } from '@/utils/typeChart'
import DetailLayout from '@/components/templates/DetailLayout.vue'
import PokemonArtwork from '@/components/atoms/PokemonArtwork.vue'
import TypeChip from '@/components/atoms/TypeChip.vue'
import EmptyState from '@/components/molecules/EmptyState.vue'
import AppNotice from '@/components/molecules/AppNotice.vue'
import RecentStrip from '@/components/molecules/RecentStrip.vue'

const MAX_COMPARE = 3

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const store = usePokedexStore()
const pokemonData = usePokemonData()

onMounted(() => {
  pokemonData.load().catch(() => {})
})

/** `?ids=6,9,3` -> até 3 ids existentes. */
const ids = computed(() => {
  const raw = typeof route.query.ids === 'string' ? route.query.ids.split(',') : []
  const valid = raw.map(Number).filter((id) => Number.isInteger(id) && id > 0)
  return [...new Set(valid)].slice(0, MAX_COMPARE)
})

/** Jogo vindo da ficha (`?game=`): volta com ele para as fichas e para a lista. */
const contextQuery = computed(() => gameContextQuery(gameContextFromQuery(route.query)))

function setIds(next: number[]): void {
  router.replace({
    query: { ...contextQuery.value, ...(next.length ? { ids: next.join(',') } : {}) },
  })
}

const columns = computed(() =>
  ids.value.map((id) => {
    const row = pokemonData.table.value?.rows[id]
    return {
      id,
      name: formatPokemonName(store.entryOf(id)?.name ?? String(id)),
      types: (store.typesOf(id) ?? []) as PokemonType[],
      row,
    }
  }),
)

/** Maior valor de cada linha, para destacar quem vence (pode haver empate). */
function best(values: (number | undefined)[]): number {
  return Math.max(...values.map((value) => value ?? -1))
}

function isBest(value: number | undefined, values: (number | undefined)[]): boolean {
  return value !== undefined && value === best(values) && columns.value.length > 1
}

const statRows = computed(() => [
  ...STAT_NAMES.map((name, index) => ({
    key: name,
    label: t(`stat.${name}`),
    values: columns.value.map((column) => column.row?.[index] as number | undefined),
  })),
  {
    key: 'total',
    label: t('filters.sort.total'),
    values: columns.value.map((column) => (column.row ? rowTotal(column.row) : undefined)),
  },
])

function abilityNames(column: (typeof columns.value)[number]): string[] {
  const table = pokemonData.table.value
  if (!table || !column.row) return ['—']
  const name = (index: number) => {
    const [slug, es] = table.abilities[index] ?? ['', '']
    return (locale.value === 'es' && es) || formatPokemonName(slug)
  }
  const list = column.row[10].map(name)
  if (column.row[11] >= 0) list.push(`${name(column.row[11])} (${t('ability.hidden')})`)
  return list
}

function multipliers(types: readonly PokemonType[]) {
  return battleTypes().map((type) => ({ type, multiplier: attackMultiplier(type, types) }))
}

function weaknesses(types: readonly PokemonType[]) {
  return multipliers(types)
    .filter((entry) => entry.multiplier > 1)
    .sort((a, b) => b.multiplier - a.multiplier)
}

function resistances(types: readonly PokemonType[]) {
  return multipliers(types)
    .filter((entry) => entry.multiplier > 0 && entry.multiplier < 1)
    .sort((a, b) => a.multiplier - b.multiplier)
}

function immunities(types: readonly PokemonType[]) {
  return multipliers(types).filter((entry) => entry.multiplier === 0)
}

/** Tabela de stats ainda não chegou (e não falhou): esqueleto no lugar dos valores. */
const tableLoading = computed(
  () => ids.value.length > 0 && !pokemonData.table.value && !pokemonData.error.value,
)
const tableError = computed(() => !pokemonData.table.value && !!pokemonData.error.value)

/** Troca a coluna com a vizinha (a ordem é a da URL, então o link compartilhado segue igual). */
function move(index: number, step: -1 | 1): void {
  const other = index + step
  if (other < 0 || other >= ids.value.length) return
  const next = [...ids.value]
  ;[next[other], next[index]] = [next[index]!, next[other]!]
  setIds(next)
}

const teams = useTeamsStore()
const recent = useRecentStore()

function pickItems(list: readonly number[]): { id: number; name: string }[] {
  return list.flatMap((id) => {
    const entry = store.entryOf(id)
    return entry && !ids.value.includes(id) ? [{ id, name: entry.name }] : []
  })
}

/**
 * Atalhos para adicionar sem digitar: o time do jogo (o da ficha que abriu o Comparar ou o salvo na
 * lista) e os vistos recentemente que não estão no time.
 */
const teamPicks = computed(() =>
  pickItems(teams.teamOf(gameContextFromQuery(route.query)?.game.slug ?? savedGame()?.game)),
)
const recentPicks = computed(() => {
  const inTeam = new Set(teamPicks.value.map((item) => item.id))
  return pickItems(recent.pokemon.filter((id) => !inTeam.has(id))).slice(0, 12)
})

const notice = ref<string | null>(null)

function share(): void {
  shareLink(t('compare.title'), window.location.href).then((result) => {
    if (result === 'copied') notice.value = t('common.linkCopied')
    else if (result === 'failed') notice.value = t('common.shareFailed')
  })
}

// Seletor: busca no índice já em memória (nome ou número).
const search = ref<number | null>(null)
const options = computed(() =>
  store.index
    .filter((entry) => !ids.value.includes(entry.id))
    .map((entry) => ({
      value: entry.id,
      title: pickerLabel(entry.id, entry.name),
    })),
)

const autocomplete = useTemplateRef<ComponentPublicInstance>('autocomplete')

function add(id: number | null): void {
  if (!id || ids.value.length >= MAX_COMPARE) return
  setIds([...ids.value, id])
  // No terceiro o campo some; o foco iria para o body.
  if (ids.value.length + 1 >= MAX_COMPARE) nextTick(focusPageTitle)
  search.value = null
}

/** Pelo atalho o botão tocado some da faixa: o foco vai para o título, e não para o body. */
function addPick(id: number): void {
  add(id)
  nextTick(focusPageTitle)
}

function remove(id: number): void {
  setIds(ids.value.filter((item) => item !== id))
  // O botão de remover sai junto com a coluna: o foco volta para o campo de adicionar.
  nextTick(() =>
    (autocomplete.value?.$el as HTMLElement | undefined)?.querySelector('input')?.focus(),
  )
}

function goBack(): void {
  if (window.history.state?.back) router.back()
  else router.push({ name: 'home', query: contextQuery.value })
}
</script>

<template>
  <DetailLayout :title="t('compare.title')" @back="goBack">
    <template #actions>
      <v-btn
        v-if="ids.length"
        :icon="mdiShareVariant"
        :aria-label="t('common.share')"
        @click="share"
      />
    </template>
    <div class="d-flex flex-column ga-4">
      <v-autocomplete
        autocorrect="off"
        autocapitalize="off"
        spellcheck="false"
        v-if="ids.length < MAX_COMPARE"
        ref="autocomplete"
        v-model="search"
        :items="options"
        :label="t('compare.add')"
        :hint="t('compare.hint', { n: MAX_COMPARE })"
        persistent-hint
        variant="outlined"
        density="comfortable"
        clearable
        @update:model-value="add"
      />

      <!-- Atalhos: no topo enquanto não há ninguém; depois descem para baixo da tabela. -->
      <template v-if="!ids.length">
        <RecentStrip
          v-if="teamPicks.length"
          :items="teamPicks"
          :title="t('compare.fromTeam')"
          :clearable="false"
          @select="addPick"
        />
        <RecentStrip
          v-if="recentPicks.length"
          :items="recentPicks"
          @select="addPick"
          @clear="recent.clearPokemon"
        />
      </template>

      <p v-if="!ids.length" class="opacity-70">{{ t('compare.empty') }}</p>

      <EmptyState
        v-else-if="tableError"
        variant="error"
        :title="t('error.loadTable')"
        :action-label="t('common.retry')"
        @action="pokemonData.load().catch(() => {})"
      />

      <v-card v-else-if="tableLoading">
        <v-skeleton-loader aria-hidden="true" type="table-tbody" />
      </v-card>

      <v-card v-else class="compare-card">
        <v-card-text>
          <!-- Tabela de verdade: o leitor de tela anuncia "Ataque, Charizard: 84" ao navegar. -->
          <table class="compare">
            <caption class="d-sr-only">
              {{
                t('compare.title')
              }}
            </caption>
            <colgroup>
              <col class="compare__label-col" />
              <col v-for="column in columns" :key="column.id" />
            </colgroup>
            <thead>
              <tr>
                <td />
                <td v-for="(column, index) in columns" :key="column.id" class="compare__art">
                  <v-btn
                    icon
                    size="small"
                    variant="text"
                    class="compare__menu"
                    :aria-label="t('compare.columnActions', { name: column.name })"
                  >
                    <v-icon :icon="mdiDotsVertical" />
                    <v-menu activator="parent" location="bottom end">
                      <v-list density="compact" role="menu" :aria-label="column.name">
                        <v-list-item
                          v-if="index > 0"
                          :prepend-icon="mdiArrowLeft"
                          role="menuitem"
                          :title="t('compare.moveLeftShort')"
                          @click="move(index, -1)"
                        />
                        <v-list-item
                          v-if="index < columns.length - 1"
                          :prepend-icon="mdiArrowRight"
                          role="menuitem"
                          :title="t('compare.moveRight')"
                          @click="move(index, 1)"
                        />
                        <v-list-item
                          :prepend-icon="mdiClose"
                          role="menuitem"
                          :title="t('compare.removeShort')"
                          @click="remove(column.id)"
                        />
                      </v-list>
                    </v-menu>
                  </v-btn>
                  <PokemonArtwork :id="column.id" alt="" :size="80" />
                </td>
              </tr>
              <!-- O nome fica preso sob a barra ao rolar: dá para saber de quem é cada coluna. -->
              <tr class="compare__sticky">
                <td />
                <th v-for="column in columns" :key="column.id" scope="col" class="compare__pokemon">
                  <RouterLink
                    :to="{ name: 'pokemon', params: { id: column.id }, query: contextQuery }"
                    class="compare__name"
                  >
                    {{ column.name }}
                  </RouterLink>
                </th>
              </tr>
              <tr>
                <td />
                <td v-for="column in columns" :key="column.id" class="compare__types">
                  <TypeChip v-for="type in column.types" :key="type" :type="type" size="x-small" />
                </td>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in statRows" :key="row.key">
                <th
                  scope="row"
                  class="compare__label"
                  :class="{ 'font-weight-bold': row.key === 'total' }"
                >
                  {{ row.label }}
                </th>
                <td
                  v-for="(value, index) in row.values"
                  :key="index"
                  class="compare__value"
                  :class="{ 'compare__value--best': isBest(value, row.values) }"
                >
                  {{ value ?? '—' }}
                  <span v-if="isBest(value, row.values)" class="d-sr-only">
                    ({{ t('compare.best') }})
                  </span>
                </td>
              </tr>
              <tr>
                <th scope="row" class="compare__label">{{ t('detail.height') }}</th>
                <td v-for="column in columns" :key="column.id" class="compare__value">
                  {{ column.row ? formatHeight(column.row[6] / 10, locale) : '—' }}
                </td>
              </tr>
              <tr>
                <th scope="row" class="compare__label">{{ t('detail.weight') }}</th>
                <td v-for="column in columns" :key="column.id" class="compare__value">
                  {{ column.row ? formatWeight(column.row[7] / 10, locale) : '—' }}
                </td>
              </tr>
              <tr>
                <th scope="row" class="compare__label">{{ t('detail.abilities') }}</th>
                <td
                  v-for="column in columns"
                  :key="column.id"
                  class="compare__value text-body-small"
                >
                  <span v-for="name in abilityNames(column)" :key="name" class="d-block">{{
                    name
                  }}</span>
                </td>
              </tr>
              <tr>
                <th scope="row" class="compare__label">{{ t('detail.weakTo') }}</th>
                <td v-for="column in columns" :key="column.id" class="compare__value">
                  <ul class="compare__weak">
                    <li v-for="entry in weaknesses(column.types)" :key="entry.type">
                      <TypeChip :type="entry.type" size="x-small" :multiplier="entry.multiplier" />
                    </li>
                    <li v-if="!weaknesses(column.types).length" class="opacity-70">—</li>
                  </ul>
                </td>
              </tr>
              <tr>
                <th scope="row" class="compare__label">{{ t('detail.resists') }}</th>
                <td v-for="column in columns" :key="column.id" class="compare__value">
                  <ul class="compare__weak">
                    <li v-for="entry in resistances(column.types)" :key="entry.type">
                      <TypeChip :type="entry.type" size="x-small" :multiplier="entry.multiplier" />
                    </li>
                    <li v-if="!resistances(column.types).length" class="opacity-70">—</li>
                  </ul>
                </td>
              </tr>
              <tr>
                <th scope="row" class="compare__label">{{ t('detail.immuneTo') }}</th>
                <td v-for="column in columns" :key="column.id" class="compare__value">
                  <ul class="compare__weak">
                    <li v-for="entry in immunities(column.types)" :key="entry.type">
                      <TypeChip :type="entry.type" size="x-small" />
                    </li>
                    <li v-if="!immunities(column.types).length" class="opacity-70">—</li>
                  </ul>
                </td>
              </tr>
            </tbody>
          </table>
          <p class="text-body-small opacity-70 mt-3 mb-0">{{ t('compare.bestHint') }}</p>
        </v-card-text>
      </v-card>

      <template v-if="ids.length && ids.length < MAX_COMPARE">
        <RecentStrip
          v-if="teamPicks.length"
          :items="teamPicks"
          :title="t('compare.fromTeam')"
          :clearable="false"
          @select="addPick"
        />
        <RecentStrip
          v-if="recentPicks.length"
          :items="recentPicks"
          @select="addPick"
          @clear="recent.clearPokemon"
        />
      </template>
    </div>
    <AppNotice :text="notice" :timeout="2500" @close="notice = null" />
  </DetailLayout>
</template>

<style scoped>
.compare {
  width: 100%;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 4px 8px;
}

.compare th,
.compare td {
  vertical-align: middle;
}

.compare__label-col {
  width: 24%;
}

/* `clip` em vez do `hidden` do v-card: não vira contêiner de rolagem, e o sticky segue a página. */
.compare-card {
  overflow: clip;
}

.compare__art {
  position: relative;
  text-align: center;
}

.compare__menu {
  position: absolute;
  top: -4px;
  right: -4px;
  z-index: 1;
}

.compare__pokemon {
  text-align: center;
  font-weight: inherit;
}

.compare__types {
  text-align: center;
  line-height: 1;
}

.compare__types > * {
  margin: 2px;
}

/*
 * A sombra sólida cobre os vãos do border-spacing (4 px nos lados, 8 px em cima e embaixo), senão
 * as linhas que rolam por baixo aparecem entre as células presas.
 */
.compare__sticky > * {
  position: sticky;
  top: var(--v-layout-top, 0px);
  z-index: 2;
  background: rgb(var(--v-theme-surface));
  box-shadow:
    0 0 0 4px rgb(var(--v-theme-surface)),
    0 -8px 0 rgb(var(--v-theme-surface)),
    0 8px 0 rgb(var(--v-theme-surface));
}

.compare__name {
  display: block;
  color: inherit;
  font-weight: 600;
  font-size: 0.875rem;
  overflow-wrap: anywhere;
}

.compare__label {
  text-align: start;
  font-weight: inherit;
  font-size: 0.8125rem;
  hyphens: auto;
  overflow-wrap: break-word;
}

.compare__value {
  text-align: center;
  font-variant-numeric: tabular-nums;
  border-radius: 8px;
  padding: 2px 4px;
}

.compare__value--best {
  background: color-mix(in srgb, rgb(var(--v-theme-secondary)) 18%, transparent);
  font-weight: 700;
}

.compare__weak {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.compare__weak li {
  display: inline-flex;
  max-width: 100%;
}
</style>
