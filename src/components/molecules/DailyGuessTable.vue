<script setup lang="ts">
import {
  mdiArrowDownBold,
  mdiArrowUpBold,
  mdiCheckBold,
  mdiCloseThick,
  mdiSwapHorizontalBold,
} from '@mdi/js'
import { useI18n } from 'vue-i18n'
import type { DailyClues, DailyFacts, Direction, TypeClue } from '@/utils/daily'
import { formatPokemonName, TYPE_COLORS, TYPE_TEXT_COLORS } from '@/utils/pokemon'
import type { PokemonType } from '@/types/pokemon'
import PokemonAvatar from '@/components/atoms/PokemonAvatar.vue'

/**
 * Palpites do Pokémon do dia, um por linha (antes um card de ~370 px cada): seis células coloridas
 * como no resultado em emojis, para comparar os palpites sem rolar.
 */
defineProps<{
  rows: readonly { facts: DailyFacts; clues: DailyClues; name: string }[]
}>()

const { t, locale } = useI18n()

const DIRECTION_ICON: Record<Direction, string> = {
  equal: mdiCheckBold,
  higher: mdiArrowUpBold,
  lower: mdiArrowDownBold,
}
const TYPE_ICON: Record<TypeClue, string> = {
  correct: mdiCheckBold,
  swapped: mdiSwapHorizontalBold,
  wrong: mdiCloseThick,
}

function clueClass(clue: Direction | TypeClue): string {
  if (clue === 'equal' || clue === 'correct') return 'daily-cell--right'
  if (clue === 'swapped') return 'daily-cell--close'
  return 'daily-cell--off'
}

/** Números sem unidade (ela está no cabeçalho): altura com uma casa, peso com uma até 100 kg. */
function number(value: number, digits: number): string {
  return new Intl.NumberFormat(locale.value, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

const height = (dm: number) => number(dm / 10, 1)
const weight = (hg: number) => number(hg / 10, hg < 1000 ? 1 : 0)

/** Três letras do tipo na cor dele: o nome inteiro ("Electric") não cabe na célula. */
function short(type: string): string {
  return t(`type.${type}`).slice(0, 3)
}
</script>

<template>
  <table class="daily-table">
    <caption class="d-sr-only">
      {{
        t('daily.guesses')
      }}
    </caption>
    <thead>
      <tr class="text-label-small">
        <th scope="col"><span class="d-sr-only">Pokémon</span></th>
        <th scope="col">{{ t('daily.short.generation') }}</th>
        <th scope="col">{{ t('daily.clue.type1') }}</th>
        <th scope="col">{{ t('daily.clue.type2') }}</th>
        <th scope="col">{{ t('daily.short.height') }}</th>
        <th scope="col">{{ t('daily.short.weight') }}</th>
        <th scope="col">{{ t('daily.clue.total') }}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.facts.id">
        <th scope="row" :title="formatPokemonName(row.name)">
          <PokemonAvatar :id="row.facts.id" :name="row.name" :size="32" decorative />
          <span class="d-sr-only">{{ formatPokemonName(row.name) }}</span>
        </th>
        <td class="daily-cell" :class="clueClass(row.clues.generation)">
          {{ row.facts.generation }}
          <v-icon :icon="DIRECTION_ICON[row.clues.generation]" size="12" aria-hidden="true" />
          <span class="d-sr-only">{{ t(`daily.direction.${row.clues.generation}`) }}</span>
        </td>
        <td
          v-for="slot in [0, 1] as const"
          :key="slot"
          class="daily-cell"
          :class="clueClass(slot === 0 ? row.clues.type1 : row.clues.type2)"
        >
          <span
            v-if="row.facts.types[slot]"
            class="daily-cell__type"
            :style="{
              background: TYPE_COLORS[row.facts.types[slot] as PokemonType],
              color: TYPE_TEXT_COLORS[row.facts.types[slot] as PokemonType],
            }"
          >
            <span aria-hidden="true">{{ short(row.facts.types[slot]!) }}</span>
            <span class="d-sr-only">{{ t(`type.${row.facts.types[slot]}`) }}</span>
          </span>
          <template v-else>—</template>
          <v-icon
            :icon="TYPE_ICON[slot === 0 ? row.clues.type1 : row.clues.type2]"
            size="12"
            aria-hidden="true"
          />
          <span class="d-sr-only">{{
            t(`daily.type.${slot === 0 ? row.clues.type1 : row.clues.type2}`)
          }}</span>
        </td>
        <td class="daily-cell" :class="clueClass(row.clues.height)">
          {{ height(row.facts.height) }}
          <v-icon :icon="DIRECTION_ICON[row.clues.height]" size="12" aria-hidden="true" />
          <span class="d-sr-only">{{ t(`daily.direction.${row.clues.height}`) }}</span>
        </td>
        <td class="daily-cell" :class="clueClass(row.clues.weight)">
          {{ weight(row.facts.weight) }}
          <v-icon :icon="DIRECTION_ICON[row.clues.weight]" size="12" aria-hidden="true" />
          <span class="d-sr-only">{{ t(`daily.direction.${row.clues.weight}`) }}</span>
        </td>
        <td class="daily-cell" :class="clueClass(row.clues.total)">
          {{ row.facts.total }}
          <v-icon :icon="DIRECTION_ICON[row.clues.total]" size="12" aria-hidden="true" />
          <span class="d-sr-only">{{ t(`daily.direction.${row.clues.total}`) }}</span>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.daily-table {
  width: 100%;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 3px;
  margin-inline: -3px;
  width: calc(100% + 6px);
}

.daily-table thead th {
  padding: 0 2px 2px;
  font-weight: 500;
  text-align: center;
  line-height: 1.2;
  vertical-align: bottom;
}

.daily-table thead th:first-child,
.daily-table tbody th {
  width: 36px;
}

.daily-table tbody th {
  padding: 0;
  font-weight: inherit;
}

.daily-cell {
  height: 44px;
  padding: 2px;
  border: 1px solid transparent;
  border-radius: 8px;
  text-align: center;
  font-weight: 600;
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.daily-cell__type {
  display: inline-block;
  padding: 0 4px;
  border-radius: 4px;
  font-size: 0.6875rem;
  line-height: 18px;
}

.daily-cell--right {
  background: rgba(34, 197, 94, 0.18);
  border-color: rgba(34, 197, 94, 0.6);
}

.daily-cell--close {
  background: rgba(234, 179, 8, 0.18);
  border-color: rgba(234, 179, 8, 0.6);
}

.daily-cell--off {
  background: rgba(var(--v-theme-on-surface), 0.05);
  border-color: rgba(var(--v-border-color), var(--v-border-opacity));
}

@media (forced-colors: active) {
  .daily-cell--right {
    border-width: 2px;
  }
}
</style>
