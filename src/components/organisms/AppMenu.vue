<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import {
  mdiBookOpenVariant,
  mdiHeartOutline,
  mdiShieldHalfFull,
  mdiCompareHorizontal,
  mdiHelpCircleOutline,
  mdiDiceMultipleOutline,
  mdiSwordCross,
  mdiLightningBolt,
  mdiBagPersonalOutline,
  mdiCalculatorVariantOutline,
  mdiSpeedometer,
  mdiCalendarStar,
  mdiCogOutline,
} from '@mdi/js'
import { useRoute, type RouteLocationNormalizedLoaded, type RouteLocationRaw } from 'vue-router'

const open = defineModel<boolean>({ required: true })

defineProps<{
  /** O desafio de hoje do Pokémon do dia ainda não foi terminado: um ponto avisa no item. */
  dailyPending?: boolean
}>()

const emit = defineEmits<{
  openSettings: []
  random: []
}>()

const { t } = useI18n()
const route = useRoute()

interface NavItem {
  icon: string
  /** Chave i18n do título. */
  title: string
  to: RouteLocationRaw
  /**
   * Quando o item fica marcado como atual. Sem isso vale o padrão do link, que não olha a query:
   * "Pokédex" (`/`) e "Favoritos" (`/?fav=1`) ficariam marcados juntos.
   */
  isActive?: (route: RouteLocationNormalizedLoaded) => boolean
}

const isFavorites = (route: RouteLocationNormalizedLoaded) =>
  route.name === 'home' && route.query.fav === '1'

/** O time é a aba `?tab=team` da Pokédex. */
const isTeam = (route: RouteLocationNormalizedLoaded) =>
  route.name === 'home' && route.query.tab === 'team'

/**
 * Só navegação, em grupos curtos que cabem sem rolar no celular: a coleção, consulta (listas e
 * tabelas), calculadoras e jogos. Tema, idioma, backup e o resto ficam em "Ajustes".
 */
const NAV_GROUPS: readonly { title: string; items: readonly NavItem[] }[] = [
  {
    title: 'menu.groupCollection',
    items: [
      {
        icon: mdiBookOpenVariant,
        title: 'menu.pokedex',
        to: { name: 'home' },
        isActive: (route) => route.name === 'home' && !isFavorites(route) && !isTeam(route),
      },
      {
        icon: mdiHeartOutline,
        title: 'favorites.title',
        to: { name: 'home', query: { fav: '1' } },
        isActive: isFavorites,
      },
      {
        icon: mdiSwordCross,
        title: 'menu.team',
        to: { name: 'home', query: { tab: 'team' } },
        isActive: isTeam,
      },
    ],
  },
  {
    title: 'menu.groupReference',
    items: [
      // As páginas de um golpe e de um item são rotas irmãs: o item do menu continua marcado nelas.
      {
        icon: mdiLightningBolt,
        title: 'menu.moves',
        to: { name: 'moves' },
        isActive: (route) => route.name === 'moves' || route.name === 'move',
      },
      {
        icon: mdiBagPersonalOutline,
        title: 'menu.items',
        to: { name: 'items' },
        isActive: (route) => route.name === 'items' || route.name === 'item',
      },
      { icon: mdiShieldHalfFull, title: 'menu.types', to: { name: 'types' } },
      { icon: mdiCompareHorizontal, title: 'menu.compare', to: { name: 'compare' } },
    ],
  },
  {
    title: 'menu.groupCalculators',
    items: [
      { icon: mdiCalculatorVariantOutline, title: 'menu.stats', to: { name: 'stats' } },
      { icon: mdiSpeedometer, title: 'menu.speed', to: { name: 'speed' } },
    ],
  },
]

/** Abre uma sheet (ou sorteia) e fecha o menu: as duas sobrepostas confundem leitor de tela e foco. */
function then(action: () => void): void {
  open.value = false
  action()
}
</script>

<template>
  <!-- tag="div": o drawer seria um <nav> em volta do outro, com o mesmo rótulo. -->
  <v-navigation-drawer v-model="open" temporary tag="div" class="app-menu">
    <!-- Só visual: o leitor de tela já ouve "Menu" no rótulo da navegação. -->
    <div class="app-menu__brand text-title-medium font-weight-bold" aria-hidden="true">
      {{ t('app.name') }}
    </div>
    <!-- role="navigation": o v-list põe role="list", que não aceita os links como filhos. -->
    <v-list
      nav
      density="compact"
      role="navigation"
      class="app-menu__list"
      :aria-label="t('menu.title')"
    >
      <template v-for="group in NAV_GROUPS" :key="group.title">
        <v-list-subheader>{{ t(group.title) }}</v-list-subheader>
        <v-list-item
          v-for="item in group.items"
          :key="item.title"
          :prepend-icon="item.icon"
          :title="t(item.title)"
          :to="item.to"
          :active="item.isActive?.(route)"
          :aria-current="item.isActive ? (item.isActive(route) ? 'page' : 'false') : undefined"
          rounded="lg"
          @click="open = false"
        />
      </template>
      <!-- Jogos: dois são páginas; o aleatório sorteia um Pokémon (botão, não link). -->
      <v-list-subheader>{{ t('menu.groupGames') }}</v-list-subheader>
      <v-list-item
        :prepend-icon="mdiCalendarStar"
        :to="{ name: 'daily' }"
        rounded="lg"
        @click="open = false"
      >
        <v-list-item-title>
          {{ t('menu.daily') }}
          <template v-if="dailyPending">
            <span class="app-menu__dot" aria-hidden="true" />
            <span class="d-sr-only">{{ t('menu.dailyPending') }}</span>
          </template>
        </v-list-item-title>
      </v-list-item>
      <v-list-item
        :prepend-icon="mdiHelpCircleOutline"
        :title="t('menu.quiz')"
        :to="{ name: 'quiz' }"
        rounded="lg"
        @click="open = false"
      />
      <v-list-item
        :prepend-icon="mdiDiceMultipleOutline"
        :title="t('menu.random')"
        role="button"
        rounded="lg"
        @click="then(() => emit('random'))"
      />
    </v-list>

    <template #append>
      <v-divider />
      <v-list nav density="compact" role="group" class="app-menu__list app-menu__footer">
        <v-list-item
          :prepend-icon="mdiCogOutline"
          :title="t('menu.settings')"
          role="button"
          aria-haspopup="dialog"
          rounded="lg"
          @click="then(() => emit('openSettings'))"
        />
      </v-list>
    </template>
  </v-navigation-drawer>
</template>

<style scoped>
.app-menu__brand {
  padding: calc(16px + var(--safe-top)) 16px 4px calc(16px + var(--safe-left));
}

/* Linhas de 40 px e o ícone mais perto do texto: os 15 itens cabem sem rolar num iPhone. */
.app-menu__list :deep(.v-list-item) {
  min-height: 40px;
}

.app-menu__list :deep(.v-list-item__spacer) {
  width: 20px !important;
}

.app-menu__dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-inline-start: 6px;
  border-radius: 50%;
  background: rgb(var(--v-theme-primary));
  vertical-align: middle;
}

.app-menu__list :deep(.v-list-subheader) {
  min-height: 32px;
}

.app-menu__footer {
  padding-bottom: calc(8px + var(--safe-bottom));
}
</style>
