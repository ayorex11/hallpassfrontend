<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '../components/ui/AppButton.vue'
import AppCard from '../components/ui/AppCard.vue'
import AppLoader from '../components/ui/AppLoader.vue'
import AppPageHeader from '../components/layout/AppPageHeader.vue'
import { useBookingStore } from '../stores/booking'
import { getApiErrorMessage } from '../utils/apiError'

const route = useRoute()
const router = useRouter()
const bookingStore = useBookingStore()

const loading = ref(true)
const error = ref('')
const reference = ref(route.query.reference || route.query.trxref || '')
let t = null

onMounted(() => {
  // Paystack may redirect before the webhook confirms.
  // We wait briefly then route the user to "My Bookings" (which will reflect the new state after confirmation).
  t = setTimeout(async () => {
    loading.value = false
    try {
      await bookingStore.fetchMyBookings()
    } catch (e) {
      error.value = getApiErrorMessage(e, 'Could not verify booking yet')
    } finally {
      router.push('/my-bookings')
    }
  }, 3500)
})

onUnmounted(() => {
  if (t) clearTimeout(t)
})
</script>

<template>
  <div class="page-padding mx-auto max-w-lg pb-24">
    <AppPageHeader title="Payment Callback" subtitle="Verifying payment..." back-fallback="/" />
    <AppCard>
      <div class="flex flex-col items-center gap-4 py-6 text-center">
        <AppLoader v-if="loading" label="Please wait..." />
        <p v-else class="text-sm text-[var(--color-text-secondary)]">
          {{ error || 'Taking you to your bookings.' }}
        </p>
        <p v-if="reference" class="font-mono text-xs text-hp-blue">{{ reference }}</p>
        <AppButton v-if="!loading" variant="secondary" class="!w-auto" @click="router.push('/my-bookings')">
          Go to My Bookings
        </AppButton>
      </div>
    </AppCard>
  </div>
</template>

