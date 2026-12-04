import { onActivated, onBeforeUnmount, onDeactivated, onMounted, ref, watch, type Ref } from 'vue'

/** Altura da linha do título do v-app-bar (o `height` padrão do Vuetify). */
export const HEADER_ROW_HEIGHT = 64

/** Quanto rolar numa direção antes de esconder ou mostrar (evita piscar com o dedo parado). */
const THRESHOLD = 24

/**
 * Linha do título que some ao rolar para baixo e volta ao rolar para cima (a busca, os filtros e as
 * abas ficam). Liga a variável `--header-collapse` no <html> (0 ou a altura da linha), que os
 * elementos grudados abaixo do cabeçalho descontam do `top`.
 *
 * Numa tela em KeepAlive, para de ouvir a rolagem e mostra a linha de novo ao sair dela.
 */
export function useCollapsingHeader(enabled: Ref<boolean>): Ref<boolean> {
  const collapsed = ref(false)
  /** Ponto mais extremo da rolagem no estado atual (o mais baixo mostrando, o mais alto escondido). */
  let anchor = 0
  let frame = 0
  let listening = false

  function update(): void {
    frame = 0
    const y = Math.max(0, window.scrollY)
    if (y <= HEADER_ROW_HEIGHT) {
      collapsed.value = false
      anchor = y
      return
    }
    const delta = y - anchor
    if (collapsed.value) {
      if (delta > 0) anchor = y
      else if (delta < -THRESHOLD) {
        collapsed.value = false
        anchor = y
      }
    } else if (delta < 0) {
      anchor = y
    } else if (delta > THRESHOLD) {
      collapsed.value = true
      anchor = y
    }
  }

  function onScroll(): void {
    if (!frame) frame = requestAnimationFrame(update)
  }

  function start(): void {
    if (listening || !enabled.value) return
    listening = true
    anchor = Math.max(0, window.scrollY)
    window.addEventListener('scroll', onScroll, { passive: true })
  }

  function stop(): void {
    if (!listening) return
    listening = false
    window.removeEventListener('scroll', onScroll)
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    collapsed.value = false
  }

  watch(enabled, (value) => (value ? start() : stop()))
  watch(collapsed, (value) =>
    document.documentElement.style.setProperty(
      '--header-collapse',
      value ? `${HEADER_ROW_HEIGHT}px` : '0px',
    ),
  )

  onMounted(start)
  onActivated(start)
  onDeactivated(stop)
  onBeforeUnmount(stop)

  return collapsed
}
