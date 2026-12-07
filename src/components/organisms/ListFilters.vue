<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Game } from '@/data/games'
import type { ExclusiveVersion } from '@/data/exclusives'
import type { PokemonType } from '@/types/pokemon'
import FilterChipRow from '@/components/molecules/FilterChipRow.vue'
import GameFilterChip from '@/components/molecules/GameFilterChip.vue'
import TypeFilterChip from '@/components/molecules/TypeFilterChip.vue'
import GenerationFilterChip from '@/components/molecules/GenerationFilterChip.vue'
import VersionFilterChip from '@/components/molecules/VersionFilterChip.vue'
import AdvancedFilterChip from '@/components/molecules/AdvancedFilterChip.vue'

/**
 * Linha de chips de filtro da listagem: tipo, geração, exclusivos de versão e "Filtros" (o resto).
 * O jogo fica na linha do título (GameSwitcher) e a Pokédex do jogo e o filtro de captura na
 * GameListBar, sempre à vista.
 */
defineProps<{
  game: Game | null
  types: readonly PokemonType[]
  generations: readonly number[]
  /** Versões do jogo com exclusivos; vazio esconde a chip de versão. */
  versions: readonly ExclusiveVersion[]
  /** Grupos marcados no filtro de versão ("both" e/ou slugs de versão); vazio = todos. */
  availability: readonly string[]
  /** Chip do jogo no começo da linha (telas sem o seletor de jogo na linha do título). */
  gamePicker?: boolean
  /** Quantos filtros do sheet "Filtros" estão ativos. */
  moreCount: number
}>()

const emit = defineEmits<{
  openGame: []
  openTypes: []
  openGenerations: []
  openVersions: []
  openAdvanced: []
}>()

const { t } = useI18n()
</script>

<template>
  <FilterChipRow :label="t('home.gameFilterLabel')">
    <GameFilterChip v-if="gamePicker" :label="game?.title ?? null" @click="emit('openGame')" />
    <TypeFilterChip :types="types" @click="emit('openTypes')" />
    <GenerationFilterChip :generations="generations" @click="emit('openGenerations')" />
    <VersionFilterChip
      v-if="game && versions.length"
      :versions="versions"
      :selected="availability"
      @click="emit('openVersions')"
    />
    <AdvancedFilterChip :count="moreCount" @click="emit('openAdvanced')" />
  </FilterChipRow>
</template>
