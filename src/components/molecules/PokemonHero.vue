<script setup lang="ts">
import { computed } from 'vue'
import {
  mdiCheck,
  mdiHeart,
  mdiHeartOutline,
  mdiPokeball,
  mdiShimmer,
  mdiStarFourPoints,
  mdiSwordCross,
} from '@mdi/js'
import { useI18n } from 'vue-i18n'
import type { PokemonDetail, PokemonSpecies } from '@/types/pokemon'
import { formatDexNumber, HERO_ARTWORK_SIZE, TYPE_COLORS } from '@/utils/pokemon'
import { speciesDisplayName, speciesGenus } from '@/utils/species'
import PokemonArtwork from '@/components/atoms/PokemonArtwork.vue'
import DexNumber from '@/components/atoms/DexNumber.vue'
import TypeChip from '@/components/atoms/TypeChip.vue'
import CryButton from '@/components/atoms/CryButton.vue'
import { prefersReducedMotion } from '@/composables/usePrefersReducedMotion'

/** Número do Pokémon na Pokédex de um jogo, mostrado no lugar do nacional quando há jogo selecionado. */
export interface RegionalNumber {
  number: number
  dexLabel: string
  gameTitle: string
}

const props = defineProps<{
  pokemon: PokemonDetail
  /** Nome de exibição já resolvido pela view (megas, idioma); sem ele, o da espécie no idioma. */
  name?: string
  species?: PokemonSpecies | null
  regional?: RegionalNumber | null
  /** Capturado no jogo selecionado; undefined esconde o botão (sem jogo na URL). */
  caught?: boolean
  /** No time do jogo selecionado; undefined esconde o botão (sem jogo na URL). */
  inTeam?: boolean
  /** Jogo selecionado (as marcações de captura e o time valem para ele). */
  gameTitle?: string
  /** Título da versão em que a espécie é exclusiva no jogo selecionado (ex.: "Sword"). */
  exclusiveTo?: string | null
  showCry?: boolean
  cryPlaying?: boolean
  /** Mostra o artwork shiny. */
  shiny?: boolean
  favorite?: boolean
}>()

const emit = defineEmits<{
  playCry: []
  toggleCaught: []
  toggleShiny: []
  toggleFavorite: []
  toggleTeam: []
}>()

const { t, locale } = useI18n()

const name = computed(
  () => props.name ?? speciesDisplayName(props.species, props.pokemon.name, locale.value),
)
const genus = computed(() => speciesGenus(props.species, locale.value))
const nationalLabel = computed(() => formatDexNumber(props.pokemon.speciesId))
const accent = computed(() => TYPE_COLORS[props.pokemon.types[0] ?? 'unknown'])

/** Marcar (não desmarcar) "bate" o botão: o retorno de que o toque pegou. */
function pop(event: MouseEvent, turningOn: boolean): void {
  if (!turningOn || prefersReducedMotion()) return
  ;(event.currentTarget as HTMLElement).animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.15)' },
      { transform: 'scale(0.96)' },
      { transform: 'scale(1)' },
    ],
    { duration: 380, easing: 'ease-out' },
  )
}

function onCaught(event: MouseEvent): void {
  pop(event, !props.caught)
  emit('toggleCaught')
}

function onTeam(event: MouseEvent): void {
  pop(event, !props.inTeam)
  emit('toggleTeam')
}

function onFavorite(event: MouseEvent): void {
  pop(event, !props.favorite)
  emit('toggleFavorite')
}

/** Dica do botão: em que jogo vale a marcação (o rótulo é curto para caber na linha). */
const caughtTitle = computed(() => {
  const game = props.gameTitle
  if (props.caught) return game ? t('catch.caughtIn', { game }) : t('catch.caught')
  return game ? t('catch.notCaughtIn', { game }) : t('catch.notCaught')
})
const teamTitle = computed(() =>
  t(props.inTeam ? 'team.removeFromDetail' : 'team.addFromDetail', { game: props.gameTitle ?? '' }),
)
</script>

