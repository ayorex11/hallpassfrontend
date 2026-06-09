<script setup>
defineProps({
  floors: { type: Array, default: () => [] },
  currentFloorId: { type: [String, Number], default: null },
})

const emit = defineEmits(['select'])
</script>

<template>
  <div class="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
    <button
      v-for="floor in floors"
      :key="floor.id"
      type="button"
      class="shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-all min-h-[48px]"
      :class="
        currentFloorId === floor.id
          ? 'bg-hp-blue/20 text-hp-blue border border-hp-blue/40 shadow-[0_0_12px_var(--color-primary-glow)]'
          : 'glass-card text-[var(--color-text-secondary)] hover:text-hp-blue'
      "
      @click="emit('select', floor)"
    >
      {{ floor.label || floor.name || `Floor ${floor.floor_number ?? floor.number}` }}
    </button>
  </div>
</template>
