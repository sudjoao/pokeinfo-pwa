<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

/**
 * Linha de chips de filtro que rola na horizontal em telas estreitas (Home e ferramentas). Quando
 * sobra chip à direita, a borda esmaece para avisar que a linha rola.
 */
defineProps<{ label: string }>()

const row = useTemplateRef<HTMLElement>('row')
const moreRight = ref(false)

function measure(): void {
  const el = row.value
  if (el) moreRight.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
}

/** Chip tocada ou focada pela metade na borda: a linha rola até ela aparecer inteira. */
function reveal(event: Event): void {
  const el = row.value
  const chip = (event.target as HTMLElement | null)?.closest('.v-chip')
  if (!el || !chip) return
  const box = chip.getBoundingClientRect()
  const bounds = el.getBoundingClientRect()
  let delta = 0
  if (box.right > bounds.right) delta = box.right - bounds.right + 8
  else if (box.left < bounds.left) delta = box.left - bounds.left - 8
  if (delta) el.scrollBy({ left: delta, behavior: 'smooth' })
}

let resize: ResizeObserver | null = null
let mutation: MutationObserver | null = null

/** Observa a linha e cada chip: elas mudam de largura (rótulo escolhido) ou aparecem e somem. */
function observeChildren(): void {
  const el = row.value
  if (!el || !resize) return
  resize.disconnect()
  resize.observe(el)
  for (const child of el.children) resize.observe(child)
  measure()
}

onMounted(() => {
  resize = new ResizeObserver(measure)
  mutation = new MutationObserver(observeChildren)
  if (row.value) mutation.observe(row.value, { childList: true })
  observeChildren()
})
onBeforeUnmount(() => {
  resize?.disconnect()
  mutation?.disconnect()
})
</script>

<template>
  <div
    ref="row"
    class="filter-chip-row d-flex align-center ga-2"
    :class="{ 'filter-chip-row--more': moreRight }"
    role="group"
    :aria-label="label"
    @scroll.passive="measure"
    @click="reveal"
    @focusin="reveal"
  >
    <slot />
  </div>
</template>

<style scoped>
.filter-chip-row {
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  /*
   * Folga para a área de toque dos chips (abaixo) não ser cortada pela rolagem; a margem negativa
   * devolve o espaço, então quem usa não vê diferença no layout.
   */
  padding-block: 6px;
  margin-block: -6px;
}

.filter-chip-row--more {
  mask-image: linear-gradient(to right, #000 calc(100% - 32px), transparent);
}

/*
 * Chips de 32 px: a área de toque cresce para 44 px na vertical, sem mudar o visual. O recuo lateral
 * um pouco menor que o padrão (12 px) faz mais chips caberem em 390 px.
 */
.filter-chip-row :slotted(.v-chip) {
  flex-shrink: 0;
  overflow: visible;
  padding-inline: 10px;
}

.filter-chip-row :slotted(.v-chip)::before {
  content: '';
  position: absolute;
  inset: -6px 0;
}

.filter-chip-row::-webkit-scrollbar {
  display: none;
}
</style>
