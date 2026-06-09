import { onMounted, onUnmounted, ref } from 'vue'

export function useKeyboardPadding() {
  const padBottom = ref('')

  function update() {
    if (!window.visualViewport) return
    const kb = window.innerHeight - window.visualViewport.height
    padBottom.value = kb > 50 ? `${kb + 16}px` : ''
  }

  onMounted(() => {
    window.visualViewport?.addEventListener('resize', update)
    update()
  })

  onUnmounted(() => {
    window.visualViewport?.removeEventListener('resize', update)
  })

  return { padBottom }
}
