<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  icon: { type: String, default: 'bed' },
  color: { type: String, default: 'blue' },
})

const colorMap = {
  blue: 'text-hp-blue shadow-[0_0_20px_var(--color-primary-glow)]',
  green: 'text-hp-green shadow-[0_0_20px_var(--color-accent-glow)]',
  warn: 'text-hp-warn',
  accent: 'text-hp-green',
}
</script>

<template>
  <div class="glass-card-elevated flex flex-col items-center p-4 text-center">
    <div class="mb-2 text-2xl" :class="colorMap[color]">
      <slot name="icon">
        <span v-if="icon === 'bed'">🛏</span>
        <span v-else-if="icon === 'check'">✓</span>
        <span v-else>📊</span>
      </slot>
    </div>
    <p class="font-display text-3xl font-bold" :class="colorMap[color]?.split(' ')[0]">{{ value }}</p>
    <p class="mt-1 text-xs text-[var(--color-text-secondary)]">{{ label }}</p>
  </div>
</template>
