<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useOverlayFocusReturn } from '@/composables/useOverlayFocusReturn'

/**
 * Modificadores de Velocidade (Choice Scarf, Tailwind, paralisia e estágio), num sheet aberto pela
 * chip "Modificadores": antes ocupavam metade da tela acima da lista.
 */
defineProps<{
  /** Quanto a paralisia tira, pela geração do jogo ("¼" até a 6ª, "½" depois). */
  paralysisFactor: string
}>()

const emit = defineEmits<{ reset: [] }>()

const open = defineModel<boolean>({ default: false })
const scarf = defineModel<boolean>('scarf', { required: true })
const tailwind = defineModel<boolean>('tailwind', { required: true })
const paralysis = defineModel<boolean>('paralysis', { required: true })
const stage = defineModel<number>('stage', { required: true })
useOverlayFocusReturn(open)

const { t } = useI18n()
</script>

<template>
  <v-bottom-sheet v-model="open" inset :aria-label="t('speed.modifiers')">
    <v-card rounded="t-xl">
      <v-card-title tag="h2" class="text-title-large pt-4">{{ t('speed.modifiers') }}</v-card-title>
      <v-card-text class="d-flex flex-column pt-1">
        <v-switch
          v-model="scarf"
          :label="t('speed.scarf')"
          color="primary"
          density="comfortable"
          inset
          hide-details
        />
        <v-switch
          v-model="tailwind"
          :label="t('speed.tailwind')"
          color="primary"
          density="comfortable"
          inset
          hide-details
        />
        <v-switch
          v-model="paralysis"
          :label="t('speed.paralysis', { n: paralysisFactor })"
          color="primary"
          density="comfortable"
          inset
          hide-details
        />
        <div class="d-flex align-center ga-2 mt-2">
          <v-btn
            icon="$minus"
            size="small"
            variant="tonal"
            :disabled="stage <= -6"
            :aria-label="t('speed.stageDown')"
            @click="stage--"
          />
          <span class="text-body-large speed-modifiers__stage" aria-live="polite">
            {{ t('speed.stage', { n: stage > 0 ? `+${stage}` : stage }) }}
          </span>
          <v-btn
            icon="$plus"
            size="small"
            variant="tonal"
            :disabled="stage >= 6"
            :aria-label="t('speed.stageUp')"
            @click="stage++"
          />
        </div>
      </v-card-text>
      <v-card-actions>
        <v-btn variant="text" @click="emit('reset')">{{ t('common.clear') }}</v-btn>
        <v-spacer />
        <v-btn color="primary" variant="flat" class="bg-primary-safe" @click="open = false">
          {{ t('common.done') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-bottom-sheet>
</template>

<style scoped>
.speed-modifiers__stage {
  min-width: 96px;
  text-align: center;
}
</style>
