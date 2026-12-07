<script setup lang="ts" generic="T extends string">
import { computed } from 'vue'
import { mdiSortAscending, mdiSortDescending, mdiSortVariant } from '@mdi/js'
import { useI18n } from 'vue-i18n'

/**
 * Ordenação numa chip, na mesma linha dos filtros: diz o critério e o sentido atuais, e o menu
 * troca o critério ou inverte o sentido (como o SortMenu da Home, para listas das ferramentas).
 */
const props = defineProps<{
  items: readonly { value: T; title: string }[]
  sort: T
  desc: boolean
  /** Ordem padrão da lista: com ela a chip fica neutra. */
  isDefault: boolean
}>()

const emit = defineEmits<{ sort: [value: T]; toggleDirection: [] }>()

const { t } = useI18n()

const current = computed(() => props.items.find((item) => item.value === props.sort)?.title ?? '')
</script>

<template>
  <v-chip
    :color="isDefault ? undefined : 'secondary'"
    :variant="isDefault ? 'tonal' : 'flat'"
    size="default"
    :prepend-icon="desc ? mdiSortDescending : mdiSortAscending"
    role="button"
    aria-haspopup="menu"
    :aria-label="`${t('filters.sortCurrent', { sort: current })}, ${desc ? t('filters.desc') : t('filters.asc')}`"
  >
    {{ current }}
    <v-menu activator="parent" location="bottom start">
      <v-list density="compact" role="menu" :aria-label="t('filters.sortBy')">
        <v-list-item
          v-for="item in items"
          :key="item.value"
          :title="item.title"
          :active="item.value === sort"
          role="menuitemradio"
          :aria-checked="item.value === sort"
          @click="emit('sort', item.value)"
        />
        <v-divider />
        <v-list-item
          :prepend-icon="mdiSortVariant"
          role="menuitem"
          :title="desc ? t('filters.asc') : t('filters.desc')"
          @click="emit('toggleDirection')"
        />
      </v-list>
    </v-menu>
  </v-chip>
</template>
