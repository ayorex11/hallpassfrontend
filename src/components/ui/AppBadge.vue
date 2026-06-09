<script setup>
const props = defineProps({
  status: { type: String, default: 'available' },
  label: { type: String, default: '' },
})

const config = {
  available: { bg: 'bg-hp-green/15 text-hp-green border-hp-green/30', dot: 'bg-hp-green' },
  held: { bg: 'bg-hp-warn/15 text-hp-warn border-hp-warn/30', dot: 'bg-hp-warn' },
  booked: { bg: 'bg-hp-blue/15 text-hp-blue border-hp-blue/30', dot: 'bg-hp-blue' },
  confirmed: { bg: 'bg-hp-green/15 text-hp-green border-hp-green/30', dot: 'bg-hp-green' },
  verified: { bg: 'bg-hp-blue/15 text-hp-blue border-hp-blue/30', dot: 'bg-hp-blue' },
  partial: { bg: 'bg-hp-warn/15 text-hp-warn border-hp-warn/30', dot: 'bg-hp-warn' },
  full: { bg: 'bg-hp-danger/15 text-hp-danger border-hp-danger/30', dot: 'bg-hp-danger' },
}

const labels = {
  available: 'Available',
  held: 'Held',
  booked: 'Booked',
  confirmed: 'Confirmed',
  verified: 'Verified by Porter',
  partial: 'Partially Booked',
  full: 'Fully Booked',
}
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium"
    :class="config[status]?.bg || config.available.bg"
  >
    <span class="h-1.5 w-1.5 rounded-full" :class="config[status]?.dot" />
    {{ label || labels[status] || status }}
  </span>
</template>
