<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { BATTLE_TYPES } from '@/data/typeChart'
import type { PokemonType } from '@/types/pokemon'
import TypeToggle from '@/components/atoms/TypeToggle.vue'
import { useOverlayFocusReturn } from '@/composables/useOverlayFocusReturn'

defineProps<{
  selected: readonly PokemonType[]
  /** Quantos passam por todos os filtros (o botão de fechar mostra o número). */
  count?: number
}>()

const emit = defineEmits<{
  toggle: [type: PokemonType]
  clear: []
}>()

const open = defineModel<boolean>({ default: false })
useOverlayFocusReturn(open)

const { t } = useI18n()
</script>

<template>
  <v-bottom-sheet v-model="open" inset :aria-label="t('typeFilter.title')">
    <v-card class="type-picker" rounded="t-xl">
      <v-card-title class="text-title-large pt-4">{{ t('typeFilter.title') }}</v-card-title>
      <!-- Fora do v-card-subtitle: ele corta numa linha só ("…só aparecem Pokémon q…"). -->
      <p class="type-picker__hint text-body-medium opacity-70 mb-0">{{ t('typeFilter.hint') }}</p>
      <v-card-text class="d-flex flex-wrap ga-2" role="group" :aria-label="t('typeFilter.label')">
        <TypeToggle
          v-for="type in BATTLE_TYPES"
          :key="type"
          :type="type"
          :selected="selected.includes(type)"
          @toggle="emit('toggle', $event)"
        />
      </v-card-text>
      <v-card-actions class="type-picker__actions">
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
.type-picker__hint {
  padding: 0 24px;
}

.type-picker__actions {
  padding-bottom: calc(8px + var(--safe-bottom));
}
</style>
