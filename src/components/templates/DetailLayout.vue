<script setup lang="ts">
import { toRef, useTemplateRef } from 'vue'
import AppHeader from '@/components/organisms/AppHeader.vue'
import { usePageFocus } from '@/composables/usePageFocus'

const props = withDefaults(
  defineProps<{
    title: string
    /** Altura da extensão do cabeçalho (px), quando o slot `header` é usado. */
    extensionHeight?: number
    /**
     * Falso enquanto o conteúdo carrega: o foco só vai ao h1 quando o título já é o definitivo
     * (senão o leitor anuncia "PokeInfo" e não percebe a troca para o nome do Pokémon).
     */
    ready?: boolean
    /** Esconde o título do cabeçalho só na tela (ver AppHeader). */
    titleHidden?: boolean
  }>(),
  { ready: true },
)

const emit = defineEmits<{ back: [] }>()

usePageFocus(
  useTemplateRef<HTMLElement>('root'),
  toRef(() => props.ready),
)
</script>

<template>
  <!--
    Raiz única (display: contents, não afeta o layout) para que o <Transition> de página em
    App.vue consiga animar: um componente com múltiplas raízes (Fragment) não é animável.
  -->
  <div ref="root" class="detail-layout-root">
    <AppHeader
      :title="title"
      back
      :title-hidden="titleHidden"
      :extension-height="extensionHeight"
      @back="emit('back')"
    >
      <template v-if="$slots.actions" #actions>
        <slot name="actions" />
      </template>
      <template v-if="$slots.header" #extension>
        <slot name="header" />
      </template>
    </AppHeader>

    <v-main id="main-content" class="detail-layout" tabindex="-1">
      <v-container class="detail-layout__content" max-width="1280">
        <slot />
      </v-container>
    </v-main>
  </div>
</template>

<style scoped>
.detail-layout-root {
  display: contents;
}

.detail-layout__content {
  padding-bottom: calc(16px + var(--safe-bottom));
  padding-left: calc(16px + var(--safe-left));
  padding-right: calc(16px + var(--safe-right));
}
</style>
