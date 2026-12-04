<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Game, GameDex } from '@/data/games'
import type { CaughtFilter } from '@/composables/usePokemonList'
import { useDexLabel } from '@/composables/useDexLabel'

/**
 * O que se olha jogando: qual Pokédex do jogo (Paldea, Kitakami…) e o recorte de captura (todos,
 * capturados, faltam). Fica abaixo das abas, sempre à vista: dentro da linha de chips do cabeçalho
 * ficava fora da tela, à direita.
 */
defineProps<{
  game: Game
  dex: GameDex
  caughtFilter: CaughtFilter
  caughtCount: number
  missingCount: number
}>()

const emit = defineEmits<{
  selectDex: [slug: string]
  selectCaught: [filter: CaughtFilter]
}>()

const { t } = useI18n()
const { dexLabel } = useDexLabel()

/** O v-btn-toggle não aceita null como valor de botão: "Todos" vira 'all'. */
function caughtValue(filter: CaughtFilter): string {
  return filter ?? 'all'
}

function onCaught(value: unknown): void {
  emit('selectCaught', value === 'caught' || value === 'missing' ? value : null)
}
</script>

<template>
  <div class="game-list-bar d-flex flex-column flex-sm-row ga-2">
    <v-btn-toggle
      v-if="game.dexes.length > 1"
      :model-value="dex.slug"
      mandatory
      density="compact"
      variant="outlined"
      divided
      color="primary"
      class="game-list-bar__toggle"
      :aria-label="t('gameBar.dex')"
      @update:model-value="emit('selectDex', $event)"
    >
      <v-btn
        v-for="item in game.dexes"
        :key="item.slug"
        :value="item.slug"
        class="text-none"
        :aria-pressed="item.slug === dex.slug"
      >
        {{ dexLabel(item) }}
      </v-btn>
    </v-btn-toggle>

    <v-btn-toggle
      :model-value="caughtValue(caughtFilter)"
      mandatory
      density="compact"
      variant="outlined"
      divided
      color="primary"
      class="game-list-bar__toggle"
      :aria-label="t('gameBar.caught')"
      @update:model-value="onCaught"
    >
      <v-btn value="all" class="text-none" :aria-pressed="caughtFilter === null">
        {{ t('gameBar.all') }}
      </v-btn>
      <v-btn value="caught" class="text-none" :aria-pressed="caughtFilter === 'caught'">
        {{ t('home.caught') }}
        <span class="game-list-bar__count ms-1">{{ caughtCount }}</span>
      </v-btn>
      <v-btn value="missing" class="text-none" :aria-pressed="caughtFilter === 'missing'">
        {{ t('home.missing') }}
        <span class="game-list-bar__count ms-1">{{ missingCount }}</span>
      </v-btn>
    </v-btn-toggle>
  </div>
</template>

<style scoped>
/* Os botões dividem a largura: no celular a barra ocupa a linha toda, sem rolar para o lado. */
.game-list-bar__toggle {
  width: 100%;
  max-width: 480px;
}

.game-list-bar__toggle :deep(.v-btn) {
  flex: 1 1 0;
  min-width: 0;
  padding-inline: 8px;
}

.game-list-bar__count {
  font-weight: 400;
  font-variant-numeric: tabular-nums;
}
</style>
