<script setup>
import { useRouter } from 'vue-router'

const props = defineProps({
  fallback: { type: String, default: '/' },
  label: { type: String, default: 'Back' },
})

const router = useRouter()

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push(props.fallback)
}
</script>

<template>
  <button
    type="button"
    class="mb-4 inline-flex min-h-[48px] items-center gap-2 rounded-xl px-2 text-sm font-medium text-hp-blue transition-colors hover:bg-hp-blue/10"
    @click="goBack"
  >
    <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
    </svg>
    {{ label }}
  </button>
</template>
