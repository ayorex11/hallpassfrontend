<script setup>
defineProps({
  size: { type: String, default: 'md' },
  label: { type: String, default: '' },
})

const sizes = { sm: 'h-8 w-8', md: 'h-12 w-12', lg: 'h-16 w-16' }
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-3 py-8">
    <div
      class="animate-spin rounded-full border-2 border-hp-blue/20 border-t-hp-blue shadow-[0_0_20px_var(--color-primary-glow)]"
      :class="sizes[size]"
    />
    <p v-if="label" class="text-sm text-[var(--color-text-secondary)]">{{ label }}</p>
  </div>
</template>
