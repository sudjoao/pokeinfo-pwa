<script setup lang="ts">
import { mdiCheckCircle } from '@mdi/js'
import { useI18n } from 'vue-i18n'
import { GENERATIONS } from '@/utils/advancedFilters'
import { useOverlayFocusReturn } from '@/composables/useOverlayFocusReturn'

/**
 * Filtro de geração (estreia do Pokémon): uma grade 3×3 com o número e a região de cada uma.
 * Várias podem ficar marcadas; nenhuma = todas.
 */
defineProps<{
  selected: readonly number[]
  /** Quantos Pokémon da lista atual estrearam em cada geração; null enquanto a tabela baixa. */
  counts: Readonly<Record<number, number>> | null
  /** Quantos passam por todos os filtros (o botão de fechar mostra o número). */
  count?: number
}>()

const emit = defineEmits<{
  toggle: [generation: number]
  clear: []
}>()

const open = defineModel<boolean>({ default: false })
useOverlayFocusReturn(open)

const { t } = useI18n()
</script>

<template>
  <v-bottom-sheet v-model="open" inset :aria-label="t('generationFilter.title')">
    <v-card class="generation-picker" rounded="t-xl">
      <v-card-title class="text-title-large pt-4">{{ t('generationFilter.title') }}</v-card-title>
      <v-card-text class="pt-1 pb-2">
        <p class="text-body-medium opacity-70 mb-4">{{ t('generationFilter.hint') }}</p>
        <div class="generation-picker__grid" role="group" :aria-label="t('generationFilter.label')">
          <button
            v-for="gen in GENERATIONS"
            :key="gen"
            v-ripple
            type="button"
            class="generation-picker__option"
            :class="{ 'generation-picker__option--selected': selected.includes(gen) }"
            :aria-pressed="selected.includes(gen)"
            @click="emit('toggle', gen)"
          >
            <span class="generation-picker__number text-headline-small">{{ gen }}</span>
            <span class="text-label-large">{{ t(`generationFilter.regions.${gen}`) }}</span>
            <span v-if="counts" class="generation-picker__count text-label-small">
              {{ t('generationFilter.count', counts[gen] ?? 0) }}
            </span>
            <v-icon
              v-if="selected.includes(gen)"
              :icon="mdiCheckCircle"
              size="18"
              class="generation-picker__check"
              aria-hidden="true"
            />
          </button>
        </div>
      </v-card-text>
      <v-card-actions class="generation-picker__actions">
        <v-btn variant="text" :disabled="selected.length === 0" @click="emit('clear')">
          {{ t('common.clear') }}
        </v-btn>
        <v-spacer />
        <v-btn color="primary" variant="flat" @click="open = false">
          {{ count === undefined ? t('common.done') : t('filters.show', count) }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-bottom-sheet>
</template>

<style scoped>
.generation-picker__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.generation-picker__option {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 84px;
  padding: 8px 4px;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 12px;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
  overflow: hidden;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.generation-picker__option:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.generation-picker__option--selected {
  border-color: rgb(var(--v-theme-primary));
  background: color-mix(in srgb, rgb(var(--v-theme-primary)) 14%, transparent);
}

.generation-picker__number {
  font-weight: 600;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}

.generation-picker__count {
  /* 0.7 é o mínimo que mantém 4,5:1 (ver medium-emphasis-opacity no tema). */
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
}

.generation-picker__check {
  position: absolute;
  top: 6px;
  right: 6px;
  color: rgb(var(--v-theme-primary));
}

.v-theme--dark .generation-picker__check {
  color: #f87171;
}

.generation-picker__actions {
  padding-bottom: calc(8px + var(--safe-bottom));
}

@media (prefers-reduced-motion: reduce) {
  .generation-picker__option {
    transition: none;
  }
}
</style>
