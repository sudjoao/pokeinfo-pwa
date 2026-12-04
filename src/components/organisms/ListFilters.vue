<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Game } from '@/data/games'
import type { ExclusiveVersion } from '@/data/exclusives'
import type { PokemonType } from '@/types/pokemon'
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
const props = defineProps<{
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

/** Há chip escondida à direita: a borda esmaece para avisar que a linha rola. */
const row = useTemplateRef<HTMLElement>('row')
const moreRight = ref(false)
function measure(): void {
  const el = row.value
  if (el) moreRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
}
let observer: ResizeObserver | null = null
onMounted(() => {
  measure()
  observer = new ResizeObserver(measure)
  if (row.value) {
    observer.observe(row.value)
    for (const child of row.value.children) observer.observe(child)
  }
})
onBeforeUnmount(() => observer?.disconnect())
// Chips mudam de largura (rótulo do jogo, tipos escolhidos) ou aparecem (versão).
watch(
  () => [props.game, props.types, props.generations, props.versions, props.gamePicker],
  () => nextTick(measure),
)
</script>

<template>
  <div
    ref="row"
    class="list-filters d-flex align-center ga-2"
    :class="{ 'list-filters--more': moreRight }"
    role="group"
    :aria-label="t('home.gameFilterLabel')"
    @scroll.passive="measure"
  >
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
  </div>
</template>

<style scoped>
/* A linha rola na horizontal em telas estreitas, sem quebrar o cabeçalho. */
.list-filters {
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  /*
   * Folga para a área de toque dos chips (abaixo) não ser cortada pela rolagem; a margem negativa
   * devolve o espaço, então o cabeçalho não muda (o topo soma os 8 px do mt-2 de quem usa).
   */
  padding-block: 6px;
  margin-block: 2px -6px;
}

/* Ainda sobra chip à direita (jogo com nome longo + versão): a borda esmaecida avisa. */
.list-filters--more {
  mask-image: linear-gradient(to right, #000 calc(100% - 32px), transparent);
}

/*
 * Chips de 32 px: a área de toque cresce para 44 px na vertical, sem mudar o visual. O recuo lateral
 * um pouco menor que o padrão (12 px) faz as quatro chips de um jogo com versões caberem em 390 px.
 */
.list-filters :deep(.v-chip) {
  overflow: visible;
  padding-inline: 10px;
}

.list-filters :deep(.v-chip)::before {
  content: '';
  position: absolute;
  inset: -6px 0;
}

.list-filters::-webkit-scrollbar {
  display: none;
}
</style>
