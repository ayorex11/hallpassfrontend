<script setup>
defineProps({
  booking: { type: Object, required: true },
})
</script>

<template>
  <div
    class="glass-card-elevated border-2 border-dashed border-[var(--color-glass-border)] p-6"
    v-if="booking"
  >
    <div class="mb-6 text-center">
      <h1 class="text-gradient-logo text-2xl">
        <span class="hall">HALL</span><span class="pass">PASS</span>
      </h1>
      <p class="mt-1 text-xs text-[var(--color-text-muted)]">Caleb University Hostel Booking</p>
    </div>

    <div class="space-y-3 border-b border-white/6 pb-4 text-sm">
      <div class="flex justify-between">
        <span class="text-[var(--color-text-secondary)]">Student</span>
        <span class="font-medium">{{ booking.student_name || booking.user?.full_name }}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-[var(--color-text-secondary)]">Matric</span>
        <span class="font-mono">{{ booking.matric_number || booking.user?.matric_number }}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-[var(--color-text-secondary)]">Hostel</span>
        <span>{{ booking.hostel_name }}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-[var(--color-text-secondary)]">Floor</span>
        <span>{{ booking.floor_name || booking.floor }}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-[var(--color-text-secondary)]">Room</span>
        <span class="font-mono">{{ booking.room_number }}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-[var(--color-text-secondary)]">Bed</span>
        <span class="font-mono text-hp-green">{{ booking.bed_label }}</span>
      </div>
    </div>

    <div class="my-6 text-center">
      <p class="text-xs text-[var(--color-text-muted)]">Booking Reference</p>
      <p class="font-mono text-2xl font-bold tracking-wide text-hp-blue">
        {{ booking.booking_reference || booking.reference }}
      </p>
    </div>

    <div v-if="booking.receipt_qr_url || booking.receipt_qr || booking.qr_code_url" class="mx-auto mb-6 flex justify-center">
      <div class="rounded-xl bg-white p-3">
        <img
          :src="booking.receipt_qr_url || booking.receipt_qr || booking.qr_code_url"
          alt="Booking QR Code"
          class="h-[200px] w-[200px] object-contain"
        />
      </div>
    </div>

    <div class="text-center">
      <slot name="status" />
    </div>
  </div>
</template>
