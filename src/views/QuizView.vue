<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useTemplateRef,
  watch,
} from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { mdiCheck, mdiClose, mdiFire, mdiOpenInNew, mdiTrophyOutline, mdiVolumeHigh } from '@mdi/js'
import { usePokedexStore } from '@/stores/pokedex'
import { useCry } from '@/composables/useCry'
import { useShortcut } from '@/composables/useShortcut'
import { usePokemonData } from '@/composables/usePokemonData'
import { useMountOnOpen } from '@/composables/useMountOnOpen'
import { formatPokemonName, preloadArtwork } from '@/utils/pokemon'
import { readStorage, writeStorage } from '@/utils/storage'
import type { PokemonIndexEntry } from '@/types/pokemon'
import DetailLayout from '@/components/templates/DetailLayout.vue'
import PokemonArtwork from '@/components/atoms/PokemonArtwork.vue'
import EmptyState from '@/components/molecules/EmptyState.vue'
import GenerationFilterChip from '@/components/molecules/GenerationFilterChip.vue'

const GenerationPickerSheet = defineAsyncComponent(
  () => import('@/components/organisms/GenerationPickerSheet.vue'),
)

const BEST_KEY = 'pokeinfo:quiz-best:v1'
/** Só espécies (formas padrão): as formas alternativas confundem o "quem é". */
const LAST_SPECIES = 1025

const router = useRouter()
const { t } = useI18n()
const store = usePokedexStore()
const pokemonData = usePokemonData()
const cry = useCry()

onMounted(() => {
  pokemonData.load().catch(() => {})
})

/** Gerações do sorteio (vazio = todas); a escolha e a sequência atual voltam na próxima visita. */
const GENERATIONS_KEY = 'pokeinfo:quiz-gens:v1'
const STREAK_KEY = 'pokeinfo:quiz-streak:v1'
const generations = ref<number[]>(
  (readStorage<unknown[]>(GENERATIONS_KEY) ?? []).filter((value): value is number =>
    Number.isInteger(value),
  ),
)
watch(generations, (value) => writeStorage(GENERATIONS_KEY, value))

const generationsOpen = ref(false)
const generationsMounted = useMountOnOpen(generationsOpen)

function toggleGeneration(gen: number): void {
  generations.value = generations.value.includes(gen)
    ? generations.value.filter((value) => value !== gen)
    : [...generations.value, gen].sort((a, b) => a - b)
}

/** Quantas espécies estrearam em cada geração (o sheet mostra o tamanho do sorteio). */
const generationCounts = computed<Record<number, number> | null>(() => {
  const rows = pokemonData.table.value?.rows
  if (!rows) return null
  const counts: Record<number, number> = {}
  for (const entry of store.index) {
    const gen = entry.id <= LAST_SPECIES ? rows[entry.id]?.[8] : undefined
    if (typeof gen === 'number') counts[gen] = (counts[gen] ?? 0) + 1
  }
  return counts
})

/**
 * Avançar sozinho depois de um acerto (no erro fica parado, para ver a resposta). Dá para desligar:
 * quem lê com calma ou usa leitor de tela pode preferir o botão.
 */
const AUTO_KEY = 'pokeinfo:quiz-auto:v1'
const AUTO_DELAY = 1500
const autoAdvance = ref(readStorage<boolean>(AUTO_KEY) ?? true)
watch(autoAdvance, (value) => writeStorage(AUTO_KEY, value))
let autoTimer: ReturnType<typeof setTimeout> | undefined
const advancing = ref(false)

function cancelAuto(): void {
  clearTimeout(autoTimer)
  advancing.value = false
}
watch(autoAdvance, (on) => {
  if (!on) cancelAuto()
})
onBeforeUnmount(cancelAuto)

const pool = computed<PokemonIndexEntry[]>(() => {
  const rows = pokemonData.table.value?.rows
  return store.index.filter(
    (entry) =>
      entry.id <= LAST_SPECIES &&
      (!generations.value.length || (rows && generations.value.includes(rows[entry.id]?.[8] ?? 0))),
  )
})

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(Math.random() * list.length)]!
}

const answer = ref<PokemonIndexEntry | null>(null)
const choices = ref<PokemonIndexEntry[]>([])
const guess = ref<number | null>(null)
const revealed = computed(() => guess.value !== null)
const streak = ref(readStorage<number>(STREAK_KEY) ?? 0)
watch(streak, (value) => writeStorage(STREAK_KEY, value))
const best = ref(readStorage<number>(BEST_KEY) ?? 0)

/** Tamanho do artwork da pergunta (o mesmo do pré-carregamento do próximo). */
const ART_SIZE = 220
/** Próxima resposta, já sorteada: a imagem baixa durante a pergunta atual e "Próximo" é imediato. */
let upcoming: PokemonIndexEntry | null = null

