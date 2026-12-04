<script setup lang="ts">
import { mdiChevronDown, mdiGamepadVariant } from '@mdi/js'
import { useI18n } from 'vue-i18n'

/**
 * Jogo atual na linha do título da Home (no lugar do nome do app): é o contexto de tudo abaixo
 * (Pokédex, captura, time, rotas), e na linha de chips ele empurrava os filtros para fora da tela.
 */
defineProps<{
  /** Título do jogo; null = todos os jogos (Pokédex Nacional). */
  label: string | null
}>()

const emit = defineEmits<{ click: [] }>()

const { t } = useI18n()
</script>

<template>
  <v-btn
    variant="text"
    class="game-switcher text-none px-2"
    :prepend-icon="mdiGamepadVariant"
    :append-icon="mdiChevronDown"
    aria-haspopup="dialog"
    :aria-label="t('gameSwitcher.label', { game: label ?? t('home.allGames') })"
    @click="emit('click')"
  >
    <span class="game-switcher__text text-truncate">{{ label ?? t('home.allGames') }}</span>
  </v-btn>
</template>

<style scoped>
.game-switcher {
  max-width: 100%;
  min-width: 0;
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: 0;
}

/* O conteúdo do v-btn não encolhe sozinho: sem isto, um título longo empurra os ícones da direita. */
.game-switcher :deep(.v-btn__content) {
  min-width: 0;
  flex: 0 1 auto;
}

.game-switcher__text {
  display: block;
  min-width: 0;
}
</style>
