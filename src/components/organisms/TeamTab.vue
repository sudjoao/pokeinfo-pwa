<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useDisplay } from 'vuetify'
import type { Game, GameDex } from '@/data/games'
import { gameContextQuery } from '@/utils/games'
import { useTeam } from '@/composables/useTeam'
import { useTeamActions } from '@/composables/useTeamActions'
import { useOverlayFocusReturn } from '@/composables/useOverlayFocusReturn'
import TeamPanel from '@/components/organisms/TeamPanel.vue'
import TeamTray from '@/components/organisms/TeamTray.vue'
import TeamOverlays from '@/components/organisms/TeamOverlays.vue'

/**
 * Aba "Time" da Home: o montador de time do jogo selecionado. A lista (com a busca e os filtros do
 * cabeçalho) vem da Home pelo slot, que recebe os ids do time e o `toggle`: tocar num Pokémon entra
 * ou sai do time. No desktop o time e a análise ficam num painel fixo ao lado; no celular, numa
 * bandeja no rodapé (com o resumo das fraquezas) que abre um sheet.
 */
const props = defineProps<{
  game: Game | null
  dex: GameDex | null
  /** Lista atual da Home (busca e filtros): de onde saem as sugestões. */
  candidates: readonly { id: number; name: string }[]
}>()

defineSlots<{
  default(props: { teamIds: ReadonlySet<number>; toggle: (id: number) => void }): unknown
}>()

const { t } = useI18n()
const route = useRoute()
/** Desktop (≥ 960 px): painel lateral fixo. Abaixo disso: bandeja no rodapé + sheet. */
const { mdAndUp } = useDisplay()

const team = useTeam(() => props.game)

const contextQuery = computed(() =>
  gameContextQuery(props.game && props.dex ? { game: props.game, dex: props.dex } : null),
)

const actions = useTeamActions(team, {
  game: () => props.game,
  context: () => contextQuery.value,
  candidates: () => props.candidates,
})

const teamOpen = ref(false)
useOverlayFocusReturn(teamOpen)

// Link compartilhado (`?team=`, o antigo `/team` redireciona para cá): o time dele vira o salvo do
// jogo, com desfazer se havia outro. A Home fica em KeepAlive: um link aberto com ela viva passa
// pelo watch (o jogo e os filtros da URL já são relidos pelo composable da lista).
function takeTeamFromLink(): void {
  const previous = team.takeFromLink()
  if (previous) actions.offerUndo(t('team.fromLink'), previous)
}
takeTeamFromLink()
watch(
  () => route.query.team,
  () => {
    if (route.name === 'home') takeTeamFromLink()
  },
)

/**
 * Vaga vazia tocada: no celular fecha o sheet para a pessoa escolher na lista; no desktop (painel ao
 * lado da lista) leva o foco à busca do cabeçalho.
 */
function onAddSlot(): void {
  if (teamOpen.value) {
    teamOpen.value = false
    return
  }
  document.querySelector<HTMLInputElement>('.app-header input[type="search"]')?.focus()
}

const savedText = computed(() =>
  props.game ? t('team.savedFor', { game: props.game.title }) : t('team.savedNational'),
)
</script>

<template>
  <v-row class="team-tab" :class="{ 'team-tab--tray': !mdAndUp }">
    <v-col cols="12" md="8">
      <slot :team-ids="actions.teamIds.value" :toggle="actions.toggle" />
    </v-col>

    <!-- Desktop: o time e a análise acompanham a rolagem num painel fixo. -->
    <v-col v-if="mdAndUp" cols="12" md="4">
      <div class="team-tab__panel">
        <TeamPanel
          :members="team.members.value"
          :defense="team.defense.value"
          :threats="team.threats.value"
          :coverage="team.coverage.value"
          :gaps="team.gaps.value"
          :suggestions="actions.suggestions.value"
          :note="savedText"
          @select="actions.openMember"
          @remove="actions.removeMember"
          @add="onAddSlot"
          @clear="actions.clearTeam"
          @add-suggestion="actions.toggle"
          @export-showdown="actions.copyShowdown"
          @import-showdown="actions.importOpen.value = true"
          @share="actions.shareTeam"
          @share-image="actions.openShareImage"
        />
      </div>
    </v-col>
  </v-row>

  <!-- Celular: bandeja fixa no rodapé; o time completo e a análise abrem num sheet. -->
  <template v-if="!mdAndUp">
    <TeamTray :members="team.members.value" :threats="team.threats.value" @open="teamOpen = true" />
    <v-bottom-sheet v-model="teamOpen" :aria-label="t('team.heading')">
      <v-card class="team-tab__sheet" rounded="t-xl">
        <v-card-text class="team-tab__sheet-body">
          <TeamPanel
            :members="team.members.value"
            :defense="team.defense.value"
            :threats="team.threats.value"
            :coverage="team.coverage.value"
            :gaps="team.gaps.value"
            :suggestions="actions.suggestions.value"
            :note="savedText"
            @select="actions.openMember"
            @remove="actions.removeMember"
            @add="onAddSlot"
            @clear="actions.clearTeam"
            @add-suggestion="actions.toggle"
            @export-showdown="actions.copyShowdown"
            @import-showdown="actions.importOpen.value = true"
            @share="actions.shareTeam"
            @share-image="actions.openShareImage"
          />
        </v-card-text>
        <v-card-actions class="team-tab__sheet-actions">
          <v-spacer />
          <v-btn color="primary" variant="flat" @click="teamOpen = false">
            {{ t('team.close') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-bottom-sheet>
  </template>

  <TeamOverlays :actions="actions" />
</template>

<style scoped>
/* Espaço para a bandeja fixa não cobrir a última linha de cards. */
.team-tab--tray {
  padding-bottom: calc(96px + var(--safe-bottom));
}

/* Painel que acompanha a rolagem no desktop; rola por dentro quando a análise é maior que a tela. */
.team-tab__panel {
  position: sticky;
  top: calc(var(--v-layout-top, 0px) + var(--safe-top) + 56px);
  max-height: calc(100dvh - var(--v-layout-top, 0px) - var(--safe-top) - 72px);
  overflow-y: auto;
  padding: 2px;
}

.team-tab__sheet {
  display: flex;
  flex-direction: column;
  max-height: 90dvh;
}

.team-tab__sheet-body {
  overflow-y: auto;
  padding-top: 20px;
}

.team-tab__sheet-actions {
  padding-bottom: calc(8px + var(--safe-bottom));
}
</style>