<template>
  <v-card class="pokemon-hero" :style="{ '--accent': accent }">
    <div class="pokemon-hero__art pa-4" data-hero-artwork>
      <PokemonArtwork
        :id="pokemon.id"
        :alt="name"
        :size="HERO_ARTWORK_SIZE"
        :shiny="shiny"
        priority
      />
      <v-btn
        :icon="mdiShimmer"
        size="small"
        :variant="shiny ? 'flat' : 'tonal'"
        :color="shiny ? 'secondary' : undefined"
        class="pokemon-hero__shiny"
        :aria-pressed="shiny ?? false"
        :aria-label="t('detail.showShiny')"
        :title="t('detail.shiny')"
        @click="emit('toggleShiny')"
      />
    </div>
    <v-card-item>
      <div class="d-flex align-start justify-space-between ga-2">
        <div>
          <div class="d-flex align-baseline flex-wrap ga-1">
            <DexNumber v-if="regional" :id="regional.number" :digits="3" />
            <!-- O número da espécie: uma forma (Raichu de Alola, id 10100) continua sendo o #0026. -->
            <DexNumber v-else :id="pokemon.speciesId" />
            <span v-if="regional" class="pokemon-hero__national text-label-small">
              {{ t('common.national') }} {{ nationalLabel }}
            </span>
          </div>
          <v-card-title tag="h2" class="text-headline-small pa-0">{{ name }}</v-card-title>
          <v-card-subtitle v-if="genus" class="pa-0">{{ genus }}</v-card-subtitle>
          <p v-if="regional" class="text-body-small opacity-70 mt-1 mb-0">
            {{ t('detail.dexOf', { dex: regional.dexLabel, game: regional.gameTitle }) }}
          </p>
          <p
            v-if="exclusiveTo"
            class="pokemon-hero__exclusive text-body-small mt-1 mb-0 d-flex align-center ga-1"
          >
            <v-icon :icon="mdiStarFourPoints" size="14" />
            {{ t('detail.exclusiveTo', { version: exclusiveTo }) }}
          </p>
        </div>
        <div class="d-flex flex-column align-center ga-2">
          <CryButton v-if="showCry" :playing="cryPlaying" @play="emit('playCry')" />
        </div>
      </div>
    </v-card-item>
    <v-card-text class="d-flex flex-wrap ga-1 pt-0">
      <TypeChip v-for="type in pokemon.types" :key="type" :type="type" />
    </v-card-text>
    <!--
      Ações sobre este Pokémon, com texto (antes eram ícones soltos no cabeçalho e no artwork).
      Rótulo fixo + aria-pressed, como um filter chip: o estado é o preenchimento e o ícone.
    -->
    <div class="pokemon-hero__actions" role="group" :aria-label="t('detail.actions')">
      <v-btn
        v-if="caught !== undefined"
        :prepend-icon="caught ? mdiCheck : mdiPokeball"
        :variant="caught ? 'flat' : 'tonal'"
        :color="caught ? 'primary' : undefined"
        :class="{ 'bg-primary-safe': caught }"
        class="text-none"
        :aria-pressed="caught"
        :title="caughtTitle"
        @click="onCaught"
      >
        {{ t('catch.caught') }}
      </v-btn>
      <v-btn
        v-if="inTeam !== undefined"
        :prepend-icon="inTeam ? mdiCheck : mdiSwordCross"
        :variant="inTeam ? 'flat' : 'tonal'"
        :color="inTeam ? 'primary' : undefined"
        :class="{ 'bg-primary-safe': inTeam }"
        class="text-none"
        :aria-pressed="inTeam"
        :title="teamTitle"
        @click="onTeam"
      >
        {{ t('team.inTeam') }}
      </v-btn>
      <v-btn
        :icon="favorite ? mdiHeart : mdiHeartOutline"
        :variant="favorite ? 'flat' : 'tonal'"
        :color="favorite ? 'primary' : undefined"
        :class="{ 'bg-primary-safe': favorite }"
        size="40"
        :aria-pressed="favorite ?? false"
        :aria-label="t('favorites.toggle', { name })"
        :title="t('favorites.title')"
        @click="onFavorite"
      />
    </div>
  </v-card>
</template>

<style scoped>
.pokemon-hero {
  overflow: hidden;
}

.pokemon-hero__national {
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
}

.pokemon-hero__shiny {
  position: absolute;
  top: 12px;
  right: 12px;
}

.pokemon-hero__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 0 16px 16px;
}

.pokemon-hero__exclusive {
  color: rgb(var(--v-theme-secondary));
  font-weight: 600;
}

.pokemon-hero__art {
  position: relative;
  background: radial-gradient(
    circle at 50% 40%,
    color-mix(in srgb, var(--accent) 45%, rgb(var(--v-theme-surface))),
    color-mix(in srgb, var(--accent) 18%, rgb(var(--v-theme-surface))) 70%
  );
}
</style>
