<script setup lang="ts">
import {
  mdiArrowDownBold,
  mdiArrowUpBold,
  mdiCheckBold,
  mdiCloseThick,
  mdiSwapHorizontalBold,
} from '@mdi/js'
import { useI18n } from 'vue-i18n'
import { useOverlayFocusReturn } from '@/composables/useOverlayFocusReturn'

/** "Como jogar" do Pokémon do dia: as regras e a legenda das cores e setas das células. */
defineProps<{
  maxGuesses: number
  cryAfter: number
  silhouetteAfter: number
}>()

const open = defineModel<boolean>({ default: false })
useOverlayFocusReturn(open)

const { t } = useI18n()

const LEGEND = [
  { cell: 'right', icon: mdiCheckBold, key: 'daily.help.right' },
  { cell: 'close', icon: mdiSwapHorizontalBold, key: 'daily.help.swapped' },
  { cell: 'off', icon: mdiCloseThick, key: 'daily.help.wrong' },
  { cell: 'off', icon: mdiArrowUpBold, key: 'daily.help.higher' },
  { cell: 'off', icon: mdiArrowDownBold, key: 'daily.help.lower' },
] as const
</script>

<template>
  <v-bottom-sheet v-model="open" inset :aria-label="t('daily.help.title')">
    <v-card rounded="t-xl" class="daily-help">
      <v-card-title tag="h2" class="text-title-large pt-4">{{
        t('daily.help.title')
      }}</v-card-title>
      <v-card-text class="pt-1">
        <p class="text-body-medium">{{ t('daily.intro', { n: maxGuesses }) }}</p>
        <ul class="daily-help__legend">
          <li v-for="item in LEGEND" :key="item.key" class="d-flex align-center ga-3">
            <span
              class="daily-help__cell"
              :class="`daily-help__cell--${item.cell}`"
              aria-hidden="true"
            >
              <v-icon :icon="item.icon" size="16" />
            </span>
            <span class="text-body-medium">{{ t(item.key) }}</span>
          </li>
        </ul>
        <p class="text-body-small opacity-70 mt-4 mb-0">
          {{ t('daily.help.hints', { cry: cryAfter, silhouette: silhouetteAfter }) }}
        </p>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn color="primary" variant="flat" class="bg-primary-safe" @click="open = false">
          {{ t('common.done') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-bottom-sheet>
</template>

<style scoped>
.daily-help {
  max-height: 90dvh;
  overflow-y: auto;
}

.daily-help__legend {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0;
  margin: 0;
  list-style: none;
}

.daily-help__cell {
  display: inline-flex;
  flex: 0 0 36px;
  align-items: center;
  justify-content: center;
  height: 32px;
  border: 1px solid transparent;
  border-radius: 8px;
}

.daily-help__cell--right {
  background: rgba(34, 197, 94, 0.18);
  border-color: rgba(34, 197, 94, 0.6);
}

.daily-help__cell--close {
  background: rgba(234, 179, 8, 0.18);
  border-color: rgba(234, 179, 8, 0.6);
}

.daily-help__cell--off {
  background: rgba(var(--v-theme-on-surface), 0.05);
  border-color: rgba(var(--v-border-color), var(--v-border-opacity));
}
</style>
