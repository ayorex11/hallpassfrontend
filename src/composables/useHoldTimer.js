import { ref, computed, onUnmounted } from 'vue'

export function useHoldTimer(expiresAtRef) {
  const remainingMs = ref(0)
  let intervalId = null

  const totalMs = computed(() => {
    const expires = expiresAtRef.value
    if (!expires) return 30 * 60 * 1000
    const start = new Date(expires).getTime() - 30 * 60 * 1000
    return Math.max(new Date(expires).getTime() - start, 1)
  })

  const progress = computed(() => {
    if (totalMs.value <= 0) return 0
    return Math.max(0, Math.min(1, remainingMs.value / totalMs.value))
  })

  const formatted = computed(() => {
    const total = Math.max(0, Math.floor(remainingMs.value / 1000))
    const m = Math.floor(total / 60)
    const s = total % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  })

  const colorClass = computed(() => {
    const sec = remainingMs.value / 1000
    if (sec <= 30) return 'timer-flash text-hp-danger'
    if (sec <= 60) return 'text-hp-danger'
    if (sec <= 300) return 'text-hp-warn'
    return 'text-hp-green'
  })

  const strokeColor = computed(() => {
    const sec = remainingMs.value / 1000
    if (sec <= 60) return '#ff4757'
    if (sec <= 300) return '#ffb800'
    return '#00ff88'
  })

  const isExpired = computed(() => remainingMs.value <= 0)

  function tick() {
    const expires = expiresAtRef.value
    if (!expires) {
      remainingMs.value = 0
      return
    }
    remainingMs.value = Math.max(0, new Date(expires).getTime() - Date.now())
  }

  function start(onExpired) {
    tick()
    intervalId = setInterval(() => {
      tick()
      if (remainingMs.value <= 0) {
        stop()
        onExpired?.()
      }
    }, 1000)
  }

  function stop() {
    if (intervalId) {
      clearInterval(intervalId)
      intervalId = null
    }
  }

  onUnmounted(stop)

  return {
    remainingMs,
    progress,
    formatted,
    colorClass,
    strokeColor,
    isExpired,
    start,
    stop,
    tick,
  }
}
