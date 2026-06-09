<script setup>
import AppBackButton from './AppBackButton.vue'

defineProps({
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  showBack: { type: Boolean, default: true },
  backFallback: { type: String, default: '/' },
})
</script>

<template>
  <header class="mb-6">
    <AppBackButton v-if="showBack" :fallback="backFallback" />
    <h1 v-if="title" class="font-display text-2xl font-bold">{{ title }}</h1>
    <p v-if="subtitle" class="mt-1 text-sm text-[var(--color-text-secondary)]">{{ subtitle }}</p>
    <slot />
  </header>
</template>
