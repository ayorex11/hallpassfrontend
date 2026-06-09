<script setup>
import { useToast } from '../../composables/useToast'

const props = defineProps({
  code: { type: String, required: true },
})

const toast = useToast()

async function copyCode() {
  try {
    await navigator.clipboard.writeText(props.code)
    toast.success('Copied!')
  } catch {
    toast.error('Could not copy')
  }
}
</script>

<template>
  <div class="relative">
    <button
      type="button"
      class="absolute right-0 top-0 rounded-lg p-2 text-[var(--color-text-secondary)] hover:bg-white/5 hover:text-hp-blue"
      aria-label="Copy hold code"
      @click="copyCode"
    >
      <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    </button>
    <div class="flex flex-wrap justify-center gap-2 pt-2">
      <span
        v-for="(char, i) in code.split('')"
        :key="i"
        class="glass-card flex h-14 w-11 items-center justify-center font-mono text-2xl font-bold text-hp-blue"
        :style="{ animation: `stamp-in 0.4s ease ${i * 0.05}s backwards` }"
      >
        {{ char }}
      </span>
    </div>
  </div>
</template>
