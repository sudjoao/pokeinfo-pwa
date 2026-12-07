<script setup lang="ts">
import {
  mdiAccountCircleOutline,
  mdiCellphoneArrowDown,
  mdiChevronRight,
  mdiCloudDownloadOutline,
  mdiDatabaseArrowDownOutline,
  mdiInformationOutline,
  mdiTranslate,
} from '@mdi/js'
import { useI18n } from 'vue-i18n'
import type { ThemePreference } from '@/composables/useThemePreference'
import type { InstallMode } from '@/composables/useInstallPrompt'
import { useOverlayFocusReturn } from '@/composables/useOverlayFocusReturn'

/**
 * "Ajustes": tudo o que não é navegação, num lugar só (antes ficava no fim do menu, que precisava
 * rolar). Tema e som mudam aqui mesmo; idioma, conta, backup, offline, instalar e sobre abrem a
 * sheet de cada um, fechando esta antes (duas sheets abertas confundem o foco e o leitor de tela).
 */
defineProps<{
  theme: ThemePreference
  /** Sons dos Pokémon: null esconde (navegador que não toca .ogg). */
  sound: { enabled: boolean } | null
  /** Nome do idioma atual, já no próprio idioma ("Português"). */
  languageLabel: string
  /** Conta Google: null esconde (build sem Supabase). `detail` é quem entrou ou o convite. */
  account: { detail: string } | null
  /** Como dá para instalar o app (null esconde: já instalado ou navegador sem suporte). */
  install?: InstallMode
}>()

const emit = defineEmits<{
  setTheme: [theme: ThemePreference]
  toggleSound: []
  openLanguage: []
  openAccount: []
  openBackup: []
  openOffline: []
  openAbout: []
  install: []
}>()

const open = defineModel<boolean>({ default: false })
useOverlayFocusReturn(open)

const { t } = useI18n()

/** Abre a sheet de um item fechando esta antes. */
function then(action: () => void): void {
  open.value = false
  action()
}
</script>

<template>
  <v-bottom-sheet v-model="open" inset :aria-label="t('settings.title')">
    <v-card class="settings-sheet" rounded="t-xl">
      <v-card-title tag="h2" class="text-title-large pt-4">{{ t('settings.title') }}</v-card-title>

      <v-card-text class="pt-1 pb-2">
        <div id="settings-theme-label" class="text-label-large mb-2">{{ t('menu.theme') }}</div>
        <v-btn-toggle
          :model-value="theme"
          mandatory
          divided
          density="compact"
          variant="outlined"
          class="settings-sheet__theme"
          aria-labelledby="settings-theme-label"
          @update:model-value="emit('setTheme', $event)"
        >
          <v-btn value="system" size="small" :aria-pressed="theme === 'system'">
            {{ t('menu.themeSystem') }}
          </v-btn>
          <v-btn value="light" size="small" :aria-pressed="theme === 'light'">
            {{ t('menu.themeLight') }}
          </v-btn>
          <v-btn value="dark" size="small" :aria-pressed="theme === 'dark'">
            {{ t('menu.themeDark') }}
          </v-btn>
        </v-btn-toggle>

        <v-switch
          v-if="sound"
          :model-value="sound.enabled"
          color="primary"
          density="comfortable"
          inset
          hide-details
          class="mt-3"
          :label="t('sound.toggle')"
          @update:model-value="emit('toggleSound')"
        />
        <p v-if="sound" class="text-body-small opacity-70 mb-0">{{ t('settings.soundHint') }}</p>
      </v-card-text>

      <v-divider />

      <!-- Itens que abrem outra sheet: botões num grupo (como listitem o leitor não diz que são clicáveis). -->
      <v-list nav density="comfortable" role="group" class="settings-sheet__list">
        <v-list-item
          :prepend-icon="mdiTranslate"
          :title="t('menu.language')"
          :subtitle="languageLabel"
          :append-icon="mdiChevronRight"
          role="button"
          aria-haspopup="dialog"
          rounded="lg"
          @click="then(() => emit('openLanguage'))"
        />
        <v-list-item
          v-if="account"
          :prepend-icon="mdiAccountCircleOutline"
          :title="t('account.title')"
          :subtitle="account.detail"
          :append-icon="mdiChevronRight"
          role="button"
          aria-haspopup="dialog"
          rounded="lg"
          @click="then(() => emit('openAccount'))"
        />
        <v-list-item
          :prepend-icon="mdiDatabaseArrowDownOutline"
          :title="t('menu.backup')"
          :subtitle="t('settings.backupHint')"
          :append-icon="mdiChevronRight"
          role="button"
          aria-haspopup="dialog"
          rounded="lg"
          @click="then(() => emit('openBackup'))"
        />
        <v-list-item
          :prepend-icon="mdiCloudDownloadOutline"
          :title="t('menu.offline')"
          :subtitle="t('settings.offlineHint')"
          :append-icon="mdiChevronRight"
          role="button"
          aria-haspopup="dialog"
          rounded="lg"
          @click="then(() => emit('openOffline'))"
        />
        <v-list-item
          v-if="install"
          :prepend-icon="mdiCellphoneArrowDown"
          :title="t('install.menu')"
          :subtitle="t('settings.installHint')"
          role="button"
          :aria-haspopup="install === 'ios' ? 'dialog' : undefined"
          rounded="lg"
          @click="then(() => emit('install'))"
        />
        <v-list-item
          :prepend-icon="mdiInformationOutline"
          :title="t('menu.about')"
          :append-icon="mdiChevronRight"
          role="button"
          aria-haspopup="dialog"
          rounded="lg"
          @click="then(() => emit('openAbout'))"
        />
      </v-list>
    </v-card>
  </v-bottom-sheet>
</template>

<style scoped>
.settings-sheet {
  max-height: 90dvh;
  overflow-y: auto;
}

/* Os três botões dividem a largura (com o padding padrão, "Escuro" saía da linha). */
.settings-sheet__theme {
  display: flex;
  width: 100%;
}

.settings-sheet__theme :deep(.v-btn) {
  flex: 1 1 0;
  min-width: 0;
  padding-inline: 4px;
}

.settings-sheet__list {
  padding-bottom: calc(8px + var(--safe-bottom));
}
</style>
