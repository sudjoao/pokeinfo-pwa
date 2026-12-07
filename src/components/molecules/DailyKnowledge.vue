<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ClueRange, DailyKnowledge } from '@/utils/daily'
import { formatHeight, formatWeight } from '@/utils/pokemon'
import type { PokemonType } from '@/types/pokemon'
import TypeChip from '@/components/atoms/TypeChip.vue'

/**
 * "O que você já sabe": as pistas de todos os palpites juntas (geração entre X e Y, tipos achados e
 * descartados, faixas de altura, peso e total), para não ter de cruzar as linhas de cabeça.
 */
const props = defineProps<{
  knowledge: DailyKnowledge
  /** Última geração (o limite de cima quando só se sabe que é "mais nova que"). */
  maxGeneration: number
}>()

const { t, locale } = useI18n()

function describe(range: ClueRange, format: (value: number) => string): string | null {
  if (range.exact !== null) return format(range.exact)
  const { above, below } = range
  if (above !== null && below !== null)
    return t('daily.knowledge.between', { a: format(above), b: format(below) })
  if (above !== null) return t('daily.knowledge.above', { a: format(above) })
  if (below !== null) return t('daily.knowledge.below', { a: format(below) })
  return null
}

/** Geração é inteira: "mais nova que a 3ª" vira "4–9". */
const generation = computed(() => {
  const range = props.knowledge.generation
  if (range.exact !== null) return String(range.exact)
  if (range.above === null && range.below === null) return null
  const low = (range.above ?? 0) + 1
  const high = (range.below ?? props.maxGeneration + 1) - 1
  return low === high ? String(low) : `${low}–${high}`
})

const items = computed(() =>
  [
    { key: 'generation', label: t('daily.clue.generation'), value: generation.value },
    {
      key: 'height',
      label: t('daily.clue.height'),
      value: describe(props.knowledge.height, (dm) => formatHeight(dm / 10, locale.value)),
    },
    {
      key: 'weight',
      label: t('daily.clue.weight'),
      value: describe(props.knowledge.weight, (hg) => formatWeight(hg / 10, locale.value)),
    },
    {
      key: 'total',
      label: t('daily.clue.total'),
      value: describe(props.knowledge.total, String),
    },
  ].filter((item) => item.value !== null),
)

const secondType = computed(() => {
  const type = props.knowledge.types[1]
  if (type === null) return t('daily.knowledge.none')
  if (type === undefined && props.knowledge.dualType) return t('daily.knowledge.hasSecond')
  return null
})
const hasTypes = computed(
  () => props.knowledge.types[0] !== undefined || props.knowledge.types[1] !== undefined,
)
</script>

<template>
  <section class="daily-knowledge" aria-labelledby="daily-knowledge-title">
    <h2 id="daily-knowledge-title" class="text-title-small mb-2">
      {{ t('daily.knowledge.title') }}
    </h2>
    <dl class="daily-knowledge__list text-body-medium">
      <template v-for="item in items" :key="item.key">
        <dt>{{ item.label }}</dt>
        <dd>{{ item.value }}</dd>
      </template>
      <template v-if="hasTypes || secondType">
        <dt>{{ t('daily.knowledge.types') }}</dt>
        <dd class="d-flex flex-wrap align-center ga-1">
          <TypeChip
            v-if="knowledge.types[0]"
            :type="knowledge.types[0] as PokemonType"
            size="x-small"
          />
          <span v-else>?</span>
          <span aria-hidden="true">/</span>
          <TypeChip
            v-if="knowledge.types[1]"
            :type="knowledge.types[1] as PokemonType"
            size="x-small"
          />
          <span v-else>{{ secondType ?? '?' }}</span>
        </dd>
      </template>
      <template v-if="knowledge.excluded.length">
        <dt>{{ t('daily.knowledge.notType') }}</dt>
        <dd class="d-flex flex-wrap ga-1 daily-knowledge__excluded">
          <TypeChip
            v-for="type in knowledge.excluded"
            :key="type"
            :type="type as PokemonType"
            size="x-small"
          />
        </dd>
      </template>
    </dl>
  </section>
</template>

<style scoped>
.daily-knowledge {
  padding: 12px 16px;
  border-radius: 16px;
  background: rgb(var(--v-theme-surface));
}

.daily-knowledge__list {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 4px 12px;
  margin: 0;
  align-items: center;
}

.daily-knowledge__list dt {
  opacity: 0.7;
}

.daily-knowledge__list dd {
  margin: 0;
  font-weight: 500;
}

/* Descartados: riscados, para não confundir com os tipos achados (apagar tiraria o contraste). */
.daily-knowledge__excluded :deep(.type-chip) {
  text-decoration: line-through;
  text-decoration-thickness: 2px;
}
</style>
