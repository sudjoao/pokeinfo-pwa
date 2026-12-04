<script setup lang="ts">
import { computed } from 'vue'
import {
  mdiCheckboxBlankCircleOutline,
  mdiCheckCircle,
  mdiPokeball,
  mdiStarFourPoints,
} from '@mdi/js'
import { useI18n } from 'vue-i18n'
import { START_LOCATION, useRouter, type RouteLocationRaw } from 'vue-router'
import type { PokemonListItem } from '@/types/pokemon'
import { CARD_ARTWORK_SIZE, formatDexNumber, TYPE_COLORS } from '@/utils/pokemon'
import { pokemonLabel } from '@/utils/megas'
import PokemonArtwork from '@/components/atoms/PokemonArtwork.vue'
import DexNumber from '@/components/atoms/DexNumber.vue'
import TypeChip from '@/components/atoms/TypeChip.vue'
import CatchToggle from '@/components/atoms/CatchToggle.vue'

const props = defineProps<{
  pokemon: PokemonListItem
  /** Estado de captura no jogo selecionado; undefined esconde o botão (Pokédex Nacional). */
  caught?: boolean
  /** Card escolhido (ex.: já está no time); undefined quando a lista não tem seleção. */
  selected?: boolean
  /**
   * Destino do card: vira um link de verdade (abre em nova aba, cmd/ctrl+clique). Sem ele, o card
   * é um botão de alternância (team builder, com `selected` como estado). É uma função (estável)
   * e não o objeto da rota: um objeto novo a cada render da grade fazia todos os cards renderizarem.
   */
  linkTo?: (pokemon: PokemonListItem) => RouteLocationRaw
  /**
   * Card da primeira dobra: a imagem é o LCP da lista, baixa já, com prioridade alta, e aparece sem
   * a animação de entrada.
   */
  priority?: boolean
  /**
   * Modo de seleção múltipla: o card inteiro alterna a seleção (sem `linkTo`), com um círculo
   * vazio de "dá para marcar". A Poké Bola vira só indicação: um segundo alvo de toque dentro do
   * card selecionável é armadilha (marcaria a captura em vez de selecionar).
   */
  selectable?: boolean
  /** Mostra o artwork shiny. */
  shiny?: boolean
  /** Card menor (grade de 3 colunas no celular): sem o número nacional e com chips menores. */
  compact?: boolean
}>()

const emit = defineEmits<{
  select: [pokemon: PokemonListItem]
  toggleCaught: [speciesId: number]
}>()

const { t } = useI18n()
const router = useRouter()

const to = computed(() => props.linkTo?.(props.pokemon))
/**
 * Link resolvido uma vez por card, a partir da rota inicial (não da atual): um RouterLink por
 * card recalculava o destino de todos os cards montados (até ~1.300) a cada navegação, inclusive
 * com a Home escondida no KeepAlive.
 */
const href = computed(() => (to.value ? router.resolve(to.value, START_LOCATION).href : undefined))
const name = computed(() => pokemonLabel(props.pokemon.id, props.pokemon.name))
const accent = computed(() => TYPE_COLORS[props.pokemon.types[0] ?? 'unknown'])

/** Com um jogo selecionado, o número regional vai em destaque e o nacional fica pequeno. */
const regional = computed(() => props.pokemon.dexNumber !== undefined)
const nationalLabel = computed(() => formatDexNumber(props.pokemon.speciesId ?? props.pokemon.id))
const speciesId = computed(() => props.pokemon.speciesId ?? props.pokemon.id)

/**
 * O `select` avisa a view para tocar o grito ainda dentro do gesto (iOS); a navegação é pelo router
 * (o `<a>` é um link de verdade, então clique com modificador ou botão do meio abre em outra
 * aba/janela: aí não há grito nem navegação nesta tela).
 */
function onLinkClick(event: MouseEvent): void {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
  event.preventDefault()
  emit('select', props.pokemon)
  if (to.value) router.push(to.value)
}
</script>

