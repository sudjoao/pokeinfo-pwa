<script setup lang="ts">
import { computed } from 'vue'
import { mdiArrowLeft, mdiMenu } from '@mdi/js'
import { useDisplay } from 'vuetify'
import { useCollapsingHeader } from '@/composables/useCollapsingHeader'
import { useAppMenu } from '@/composables/useAppMenu'
import SoundToggle from '@/components/molecules/SoundToggle.vue'
import AccountButton from '@/components/molecules/AccountButton.vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  title: string
  /** Mostra um botão de voltar no lugar do ícone do app. */
  back?: boolean
  /** Altura da extensão (px); precisa bater com o conteúdo para o v-main compensar. */
  extensionHeight?: number
  /**
   * No celular, a linha do título some ao rolar para baixo (a extensão, com a busca e os filtros,
   * fica) e volta ao rolar para cima.
   */
  collapsible?: boolean
  /**
   * Esconde o título só na tela (o h1 continua para o leitor de tela e para o foco): na ficha, o
   * nome já está no hero logo abaixo e só aparece aqui quando o hero sai da tela.
   */
  titleHidden?: boolean
}>()

const emit = defineEmits<{ back: [] }>()

const { t } = useI18n()
const { drawer } = useAppMenu()

const { mdAndUp } = useDisplay()
const collapsed = useCollapsingHeader(computed(() => props.collapsible && !mdAndUp.value))

/** Quem navega por teclado e chega aos botões do título precisa vê-los. */
function onFocusIn(): void {
  collapsed.value = false
}
</script>

<template>
  <v-app-bar
    color="primary"
    flat
    class="app-header"
    :class="{ 'app-header--collapsible': collapsible, 'app-header--collapsed': collapsed }"
    :extension-height="extensionHeight ?? 48"
    @focusin="onFocusIn"
  >
    <template #prepend>
      <v-btn
        v-if="back"
        :icon="mdiArrowLeft"
        :aria-label="t('common.back')"
        @click="emit('back')"
      />
      <v-btn
        v-else
        :icon="mdiMenu"
        :aria-label="t('menu.open')"
        aria-haspopup="dialog"
        @click="drawer = true"
      />
    </template>
    <v-app-bar-title
      v-if="!$slots.title"
      tag="h1"
      tabindex="-1"
      class="app-header__title font-weight-bold"
      :class="{ 'app-header__title--hidden': titleHidden }"
    >
      {{ title }}
    </v-app-bar-title>
    <!-- Com conteúdo próprio (o seletor de jogo da Home), o h1 continua lá para o leitor de tela. -->
    <template v-else>
      <h1 class="d-sr-only" tabindex="-1">{{ title }}</h1>
      <div class="app-header__title-slot">
        <slot name="title" />
      </div>
    </template>
    <template #append>
      <slot name="actions" />
      <SoundToggle />
      <!-- Só nas telas principais (com menu): nas de voltar, o título precisa do espaço. -->
      <AccountButton v-if="!back" />
    </template>
    <template v-if="$slots.extension" #extension>
      <div class="app-header__extension w-100 px-4 pb-3">
        <slot name="extension" />
      </div>
    </template>
  </v-app-bar>
</template>

<style scoped>
.app-header {
  padding-top: var(--safe-top);
  /* Na horizontal, o notch fica do lado: menu/voltar e a busca não podem ir para baixo dele. */
  padding-inline: var(--safe-left) var(--safe-right);
}

.app-header__title {
  margin-block: 0;
  transition: opacity 0.15s ease;
}

/* Com foco (o h1 recebe o foco ao abrir a tela), aparece: o contorno do foco não pode ficar no vazio. */
.app-header__title--hidden:not(:focus-visible) {
  opacity: 0;
}

.app-header__title-slot {
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  margin-inline-start: 4px;
}

/*
 * Linha do título escondida: o cabeçalho inteiro sobe a altura dela (com `translate`, que soma ao
 * `transform` que o Vuetify põe inline) e ela some, para não aparecer embaixo da barra de status do
 * iPhone (o fundo vermelho do padding da área segura continua lá).
 */
.app-header--collapsible {
  transition: translate 0.2s ease;
}

.app-header--collapsible :deep(.v-toolbar__content) {
  transition: opacity 0.15s ease;
}

.app-header--collapsed {
  translate: 0 -64px;
}

.app-header--collapsed :deep(.v-toolbar__content) {
  opacity: 0;
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .app-header__title,
  .app-header--collapsible,
  .app-header--collapsible :deep(.v-toolbar__content) {
    transition: none;
  }
}

.app-header__extension {
  max-width: 1280px;
  margin: 0 auto;
}
</style>
