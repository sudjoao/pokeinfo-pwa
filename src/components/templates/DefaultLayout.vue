<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { AUTHOR, AUTHOR_URL, POKEAPI_URL } from '@/data/credits'
import AppHeader from '@/components/organisms/AppHeader.vue'
import { usePageFocus } from '@/composables/usePageFocus'

defineProps<{
  extensionHeight?: number
  /** No celular, a linha do título some ao rolar para baixo (ver AppHeader). */
  collapsibleHeader?: boolean
}>()

const { t } = useI18n()

usePageFocus(useTemplateRef<HTMLElement>('root'))
</script>

<template>
  <!--
    Raiz única (display: contents, não afeta o layout) para que o <Transition> de página em
    App.vue consiga animar: um componente com múltiplas raízes (Fragment) não é animável.
  -->
  <div ref="root" class="default-layout-root">
    <AppHeader
      title="PokeInfo"
      :extension-height="extensionHeight"
      :collapsible="collapsibleHeader"
    >
      <template v-if="$slots.title" #title>
        <slot name="title" />
      </template>
      <template v-if="$slots.actions" #actions>
        <slot name="actions" />
      </template>
      <template v-if="$slots.header" #extension>
        <slot name="header" />
      </template>
    </AppHeader>

    <v-main id="main-content" class="default-layout" tabindex="-1">
      <v-container class="default-layout__content" max-width="1280">
        <slot />
        <footer class="default-layout__footer text-body-small text-center opacity-70 pt-6">
          <i18n-t keypath="about.madeBy" tag="span">
            <template #author>
              <a :href="AUTHOR_URL" target="_blank" rel="noopener">{{ AUTHOR }}</a>
            </template>
          </i18n-t>
          ·
          <a :href="POKEAPI_URL" target="_blank" rel="noopener">{{ t('about.data') }}</a>
        </footer>
      </v-container>
    </v-main>
  </div>
</template>

<style scoped>
.default-layout-root {
  display: contents;
}

.default-layout__footer a {
  color: inherit;
}

.default-layout__content {
  padding-bottom: calc(16px + var(--safe-bottom));
  padding-left: calc(16px + var(--safe-left));
  padding-right: calc(16px + var(--safe-right));
}
</style>
