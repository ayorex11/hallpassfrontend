<script setup>
const props = defineProps({
  beds: { type: Array, default: () => [] },
  selectedBedId: { type: [String, Number], default: null },
  readonly: { type: Boolean, default: false },
})

const emit = defineEmits(['select'])

function bedStatus(bed) {
  return bed.status || 'available'
}

function onBedClick(bed) {
  if (props.readonly || bedStatus(bed) !== 'available') return
  emit('select', bed.id)
}

function cellClass(bed) {
  const status = bedStatus(bed)
  const selected = props.selectedBedId === bed.id
  if (status === 'held') return 'glow-amber cursor-not-allowed opacity-90'
  if (status === 'booked') return 'glow-blue-dim cursor-not-allowed opacity-70'
  if (selected) return 'glow-green ring-2 ring-hp-green animate-pulse'
  return 'border-hp-green/40 hover:glow-green cursor-pointer'
}
</script>

<template>
  <div class="grid grid-cols-[repeat(auto-fill,minmax(80px,1fr))] gap-3">
    <button
      v-for="(bed, index) in beds"
      :key="bed.id"
      type="button"
      class="flex h-20 flex-col items-center justify-center rounded-lg border bg-[rgba(4,20,40,0.6)] transition-all duration-200"
      :class="cellClass(bed)"
      :style="{ animationDelay: `${index * 50}ms` }"
      :disabled="readonly || bedStatus(bed) !== 'available'"
      @click="onBedClick(bed)"
    >
      <span v-if="bedStatus(bed) === 'held'" class="text-hp-warn" aria-hidden="true">🔒</span>
      <span v-else-if="bedStatus(bed) === 'booked'" class="text-hp-blue" aria-hidden="true">✓</span>
      <span class="font-mono text-sm font-semibold">{{ bed.bed_label || bed.label || `Bed ${bed.id}` }}</span>
    </button>
  </div>
</template>

<style scoped>
button:not(:disabled) {
  animation: bed-fade-in 0.4s ease backwards;
}
</style>
