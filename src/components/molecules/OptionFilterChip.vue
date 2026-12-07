<script setup lang="ts" generic="T extends string | number">
import { computed } from 'vue'
import { mdiChevronDown } from '@mdi/js'

/**
 * Chip de filtro com escolha única num menu (tipo, categoria, bolso, nível...). Sem escolha mostra o
 * nome do filtro; com escolha mostra a opção e fica destacada, como as chips da Home.
 */
const props = defineProps<{
  /** Nome do filtro ("Tipo"): rótulo da chip sem escolha e do menu. */
  label: string
  items: readonly { value: T; title: string }[]
  /** Primeira opção do menu, que limpa o filtro (null). Sem ela a escolha é obrigatória. */
  clearTitle?: string
  /** Valor padrão: com ele a chip fica neutra (ex.: nível 50). */
  defaultValue?: T
  icon?: string
}>()

const model = defineModel<T | null>({ required: true })

const selected = computed(() => props.items.find((item) => item.value === model.value) ?? null)
const active = computed(
  () => model.value !== null && model.value !== undefined && model.value !== props.defaultValue,
)
const text = computed(() => selected.value?.title ?? props.label)
</script>

<template>
  <v-chip
    :color="active ? 'secondary' : undefined"
    :variant="active ? 'flat' : 'tonal'"
    size="default"
    :prepend-icon="icon"
    :append-icon="mdiChevronDown"
    role="button"
    aria-haspopup="menu"
    :aria-label="selected ? `${label}: ${selected.title}` : label"
  >
    {{ text }}
    <v-menu activator="parent" location="bottom start" max-height="60dvh">
      <v-list density="compact" role="menu" :aria-label="label">
        <template v-if="clearTitle">
          <v-list-item
            :title="clearTitle"
            :active="model === null"
            role="menuitemradio"
            :aria-checked="model === null"
            @click="model = null"
          />
          <v-divider />
        </template>
        <v-list-item
          v-for="item in items"
          :key="String(item.value)"
          :title="item.title"
          :active="item.value === model"
          role="menuitemradio"
          :aria-checked="item.value === model"
          @click="model = item.value"
        />
      </v-list>
    </v-menu>
  </v-chip>
</template>
