<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useBookingStore } from '../../stores/booking'
import BookingReceipt from '../../components/booking/BookingReceipt.vue'
import AppButton from '../../components/ui/AppButton.vue'
import AppLoader from '../../components/ui/AppLoader.vue'
import AppBottomNav from '../../components/ui/AppBottomNav.vue'
import AppPageHeader from '../../components/layout/AppPageHeader.vue'

const route = useRoute()
const bookingStore = useBookingStore()
const error = ref(null)
const showBurst = ref(false)

onMounted(async () => {
  try {
    await bookingStore.fetchBookingDetail(route.params.ref)
    showBurst.value = true
    setTimeout(() => { showBurst.value = false }, 1200)
  } catch {
    error.value = 'Could not load receipt'
  }
})

function printReceipt() {
  window.print()
}

const isVerified = () =>
  bookingStore.currentBooking?.verified ||
  bookingStore.currentBooking?.is_verified ||
  bookingStore.currentBooking?.status === 'verified'
</script>

<template>
  <div class="page-padding has-bottom-nav relative mx-auto max-w-md">
    <AppPageHeader title="Receipt" back-fallback="/my-bookings" class="print:hidden" />

    <!-- Particle burst on load -->
    <div v-if="showBurst" class="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden print:hidden">
      <span
        v-for="i in 12"
        :key="i"
        class="absolute h-2 w-2 rounded-full"
        :class="i % 2 ? 'bg-hp-green' : 'bg-hp-blue'"
        :style="{
          '--tx': `${Math.cos((i / 12) * Math.PI * 2) * 80}px`,
          '--ty': `${Math.sin((i / 12) * Math.PI * 2) * 80}px`,
          animation: 'particle-burst 0.8s ease forwards',
        }"
      />
    </div>

    <AppLoader v-if="bookingStore.loading" />
    <p v-else-if="error" class="text-center text-hp-danger">{{ error }}</p>

    <template v-else-if="bookingStore.currentBooking">
      <!-- receipt-print-area is the anchor for @media print -->
      <div class="receipt-print-area">
        <BookingReceipt :booking="bookingStore.currentBooking">
          <template #status>
            <p v-if="isVerified()" class="font-semibold text-hp-blue">
              Verified by Porter ✓
            </p>
            <p v-else class="font-semibold text-hp-green">Confirmed ✓</p>
          </template>
        </BookingReceipt>
      </div>

      <AppButton class="mt-6 print:hidden" variant="secondary" @click="printReceipt">
        Download Receipt
      </AppButton>
    </template>

    <AppBottomNav class="print:hidden" />
  </div>
</template>

<style>
@media print {
  /* White page, nothing visible by default */
  body {
    background: white !important;
    margin: 0 !important;
  }

  body * {
    visibility: hidden;
  }

  /* Only the receipt area is shown */
  .receipt-print-area,
  .receipt-print-area * {
    visibility: visible !important;
  }

  .receipt-print-area {
    position: fixed !important;
    inset: 0 !important;
    padding: 40px !important;
    background: white !important;
    color: black !important;
  }

  /* Strip glassmorphic styles — replace with clean white card */
  .receipt-print-area .glass-card-elevated,
  .receipt-print-area [class*="glass"] {
    background: white !important;
    border: 1px solid #d1d5db !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    box-shadow: 0 1px 4px rgba(0,0,0,0.08) !important;
    border-radius: 12px !important;
    color: black !important;
  }

  /* All text becomes black */
  .receipt-print-area * {
    color: black !important;
  }

  /* Dividers */
  .receipt-print-area .border-white\/6,
  .receipt-print-area [class*="border-white"] {
    border-color: #e5e7eb !important;
  }

  /* Keep booking reference readable in blue */
  .receipt-print-area .text-hp-blue {
    color: #0369a1 !important;
  }

  /* Keep confirmed / bed label green */
  .receipt-print-area .text-hp-green {
    color: #059669 !important;
  }

  /* Keep muted text a light grey instead of invisible */
  .receipt-print-area .text-\[var\(--color-text-secondary\)\],
  .receipt-print-area .text-\[var\(--color-text-muted\)\] {
    color: #6b7280 !important;
  }

  /* Logo colours */
  .receipt-print-area .hall {
    color: #0369a1 !important;
    text-shadow: none !important;
  }
  .receipt-print-area .pass {
    color: #059669 !important;
    text-shadow: none !important;
  }

  /* QR code white background is already correct — just ensure border */
  .receipt-print-area .rounded-xl.bg-white {
    border: 1px solid #e5e7eb !important;
  }

  /* Dashed border on the outer receipt card */
  .receipt-print-area .border-dashed {
    border-style: dashed !important;
    border-color: #9ca3af !important;
  }
}
</style>