<script setup lang="ts">
import { computed } from 'vue'
import { mdiChevronUp } from '@mdi/js'
import { useI18n } from 'vue-i18n'
import { TEAM_SIZE, type TeamMember } from '@/composables/useTeam'
import type { DefenseRow } from '@/utils/typeChart'
import { TYPE_COLORS } from '@/utils/pokemon'
import PokemonAvatar from '@/components/atoms/PokemonAvatar.vue'
import TypeChip from '@/components/atoms/TypeChip.vue'

/**
 * Bandeja fixa no rodapé (celular): os 6 slots em miniatura sempre à vista enquanto a lista rola.
 * Tocar abre o sheet com o time completo e a análise; remover fica lá, longe de toques acidentais.
 */
const props = defineProps<{
  members: readonly TeamMember[]
  /** Fraquezas do time (a análise completa fica no sheet): as 3 primeiras aparecem aqui. */
  threats: readonly DefenseRow[]
}>()

const emit = defineEmits<{ open: [] }>()

const { t } = useI18n()

const slots = computed<(TeamMember | null)[]>(() =>
  Array.from({ length: TEAM_SIZE }, (_, i) => props.members[i] ?? null),
)

/** Curto de propósito: ao lado dos 6 slots sobra pouco espaço num celular. */
const label = computed(() =>
  props.members.length
    ? t('team.count', { n: props.members.length, max: TEAM_SIZE })
    : t('team.trayEmpty'),
)

/** Com 2 ou mais membros a análise já diz algo; com 1, "sem fraquezas" enganaria. */
const showSummary = computed(() => props.members.length >= 2)
const topThreats = computed(() => props.threats.slice(0, 3))
</script>

<template>
  <!-- O nome acessível inclui o texto visível ("3 de 6"), como pede o critério 2.5.3. -->
  <button type="button" class="team-tray" aria-haspopup="dialog" @click="emit('open')">
    <div class="team-tray__inner d-flex align-center ga-3">
      <!-- Slot preenchido entra com um "pop": o retorno de que o card tocado lá em cima foi para o time. -->
      <TransitionGroup
        tag="div"
        name="tray-slot"
        class="team-tray__slots d-flex"
        aria-hidden="true"
      >
        <span
          v-for="(member, i) in slots"
          :key="member?.id ?? `empty-${i}`"
          class="team-tray__slot"
          :class="{ 'team-tray__slot--empty': !member }"
          :style="member ? { '--accent': TYPE_COLORS[member.types[0] ?? 'unknown'] } : undefined"
        >
          <PokemonAvatar v-if="member" :id="member.id" :name="member.name" :size="32" />
        </span>
      </TransitionGroup>
      <span class="team-tray__label text-label-large flex-grow-1">
        <span class="d-sr-only">{{ t('team.open') }}: </span>{{ label }}
      </span>
      <v-icon :icon="mdiChevronUp" />
    </div>
    <!-- Resumo da análise: dá para escolher olhando as fraquezas, sem abrir o sheet a cada toque. -->
    <div
      v-if="showSummary"
      class="team-tray__summary team-tray__inner d-flex align-center flex-wrap ga-1 mt-2 text-label-medium"
    >
      <template v-if="topThreats.length">
        <span>{{ t('team.trayWeak') }}</span>
        <TypeChip v-for="row in topThreats" :key="row.type" :type="row.type" size="x-small" />
        <span v-if="threats.length > topThreats.length">
          {{ t('team.trayMore', { n: threats.length - topThreats.length }) }}
        </span>
      </template>
      <span v-else>{{ t('team.trayNoWeak') }}</span>
    </div>
  </button>
</template>

<style scoped>
.team-tray {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1005;
  width: 100%;
  padding: 8px calc(16px + var(--safe-right)) calc(8px + var(--safe-bottom))
    calc(16px + var(--safe-left));
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.08);
  text-align: start;
  cursor: pointer;
}

.team-tray__inner {
  max-width: 1280px;
  margin: 0 auto;
}

.team-tray__slots {
  gap: 6px;
}

.team-tray__slot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--accent, transparent) 30%, rgb(var(--v-theme-surface)));
  box-shadow: 0 0 0 2px var(--accent, transparent);
}

.team-tray__slot :deep(.pokemon-avatar) {
  background: transparent;
}

.team-tray__slot--empty {
  border: 2px dashed rgba(var(--v-border-color), 0.5);
  box-shadow: none;
}

.team-tray__label {
  min-width: 0;
  /* Até duas linhas ("Monte seu / time"): truncado virava "3 d…". */
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  line-height: 1.2;
}

/* Em telas muito estreitas o rótulo cede espaço para os 6 slots. */
@media (max-width: 380px) {
  .team-tray__label {
    display: none;
  }
}

.tray-slot-enter-active {
  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.tray-slot-enter-from:not(.team-tray__slot--empty) {
  transform: scale(0.4);
}

/* O slot que sai é trocado na hora pelo vazio (com animação, os dois ocupariam espaço juntos). */
.tray-slot-leave-active {
  display: none;
}

@media (prefers-reduced-motion: reduce) {
  .tray-slot-enter-active {
    transition: none;
  }
}
</style>
