<script setup>
import { ref, watch, onMounted } from 'vue'
import { useHoldTimer } from '../../composables/useHoldTimer'

const props = defineProps({
  expiresAt: { type: String, required: true },
})

const emit = defineEmits(['expired'])

const expiresRef = ref(props.expiresAt)
const { formatted, progress, colorClass, strokeColor, start, tick } = useHoldTimer(expiresRef)

const circumference = 2 * Math.PI * 54
const dashOffset = () => circumference * (1 - progress.value)

onMounted(() => {
  tick()
  if (new Date(props.expiresAt).getTime() <= Date.now()) {
    emit('expired')
    return
  }
  start(() => emit('expired'))
})

watch(
  () => props.expiresAt,
  (v) => {
    expiresRef.value = v
  }
)
</script>

<template>
  <div class="relative mx-auto h-36 w-36">
    <svg class="h-full w-full -rotate-90" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(0,195,255,0.1)" stroke-width="8" />
      <circle
        cx="60"
        cy="60"
        r="54"
        fill="none"
        :stroke="strokeColor"
        stroke-width="8"
        stroke-linecap="round"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="dashOffset()"
        class="transition-all duration-1000"
      />
    </svg>
    <div class="absolute inset-0 flex flex-col items-center justify-center">
      <span class="font-mono text-3xl font-bold" :class="colorClass">{{ formatted }}</span>
      <span class="text-xs text-[var(--color-text-muted)]">remaining</span>
    </div>
  </div>
</template>
