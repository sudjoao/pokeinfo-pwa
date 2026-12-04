<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { PokemonSummary } from '@/types/pokemon'
import { formatPokemonName } from '@/utils/pokemon'
import PokemonArtwork from '@/components/atoms/PokemonArtwork.vue'
import DexNumber from '@/components/atoms/DexNumber.vue'
import TypeChip from '@/components/atoms/TypeChip.vue'

const props = defineProps<{
  /** Id usado no artwork e emitido no toque: a espécie na cadeia de evolução, a forma nas megas. */
  speciesId: number
  name: string
  /** Nome já pronto, quando o slug formatado não serve (ex.: "Mega Charizard X"). */
  label?: string
  /** Número mostrado quando o id é de uma forma (o da espécie); o padrão é o próprio id. */
  dexNumber?: number
  summary?: PokemonSummary | null
  current?: boolean
  isBaby?: boolean
  /** Profundidade na cadeia (0 = base); espaça a entrada de cada estágio em cascata. */
  depth?: number
  /** Estágio menor (celular): a cadeia cabe numa linha, com artwork e chips menores. */
  compact?: boolean
}>()

const emit = defineEmits<{ select: [id: number] }>()

const { t } = useI18n()

const label = computed(() => props.label ?? formatPokemonName(props.name))
const enterDelay = computed(() => `${(props.depth ?? 0) * 90}ms`)
</script>

<template>
  <!-- `link` só dá o visual de clicável; o clique e o foco ficam no botão do nome (stretched). -->
  <v-card
    class="evolution-stage stretched-host text-center"
    :class="compact ? 'evolution-stage--compact pa-1' : 'pa-2'"
    :style="{ '--evo-delay': enterDelay }"
    :variant="current ? 'tonal' : 'outlined'"
    :color="current ? 'primary' : undefined"
    :hover="!current"
    :link="!current"
    :aria-current="current ? 'page' : undefined"
  >
    <span v-if="current" class="evolution-stage__ring" aria-hidden="true" />
    <PokemonArtwork :id="speciesId" alt="" :size="compact ? 64 : 96" />
    <DexNumber :id="dexNumber ?? speciesId" />
    <div class="evolution-stage__name" :class="compact ? 'text-label-medium' : 'text-title-small'">
      <span v-if="current">{{ label }}</span>
      <button v-else type="button" class="stretched-action" @click="emit('select', speciesId)">
        {{ label }}
      </button>
    </div>
    <div v-if="isBaby" class="text-label-small opacity-70">{{ t('detail.baby') }}</div>
    <div class="d-flex flex-wrap justify-center ga-1 mt-1">
      <TypeChip
        v-for="type in summary?.types ?? []"
        :key="type"
        :type="type"
        :size="compact ? 'x-small' : undefined"
      />
    </div>
  </v-card>
</template>

<style scoped>
.evolution-stage {
  width: 150px;
  flex: 0 0 auto;
  animation: evo-stage-in 0.5s var(--evo-delay, 0s) cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

/* Divide a largura da linha com os outros estágios (ver EvolutionChain). */
.evolution-stage--compact {
  width: auto;
  flex: 1 1 0;
  min-width: 0;
}

.evolution-stage--compact {
  padding-inline: 2px !important;
}

/* Sem o espaçamento entre letras do label: "Charmander" cabe inteiro em ~70 px. */
.evolution-stage--compact .evolution-stage__name {
  overflow-wrap: anywhere;
  letter-spacing: 0 !important;
  line-height: 1.2;
}

@keyframes evo-stage-in {
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.8);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/*
 * Destaque contínuo e sutil no estágio atual: um anel que respira, sem chamar atenção demais.
 * Anima só a opacidade de uma camada própria (composição na GPU); animar o box-shadow do card
 * repintava a cada quadro enquanto a tela estivesse aberta.
 */
.evolution-stage__ring {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 3px color-mix(in srgb, rgb(var(--v-theme-primary)) 55%, transparent);
  pointer-events: none;
  will-change: opacity;
  animation: evo-current-pulse 2.4s ease-in-out 0.5s infinite;
}

@keyframes evo-current-pulse {
  0%,
  100% {
    opacity: 0;
  }
  50% {
    opacity: 1;
  }
}
</style>