<template>
  <!--
    O mesmo HTML e as mesmas classes que `<v-card hover link rounded="lg" elevation="1">` gera
    (overlay do hover, underlay, ripple), sem a instância do VCard: a lista chega a mais de mil
    cards, e cada VCard criava um useLink, um loader com IntersectionObserver e dezenas de
    computeds. O clique e o foco ficam no link/botão do nome (stretched); item/título/texto são o
    HTML de v-card-item, v-card-title e v-card-text, sem uma instância de componente cada.
  -->
  <div
    v-ripple
    class="v-card v-card--hover v-card--link v-card--density-default v-card--variant-elevated rounded-lg elevation-1 pokemon-card stretched-host"
    :class="{ 'pokemon-card--selected': selected, 'pokemon-card--compact': compact }"
    :style="{ '--accent': accent }"
    :data-pokemon-id="pokemon.id"
  >
    <div class="pokemon-card__art pa-2">
      <PokemonArtwork
        :id="pokemon.id"
        alt=""
        :size="CARD_ARTWORK_SIZE"
        :shiny="shiny"
        :priority="priority"
        :instant="priority"
      />
      <v-icon v-if="selected" :icon="mdiCheckCircle" color="primary" class="pokemon-card__check" />
      <v-icon
        v-else-if="selectable"
        :icon="mdiCheckboxBlankCircleOutline"
        class="pokemon-card__check pokemon-card__check--empty"
      />
      <v-icon
        v-if="selectable && caught"
        :icon="mdiPokeball"
        size="small"
        class="pokemon-card__caught-badge"
      />
      <CatchToggle
        v-else-if="caught !== undefined && !selectable"
        :caught="caught"
        :name="name"
        class="pokemon-card__catch"
        @toggle="emit('toggleCaught', speciesId)"
      />
    </div>
    <div class="v-card-item pt-2">
      <div class="v-card-item__content">
        <div class="d-flex align-baseline flex-wrap ga-1">
          <DexNumber v-if="regional" :id="pokemon.dexNumber!" :digits="3" />
          <DexNumber v-else :id="speciesId" />
          <span v-if="regional && !compact" class="pokemon-card__national text-label-small">
            {{ t('common.national') }} {{ nationalLabel }}
          </span>
        </div>
        <span v-if="pokemon.sortLabel" class="pokemon-card__sort text-label-small">
          {{ pokemon.sortLabel }}
        </span>
        <div class="v-card-title pa-0" :class="compact ? 'text-label-large' : 'text-title-medium'">
          <a v-if="href" :href="href" class="stretched-action" @click="onLinkClick">
            {{ name }}
          </a>
          <button
            v-else
            type="button"
            class="stretched-action"
            :aria-pressed="selected ?? false"
            @click="emit('select', pokemon)"
          >
            {{ name }}
            <span v-if="selectable && caught" class="d-sr-only">({{ t('catch.caught') }})</span>
          </button>
        </div>
        <span
          v-if="pokemon.exclusiveTo"
          class="pokemon-card__exclusive text-label-small d-inline-flex align-center ga-1"
        >
          <v-icon :icon="mdiStarFourPoints" size="12" />
          {{ t('home.onlyIn', { version: pokemon.exclusiveTo }) }}
        </span>
      </div>
    </div>
    <div class="v-card-text d-flex flex-wrap ga-1 pt-0">
      <TypeChip
        v-for="type in pokemon.types"
        :key="type"
        :type="type"
        :size="compact ? 'x-small' : undefined"
      />
    </div>
    <span class="v-card__overlay" />
    <span class="v-card__underlay" />
  </div>
</template>

<style scoped>
.pokemon-card {
  height: 100%;
  overflow: hidden;
}

.pokemon-card__art {
  position: relative;
  background: color-mix(in srgb, var(--accent) 22%, rgb(var(--v-theme-surface)));
  border-radius: inherit;
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

.pokemon-card__catch {
  position: absolute;
  z-index: 1;
  top: 4px;
  right: 4px;
}

.pokemon-card--selected {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: -2px;
}

.pokemon-card__check {
  position: absolute;
  top: 8px;
  left: 8px;
  background: rgb(var(--v-theme-surface));
  border-radius: 50%;
}

.pokemon-card__check--empty {
  opacity: 0.7;
}

/* Mesmo lugar da Poké Bola do card, mas sem ser botão (no modo de seleção o card é o alvo). */
.pokemon-card__caught-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}

/* Compacto: menos recuo em volta do nome e dos tipos (a largura do card é ~110 px no celular). */
.pokemon-card--compact .pokemon-card__art {
  padding: 4px !important;
}

.pokemon-card--compact .v-card-item {
  padding: 6px 8px 2px;
}

.pokemon-card--compact .v-card-text {
  padding: 0 8px 8px;
}

.pokemon-card--compact .v-card-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pokemon-card--compact .pokemon-card__check {
  top: 4px;
  left: 4px;
}

.pokemon-card__sort {
  display: block;
  color: rgb(var(--v-theme-secondary));
  font-weight: 600;
}

.pokemon-card__national {
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
}

.pokemon-card__exclusive {
  color: rgb(var(--v-theme-secondary));
  font-weight: 600;
}
</style>
