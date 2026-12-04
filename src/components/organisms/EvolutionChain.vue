<script setup lang="ts">
import { computed, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { useI18n } from 'vue-i18n'
import type { EvolutionChain, PokemonIndexEntry, PokemonSummary } from '@/types/pokemon'
import { formatItemName, linearEvolutionPath } from '@/utils/evolution'
import { useVocabularyStore } from '@/stores/vocabulary'
import EvolutionBranch from '@/components/organisms/EvolutionBranch.vue'
import EvolutionStage from '@/components/molecules/EvolutionStage.vue'
import EvolutionMethod from '@/components/molecules/EvolutionMethod.vue'

const props = defineProps<{
  chain: EvolutionChain
  summaries: Record<number, PokemonSummary>
  currentSpeciesId: number
  /** Espécie -> forma regional a mostrar no lugar dela (artwork, tipos e destino do toque). */
  forms?: Record<number, PokemonIndexEntry>
}>()

const emit = defineEmits<{ select: [speciesId: number] }>()

const { smAndDown } = useDisplay()
const { t, locale } = useI18n()
const vocabularyStore = useVocabularyStore()

const hasEvolutions = computed(() => props.chain.root.evolvesTo.length > 0)

/** Estágios da cadeia sem ramificação (null quando ramifica): ver `linearEvolutionPath`. */
const linearStages = computed(() => linearEvolutionPath(props.chain.root))

/** No celular, uma cadeia sem ramificação cabe numa linha (antes era uma coluna de ~700 px). */
const row = computed(() => smAndDown.value && linearStages.value !== null)

watch(
  () => [props.chain.babyTriggerItem, locale.value] as const,
  ([item, currentLocale]) => {
    if (currentLocale === 'es' && item) vocabularyStore.ensureItemNameEs(item)
  },
  { immediate: true },
)

const babyItem = computed(() => {
  if (!props.chain.babyTriggerItem) return null
  const vocabulary =
    locale.value === 'es' ? { items: vocabularyStore.items, moves: {} } : { items: {}, moves: {} }
  return formatItemName(props.chain.babyTriggerItem, vocabulary)
})
</script>

<template>
  <v-card>
    <v-card-title tag="h2" class="text-title-medium">{{ t('detail.evolution') }}</v-card-title>
    <v-card-text>
      <p v-if="!hasEvolutions" class="text-body-medium opacity-70 mb-0">
        {{ t('detail.noEvolution') }}
      </p>
      <template v-else>
        <ol v-if="row" class="evolution-chain evolution-chain--row">
          <template v-for="(stage, index) in linearStages" :key="stage.speciesId">
            <li v-if="index > 0" class="evolution-chain__step">
              <EvolutionMethod :methods="stage.methods" :species-name="stage.name" compact />
            </li>
            <li class="evolution-chain__stage">
              <EvolutionStage
                :species-id="forms?.[stage.speciesId]?.id ?? stage.speciesId"
                :name="forms?.[stage.speciesId]?.name ?? stage.name"
                :dex-number="stage.speciesId"
                :summary="summaries[stage.speciesId]"
                :current="stage.speciesId === currentSpeciesId"
                :is-baby="stage.isBaby"
                :depth="index"
                compact
                @select="emit('select', $event)"
              />
            </li>
          </template>
        </ol>
        <div v-else class="evolution-chain" :class="{ 'evolution-chain--vertical': smAndDown }">
          <EvolutionBranch
            :node="chain.root"
            :summaries="summaries"
            :forms="forms"
            :current-species-id="currentSpeciesId"
            :vertical="smAndDown"
            :compact="smAndDown"
            @select="emit('select', $event)"
          />
        </div>
        <p v-if="babyItem" class="text-body-small opacity-70 mt-4 mb-0">
          {{ t(chain.root.isBaby ? 'detail.babyHatch' : 'detail.hatch', { item: babyItem }) }}
        </p>
        <p class="text-body-small opacity-70 mt-2 mb-0">{{ t('detail.tapStage') }}</p>
      </template>
    </v-card-text>
  </v-card>
</template>

<style scoped>
.evolution-chain {
  overflow-x: auto;
  padding: 4px 0 8px;
}

.evolution-chain--row {
  display: flex;
  align-items: center;
  gap: 4px;
  /* Usa parte do recuo do card: cada estágio ganha uns pixels para o nome caber. */
  margin: 0 -8px;
  padding: 4px 0 8px;
  list-style: none;
  overflow: visible;
}

.evolution-chain__stage {
  display: flex;
  flex: 1 1 0;
  min-width: 0;
  align-self: stretch;
}

.evolution-chain__step {
  display: flex;
  flex: 0 0 auto;
}

.evolution-chain--vertical {
  display: flex;
  justify-content: center;
}
</style>
