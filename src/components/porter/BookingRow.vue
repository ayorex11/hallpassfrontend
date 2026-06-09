<script setup>
import AppBadge from '../ui/AppBadge.vue'

defineProps({
  booking: { type: Object, required: true },
})
</script>

<template>
  <div class="glass-card flex items-center justify-between gap-3 p-4">
    <div class="min-w-0 flex-1">
      <p class="truncate font-medium">{{ booking.student_name }}</p>
      <p class="font-mono text-xs text-hp-blue">{{ booking.booking_reference || booking.reference }}</p>
      <p class="mt-1 text-sm text-[var(--color-text-secondary)]">
        Room {{ booking.room_number }} · Bed {{ booking.bed_label }}
      </p>
    </div>
    <AppBadge
      :status="booking.verified || booking.is_verified ? 'verified' : 'held'"
      :label="booking.verified || booking.is_verified ? 'Verified' : 'Pending'"
    />
  </div>
</template>
