<script setup lang="ts">
import type { EvolutionNode, PokemonIndexEntry, PokemonSummary } from '@/types/pokemon'
import EvolutionStage from '@/components/molecules/EvolutionStage.vue'
import EvolutionMethod from '@/components/molecules/EvolutionMethod.vue'

/**
 * Renderiza um nó da cadeia e, recursivamente, suas evoluções.
 * Horizontal (desktop): estágio à esquerda, evoluções empilhadas à direita.
 * Vertical (celular): estágio em cima, evoluções abaixo lado a lado (quebrando linha).
 */
const props = defineProps<{
  node: EvolutionNode
  summaries: Record<number, PokemonSummary>
  /** Espécie -> forma regional no lugar dela (ver EvolutionChain). */
  forms?: Record<number, PokemonIndexEntry>
  currentSpeciesId: number
  vertical?: boolean
  /** Estágios compactos (celular): três cabem lado a lado numa ramificação (Eevee). */
  compact?: boolean
  /** Profundidade na cadeia (0 = base), repassada ao estágio pra escalonar a entrada. */
  depth?: number
}>()

const emit = defineEmits<{ select: [speciesId: number] }>()

const depth = props.depth ?? 0
</script>

<template>
  <div
    class="evolution-branch"
    :class="{
      'evolution-branch--vertical': vertical,
      'evolution-branch--compact': compact,
      'evolution-branch--wide': !vertical && node.evolvesTo.length > 3,
    }"
  >
    <!-- Com forma regional: o artwork, o nome e o destino são os da forma; o número, o da espécie. -->
    <EvolutionStage
      :species-id="forms?.[node.speciesId]?.id ?? node.speciesId"
      :name="forms?.[node.speciesId]?.name ?? node.name"
      :dex-number="node.speciesId"
      :summary="summaries[node.speciesId]"
      :current="node.speciesId === currentSpeciesId"
      :is-baby="node.isBaby"
      :depth="depth"
      :compact="compact"
      @select="emit('select', $event)"
    />

    <div v-if="node.evolvesTo.length" class="evolution-branch__children">
      <div v-for="child in node.evolvesTo" :key="child.speciesId" class="evolution-branch__child">
        <EvolutionMethod :methods="child.methods" :species-name="child.name" :vertical="vertical" />
        <EvolutionBranch
          :node="child"
          :summaries="summaries"
          :forms="forms"
          :current-species-id="currentSpeciesId"
          :vertical="vertical"
          :compact="compact"
          :depth="depth + 1"
          @select="emit('select', $event)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.evolution-branch {
  display: flex;
  align-items: center;
  gap: 12px;
}

.evolution-branch__children {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.evolution-branch__child {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* Com muitas ramificações (Eevee), alinhar a base ao topo evita que ela fique fora da tela. */
.evolution-branch--wide {
  align-items: flex-start;
}

.evolution-branch--wide > .evolution-stage {
  margin-top: 48px;
}

.evolution-branch--vertical {
  flex-direction: column;
  gap: 0;
}

.evolution-branch--vertical > .evolution-branch__children {
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.evolution-branch--vertical > .evolution-branch__children > .evolution-branch__child {
  flex-direction: column;
  gap: 0;
  align-items: center;
  width: 150px;
}

/* Compacto: estágios de largura fixa (o flex do modo em linha não vale aqui), três por linha. */
.evolution-branch--compact > .evolution-stage {
  flex: 0 0 auto;
  width: 100px;
}

.evolution-branch--vertical.evolution-branch--compact
  > .evolution-branch__children
  > .evolution-branch__child {
  width: 100px;
}
</style>
