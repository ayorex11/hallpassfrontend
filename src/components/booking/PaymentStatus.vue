<script setup>
defineProps({
  status: { type: String, default: 'redirecting' },
  message: { type: String, default: '' },
})

const statusMessages = {
  redirecting: 'Redirecting to payment...',
  waiting: 'Waiting for payment confirmation...',
  success: 'Payment confirmed!',
  failed: 'Payment failed or expired',
}
</script>

<template>
  <div class="flex flex-col items-center gap-4 py-8 text-center">
    <div
      v-if="status === 'redirecting' || status === 'waiting'"
      class="h-14 w-14 animate-spin rounded-full border-2 border-hp-blue/20 border-t-hp-blue shadow-[0_0_24px_var(--color-primary-glow)]"
    />
    <div
      v-else-if="status === 'success'"
      class="flex h-16 w-16 items-center justify-center rounded-full bg-hp-green/20 text-3xl text-hp-green"
      style="animation: stamp-in 0.5s ease"
    >
      ✓
    </div>
    <div
      v-else
      class="flex h-16 w-16 items-center justify-center rounded-full bg-hp-danger/20 text-3xl text-hp-danger"
    >
      ✕
    </div>
    <p class="text-lg font-medium text-[var(--color-text-primary)]">
      {{ message || statusMessages[status] }}
    </p>
    <p v-if="status === 'waiting'" class="text-sm text-[var(--color-text-secondary)]">
      Complete payment in the Paystack tab. This page will update automatically.
    </p>
  </div>
</template>
