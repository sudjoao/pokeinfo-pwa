<script setup lang="ts">
import { mdiChevronDown, mdiGamepadVariant } from '@mdi/js'
import { useI18n } from 'vue-i18n'

defineProps<{
  /** Título do jogo selecionado; null = Pokédex Nacional (todos os jogos). */
  label: string | null
  /** Rótulo sem jogo, quando a tela chama de outro jeito (padrão: "Todos os jogos"). */
  allLabel?: string
}>()

const emit = defineEmits<{ click: [] }>()

const { t } = useI18n()
</script>

<template>
  <v-chip
    :color="label ? 'secondary' : undefined"
    :variant="label ? 'flat' : 'tonal'"
    size="default"
    :prepend-icon="mdiGamepadVariant"
    :append-icon="mdiChevronDown"
    class="game-filter-chip flex-shrink-0"
    role="button"
    aria-haspopup="dialog"
    :aria-label="label ? `${t('moves.game')}: ${label}` : undefined"
    @click="emit('click')"
  >
    {{ label ?? allLabel ?? t('home.allGames') }}
  </v-chip>
</template>

<style scoped>
.game-filter-chip {
  max-width: 100%;
}
</style>