function prepareUpcoming(list: readonly PokemonIndexEntry[], current: number): void {
  let candidate = pick(list)
  if (candidate.id === current && list.length > 1) candidate = pick(list)
  upcoming = candidate
  preloadArtwork(candidate.id, ART_SIZE)
}

function next(): void {
  const list = pool.value
  if (list.length < 4) return
  const target = upcoming && list.some((entry) => entry.id === upcoming!.id) ? upcoming : pick(list)
  const others = new Set<PokemonIndexEntry>()
  while (others.size < 3) {
    const candidate = pick(list)
    if (candidate.id !== target.id) others.add(candidate)
  }
  answer.value = target
  choices.value = [target, ...others].sort(() => Math.random() - 0.5)
  guess.value = null
  cancelAuto()
  prepareUpcoming(list, target.id)
}

function choose(entry: PokemonIndexEntry): void {
  if (revealed.value || !answer.value) return
  guess.value = entry.id
  // O grito toca dentro do toque (iOS); revela junto com a imagem.
  cry.play(answer.value.id)
  if (entry.id === answer.value.id) {
    streak.value++
    if (streak.value > best.value) {
      best.value = streak.value
      writeStorage(BEST_KEY, best.value)
    }
    if (autoAdvance.value) {
      advancing.value = true
      autoTimer = setTimeout(nextQuestion, AUTO_DELAY)
    }
  } else {
    streak.value = 0
  }
}

// "Próximo" some ao trocar de pergunta: o foco vai para a primeira alternativa nova.
const choicesEl = useTemplateRef<HTMLElement>('choicesEl')
function nextQuestion(): void {
  next()
  nextTick(() => choicesEl.value?.querySelector<HTMLElement>('button')?.focus())
}

// Teclado: 1–4 respondem e Enter vai para a próxima (fora de botões, onde o Enter já clica).
useShortcut(['1', '2', '3', '4', 'Enter'], (event) => {
  if (event.key === 'Enter') {
    if (!revealed.value || (event.target as Element).closest('button, a')) return
    // O foco vai para a 1ª alternativa nova: sem isso, o mesmo Enter já a escolheria (keypress).
    event.preventDefault()
    nextQuestion()
    return
  }
  const choice = choices.value[Number(event.key) - 1]
  if (choice && !revealed.value) choose(choice)
})

function hint(): void {
  if (answer.value) cry.listen(answer.value.id)
}

watch([() => store.index.length, generations, () => pokemonData.table.value], () => {
  upcoming = null
  if (!answer.value || !pool.value.some((entry) => entry.id === answer.value?.id)) next()
})

onMounted(next)

const correct = computed(() => revealed.value && guess.value === answer.value?.id)

function goBack(): void {
  if (window.history.state?.back) router.back()
  else router.push({ name: 'home' })
}
</script>

