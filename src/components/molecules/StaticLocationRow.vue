<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Game } from '@/data/games'
import type { StaticLocationEntry } from '@/types/pokemon'
import { versionTitle } from '@/utils/encounters'
import { splitLocationLine } from '@/utils/staticLocations'

const props = defineProps<{
  /** Entrada da Bulbapedia (BDSP, Legends: Arceus, SV, Z-A): texto em inglês, sem nível nem chance. */
  entry: StaticLocationEntry
  /** Jogo da entrada, para nomear a versão do selo "Só Scarlet". */
  game: Game
}>()

const { t } = useI18n()

const lines = computed(() => props.entry.lines.map(splitLocationLine))
const onlyIn = computed(() =>
  props.entry.onlyIn ? versionTitle(props.game, props.entry.onlyIn) : null,
)
</script>

<template>
  <li class="location-row">
    <div v-if="onlyIn || entry.dlc || entry.unavailable" class="d-flex flex-wrap ga-1 mb-1">
      <v-chip v-if="entry.dlc" size="x-small" variant="tonal">
        {{ t('detail.locationsDlc', { name: entry.dlc }) }}
      </v-chip>
      <v-chip v-if="onlyIn" size="x-small" variant="outlined" class="text-primary-safe">
        {{ t('versionFilter.only', { version: onlyIn }) }}
      </v-chip>
      <v-chip v-if="entry.unavailable" size="x-small" variant="tonal">
        {{ t('detail.locationsNotWild') }}
      </v-chip>
    </div>
    <p v-for="(line, index) in lines" :key="index" class="text-body-medium mb-0">
      <span v-if="line.label" class="font-weight-medium">{{ line.label }}:</span>
      {{ line.text }}
    </p>
  </li>
</template>

<style scoped>
.location-row {
  list-style: none;
  padding: 8px 0;
}

.location-row + .location-row {
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.location-row p + p {
  margin-top: 4px;
}
</style>
