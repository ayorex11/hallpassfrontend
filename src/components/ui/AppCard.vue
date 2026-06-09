<script setup>
defineProps({
  hover: { type: Boolean, default: true },
  padding: { type: String, default: 'p-5' },
})
</script>

<template>
  <div
    class="glass-card-elevated"
    :class="[padding, hover ? '' : 'hover:!transform-none']"
  >
    <slot />
  </div>
</template>