<template>
  <DetailLayout :title="t('quiz.title')" @back="goBack">
    <div class="quiz d-flex flex-column ga-4">
      <div class="d-flex">
        <GenerationFilterChip :generations="generations" on-page @click="generationsOpen = true" />
      </div>

      <v-card v-if="answer" class="quiz__card">
        <div class="quiz__art" :class="{ 'quiz__art--hidden': !revealed }">
          <div class="quiz__score text-label-large">
            <span class="quiz__score-item" :title="t('quiz.streak', { n: streak })">
              <v-icon :icon="mdiFire" size="18" aria-hidden="true" />
              <span aria-hidden="true">{{ streak }}</span>
              <span class="d-sr-only">{{ t('quiz.streak', { n: streak }) }}</span>
            </span>
            <span class="quiz__score-item" :title="t('quiz.best', { n: best })">
              <v-icon :icon="mdiTrophyOutline" size="18" aria-hidden="true" />
              <span aria-hidden="true">{{ best }}</span>
              <span class="d-sr-only">{{ t('quiz.best', { n: best }) }}</span>
            </span>
          </div>
          <PokemonArtwork
            :id="answer.id"
            :alt="revealed ? formatPokemonName(answer.name) : t('quiz.silhouette')"
            :size="ART_SIZE"
          />
        </div>
        <v-card-text class="d-flex flex-column ga-3">
          <p class="text-title-medium text-center mb-0" aria-live="polite">
            <template v-if="!revealed">{{ t('quiz.question') }}</template>
            <template v-else-if="correct">{{
              t('quiz.correct', { name: formatPokemonName(answer.name) })
            }}</template>
            <template v-else>{{
              t('quiz.wrong', { name: formatPokemonName(answer.name) })
            }}</template>
          </p>
          <div ref="choicesEl" class="quiz__choices">
            <v-btn
              v-for="(choice, index) in choices"
              :key="choice.id"
              size="large"
              class="text-none"
              :variant="
                revealed && (choice.id === answer.id || choice.id === guess) ? 'flat' : 'tonal'
              "
              :color="
                revealed
                  ? choice.id === answer.id
                    ? 'success'
                    : choice.id === guess
                      ? 'error'
                      : undefined
                  : undefined
              "
              :aria-disabled="revealed"
              :prepend-icon="
                revealed && choice.id === answer.id
                  ? mdiCheck
                  : revealed && choice.id === guess
                    ? mdiClose
                    : undefined
              "
              @click="choose(choice)"
            >
              <kbd class="quiz__key" aria-hidden="true">{{ index + 1 }}</kbd>
              {{ formatPokemonName(choice.name) }}
              <span v-if="revealed && choice.id === answer.id" class="d-sr-only">
                ({{ t('quiz.rightAnswer') }})
              </span>
              <span v-else-if="revealed && choice.id === guess" class="d-sr-only">
                ({{ t('quiz.yourAnswer') }})
              </span>
            </v-btn>
          </div>
          <v-btn
            v-if="revealed"
            color="primary"
            size="large"
            block
            class="bg-primary-safe quiz__next"
            @click="nextQuestion"
          >
            {{ t('quiz.next') }}
            <span v-if="advancing" class="quiz__next-progress" aria-hidden="true" />
          </v-btn>
          <div class="d-flex flex-wrap justify-space-between align-center ga-2">
            <v-btn
              v-if="!revealed && cry.supported"
              variant="text"
              :prepend-icon="mdiVolumeHigh"
              @click="hint"
            >
              {{ t('quiz.hint') }}
            </v-btn>
            <v-btn
              v-if="revealed"
              variant="text"
              :prepend-icon="mdiOpenInNew"
              :to="{ name: 'pokemon', params: { id: answer.id } }"
            >
              {{ t('quiz.open') }}
            </v-btn>
            <v-switch
              v-model="autoAdvance"
              :label="t('quiz.autoAdvance')"
              color="primary"
              density="compact"
              inset
              hide-details
              class="flex-grow-0 ms-auto"
            />
          </div>
        </v-card-text>
      </v-card>
      <EmptyState
        v-else-if="pokemonData.error.value && !pokemonData.table.value"
        variant="error"
        :title="t('error.loadTable')"
        :action-label="t('common.retry')"
        @action="pokemonData.load().catch(() => {})"
      />
      <v-skeleton-loader v-else aria-hidden="true" type="image, button@2" />
    </div>

    <GenerationPickerSheet
      v-if="generationsMounted"
      v-model="generationsOpen"
      :selected="generations"
      :counts="generationCounts"
      @toggle="toggleGeneration"
      @clear="generations = []"
    />
  </DetailLayout>
</template>

<style scoped>
.quiz {
  max-width: 560px;
  margin: 0 auto;
}

.quiz__art {
  position: relative;
  padding: 16px;
  background: radial-gradient(
    circle,
    rgb(var(--v-theme-surface)),
    color-mix(in srgb, rgb(var(--v-theme-primary)) 14%, rgb(var(--v-theme-surface)))
  );
}

/* Silhueta: a mesma imagem toda preta até a resposta. */
.quiz__art--hidden :deep(img) {
  filter: brightness(0);
}

/*
 * A resposta "acende" a silhueta. A transição fica só no estado revelado: na volta para a silhueta
 * (próxima pergunta) a troca é instantânea, senão o Pokémon novo apareceria colorido por um instante.
 */
.quiz__art:not(.quiz__art--hidden) :deep(img) {
  transition:
    filter 0.5s ease,
    opacity 0.3s ease,
    transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@media (prefers-reduced-motion: reduce) {
  .quiz__art:not(.quiz__art--hidden) :deep(img) {
    transition: none;
  }
}

:root .v-theme--dark .quiz__art--hidden :deep(img) {
  filter: brightness(0) invert(0.85);
}

/* Número do atalho, só onde há teclado (mouse/trackpad); no toque seria ruído. */
.quiz__key {
  display: none;
  margin-inline-end: 8px;
  padding: 0 6px;
  border: 1px solid currentColor;
  border-radius: 4px;
  font: inherit;
  font-size: 0.75rem;
  opacity: 0.7;
}

@media (hover: hover) and (pointer: fine) {
  .quiz__key {
    display: inline-block;
  }
}

/* Sequência e recorde sempre à vista, no canto da imagem. */
.quiz__score {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 1;
  display: flex;
  gap: 6px;
}

.quiz__score-item {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px 10px 2px 8px;
  border-radius: 999px;
  background: rgb(var(--v-theme-surface));
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
}

/* Avanço automático: a barra enche durante a espera; tocar no botão vai na hora. */
.quiz__next {
  position: relative;
  overflow: hidden;
}

.quiz__next-progress {
  position: absolute;
  left: 0;
  bottom: 0;
  height: 4px;
  width: 100%;
  background: rgba(255, 255, 255, 0.7);
  transform-origin: left;
  animation: quiz-advance 1.5s linear forwards;
}

@keyframes quiz-advance {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .quiz__next-progress {
    animation: none;
    transform: none;
  }
}

.quiz__choices {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
</style>
