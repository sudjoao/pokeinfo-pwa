<script setup lang="ts">
import { computed } from 'vue'
import { mdiChevronDown } from '@mdi/js'
import { useI18n } from 'vue-i18n'

/** Chip "Geração" do cabeçalho: diz a escolhida ("Gen 1 · Kanto") ou as escolhidas ("Gerações 1, 4"). */
const props = defineProps<{
  generations: readonly number[]
  /** Fora do cabeçalho vermelho (Quiz): a ativa usa a cor secundária, como as chips das ferramentas. */
  onPage?: boolean
}>()

const emit = defineEmits<{ click: [] }>()

const { t } = useI18n()

const active = computed(() => props.generations.length > 0)
const label = computed(() => {
  const [first] = props.generations
  if (props.generations.length === 1 && first !== undefined)
    return t('generationFilter.chipOne', {
      n: first,
      region: t(`generationFilter.regions.${first}`),
    })
  if (props.generations.length > 1)
    return t('generationFilter.chipMany', { list: props.generations.join(', ') })
  return t('generationFilter.chip')
})
</script>

<template>
  <v-chip
    :variant="active ? 'flat' : 'tonal'"
    :color="active && onPage ? 'secondary' : undefined"
    size="default"
    :append-icon="mdiChevronDown"
    class="generation-filter-chip flex-shrink-0"
    :class="{ 'generation-filter-chip--active': active && !onPage }"
    role="button"
    aria-haspopup="dialog"
    @click="emit('click')"
  >
    {{ label }}
  </v-chip>
</template>

<style scoped>
/* Sobre o cabeçalho vermelho: a ativa usa surface + texto primary (como as chips de tipo e filtros). */
.generation-filter-chip--active {
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-primary));
  font-weight: 500;
}

/* No escuro o primário dá 4,43:1 sobre a superfície; o vermelho claro passa de 6:1. */
.v-theme--dark .generation-filter-chip--active,
.v-theme--dark.generation-filter-chip--active {
  color: #fca5a5;
}
</style>
