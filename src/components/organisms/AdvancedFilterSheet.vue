<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { BATTLE_TYPES } from '@/data/typeChart'
import { CATEGORIES, type AdvancedFilters } from '@/utils/advancedFilters'
import { formatPokemonName } from '@/utils/pokemon'
import { useOverlayFocusReturn } from '@/composables/useOverlayFocusReturn'

const props = defineProps<{
  filters: AdvancedFilters
  /** [slug, nome em espanhol] de todas as habilidades; null enquanto a tabela não carregou. */
  abilities: readonly (readonly [string, string])[] | null
  /** Quantos Pokémon passam pelos filtros atuais (o botão de fechar mostra o número). */
  count?: number
  /** Só as megas na lista. */
  megaFilter: boolean
  /** Megas da Pokédex atual; zero esconde a opção (região sem megas). */
  megaCount: number
}>()

const open = defineModel<boolean>({ required: true })
useOverlayFocusReturn(open)

const emit = defineEmits<{ update: [filters: AdvancedFilters]; clear: []; toggleMega: [] }>()

const { t, locale } = useI18n()

function set<K extends keyof AdvancedFilters>(key: K, value: AdvancedFilters[K]): void {
  emit('update', { ...props.filters, [key]: value })
}

const typeItems = computed(() =>
  BATTLE_TYPES.map((type) => ({ value: type, title: t(`type.${type}`) })),
)

const abilityItems = computed(() =>
  (props.abilities ?? [])
    .map(([slug, es]) => ({
      value: slug,
      title: (locale.value === 'es' && es) || formatPokemonName(slug),
    }))
    .sort((a, b) => a.title.localeCompare(b.title)),
)

/**
 * O slider só aplica ao soltar: cada passo reiniciava a lista inteira (e um `replaceState` na URL,
 * que o Safari limita a ~100 por minuto). O rótulo acompanha o arrasto por esta cópia local.
 */
const minTotal = ref(props.filters.minTotal ?? 0)
watch(
  () => props.filters.minTotal,
  (value) => (minTotal.value = value ?? 0),
)

function applyMinTotal(value: number): void {
  if ((value > 0 ? value : null) !== props.filters.minTotal)
    set('minTotal', value > 0 ? value : null)
}
</script>

<template>
  <v-bottom-sheet v-model="open" scrollable inset :aria-label="t('filtersSheet.title')">
    <v-card rounded="t-xl" :title="t('filtersSheet.title')">
      <v-card-text class="advanced-sheet__body d-flex flex-column ga-4">
        <v-switch
          :model-value="filters.favorites"
          :label="t('filters.favorites')"
          color="primary"
          density="compact"
          hide-details
          @update:model-value="set('favorites', Boolean($event))"
        />

        <v-switch
          v-if="megaFilter || megaCount > 0"
          :model-value="megaFilter"
          :label="t('filtersSheet.megaOnly', { n: megaCount })"
          color="primary"
          density="compact"
          hide-details
          @update:model-value="emit('toggleMega')"
        />

        <fieldset class="advanced-sheet__group">
          <legend class="text-label-large mb-1">{{ t('filters.category') }}</legend>
          <v-chip-group
            :model-value="filters.categories"
            multiple
            column
            selected-class="text-primary-safe"
            @update:model-value="set('categories', $event)"
          >
            <v-chip
              v-for="cat in CATEGORIES"
              :key="cat"
              :value="cat"
              filter
              variant="outlined"
              role="button"
              :aria-pressed="filters.categories.includes(cat)"
            >
              {{ t(`filters.categories.${cat}`) }}
            </v-chip>
          </v-chip-group>
        </fieldset>

        <v-select
          :model-value="filters.weakTo"
          :items="typeItems"
          :label="t('filters.weakTo')"
          :hint="t('filters.weakToHint')"
          persistent-hint
          clearable
          density="compact"
          variant="outlined"
          @update:model-value="set('weakTo', $event ?? null)"
        />

        <v-autocomplete
          autocorrect="off"
          autocapitalize="off"
          spellcheck="false"
          :model-value="filters.ability"
          :items="abilityItems"
          :label="t('filters.ability')"
          :loading="!abilities"
          clearable
          density="compact"
          variant="outlined"
          hide-details
          @update:model-value="set('ability', $event ?? null)"
        />

        <div>
          <div id="advanced-min-total" class="text-label-large">
            {{ t('filters.minTotal', { n: minTotal }) }}
          </div>
          <v-slider
            v-model="minTotal"
            :min="0"
            :max="720"
            :step="10"
            color="primary"
            hide-details
            aria-labelledby="advanced-min-total"
            @end="applyMinTotal"
          />
        </div>
      </v-card-text>
      <v-card-actions>
        <v-btn @click="emit('clear')">{{ t('common.clear') }}</v-btn>
        <v-spacer />
        <v-btn color="primary" variant="flat" @click="open = false">
          {{ count === undefined ? t('common.done') : t('filters.show', count) }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-bottom-sheet>
</template>

<style scoped>
.advanced-sheet__body {
  max-height: 75dvh;
  /* Espaço para o rótulo flutuante do primeiro campo, que o contêiner rolável cortaria. */
  padding-top: 12px !important;
}

.advanced-sheet__group {
  border: 0;
  padding: 0;
  margin: 0;
}
</style>
