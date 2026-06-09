<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useHostelsStore } from '../../stores/hostels'
import { useBookingStore } from '../../stores/booking'
import { getApiErrorMessage } from '../../utils/apiError'
import { formatPrice } from '../../utils/format'
import { getReceiptPathAfterHold } from '../../composables/useBookingRedirect'
import AppButton from '../../components/ui/AppButton.vue'
import AppCard from '../../components/ui/AppCard.vue'
import AppLoader from '../../components/ui/AppLoader.vue'
import HoldCodeInput from '../../components/booking/HoldCodeInput.vue'
import PaymentStatus from '../../components/booking/PaymentStatus.vue'
import AppBottomNav from '../../components/ui/AppBottomNav.vue'
import AppPageHeader from '../../components/layout/AppPageHeader.vue'

const route = useRoute()
const router = useRouter()
const hostelsStore = useHostelsStore()
const bookingStore = useBookingStore()

const mode = computed(() => route.query.mode || 'solo')
const bedId = computed(() => route.query.bed)
const roomId = computed(() => route.params.roomId)

const groupSize = ref(2)
const holdCodeInput = ref('')
const loading = ref(false)
const paymentPhase = ref(null)
const pollInterval = ref(null)
const error = ref('')

const room = computed(() => hostelsStore.currentRoom)
const selectedBed = computed(() =>
  hostelsStore.beds.find((b) => String(b.id) === String(bedId.value))
)
const pricePerBed = computed(() => room.value?.price_per_bed ?? 0)
const maxGroupSize = computed(() => room.value?.total_beds || 6)

onMounted(async () => {
  try {
    await Promise.all([
      hostelsStore.fetchRoomDetail(roomId.value),
      hostelsStore.fetchRoomBeds(roomId.value),
      bookingStore.fetchMyBookings(),
    ])
    if (bookingStore.myBookings.length > 0) {
      error.value = 'You already have a room booking.'
      return
    }
    if (mode.value === 'group') {
      groupSize.value = Math.min(2, maxGroupSize.value)
    }
  } catch {
    error.value = 'Failed to load room details'
  }
})

onUnmounted(() => {
  if (pollInterval.value) clearInterval(pollInterval.value)
})

function openPayment(url) {
  if (!url) return
  window.open(url, '_blank', 'noopener')
}

async function handleHoldPollResult(data) {
  if (data.status === 'expired') {
    clearInterval(pollInterval.value)
    paymentPhase.value = 'failed'
    error.value = 'Hold expired'
    setTimeout(() => router.push(`/rooms/${roomId.value}`), 2000)
    return
  }
  if (data.status === 'completed') {
    clearInterval(pollInterval.value)
    paymentPhase.value = 'success'
    const path = await getReceiptPathAfterHold()
    if (path) router.push(path)
    else router.push('/my-bookings')
  }
}

function startPolling(holdCode) {
  paymentPhase.value = 'waiting'
  const start = Date.now()
  const maxMs = 2 * 60 * 1000

  pollInterval.value = setInterval(async () => {
    if (Date.now() - start > maxMs) {
      clearInterval(pollInterval.value)
      paymentPhase.value = 'failed'
      error.value = 'Payment confirmation timed out'
      return
    }
    try {
      const data = await bookingStore.fetchHoldStatus(holdCode)
      await handleHoldPollResult(data)
    } catch {
      /* keep polling */
    }
  }, 5000)
}

async function confirmSoloPay() {
  loading.value = true
  error.value = ''
  try {
    const data = await bookingStore.soloInitiate({ room_id: Number(roomId.value) })
    paymentPhase.value = 'redirecting'
    const url = data.paystack_authorization_url || bookingStore.paymentUrl
    openPayment(url)
    const code = data.hold_code
    if (code) startPolling(code)
  } catch (e) {
    error.value = getApiErrorMessage(e, 'Payment initiation failed')
  } finally {
    loading.value = false
  }
}

async function createGroupHold() {
  loading.value = true
  error.value = ''
  try {
    const data = await bookingStore.groupCreateHold({
      room_id: Number(roomId.value),
      group_size: groupSize.value,
    })
    const code = data.hold_code
    if (!code) throw new Error('No hold code returned')
    router.push(`/hold/${code}`)
  } catch (e) {
    error.value = getApiErrorMessage(e, 'Could not create hold')
  } finally {
    loading.value = false
  }
}

async function joinHold() {
  if (holdCodeInput.value.length < 6) {
    error.value = 'Enter a valid hold code'
    return
  }
  loading.value = true
  error.value = ''
  try {
    const data = await bookingStore.groupJoinHold({ hold_code: holdCodeInput.value })
    router.push(`/hold/${data.hold_code || holdCodeInput.value.toUpperCase()}`)
  } catch (e) {
    error.value = getApiErrorMessage(e, 'Invalid hold code')
  } finally {
    loading.value = false
  }
}

const pageTitle = computed(() => {
  if (mode.value === 'join') return 'Join Group Hold'
  if (mode.value === 'group') return 'Group Booking'
  return 'Confirm Booking'
})
</script>

<template>
  <div class="page-padding has-bottom-nav mx-auto max-w-lg">
    <AppPageHeader :title="pageTitle" :back-fallback="`/rooms/${roomId}`" />

    <AppLoader v-if="hostelsStore.loading && !room" />

    <PaymentStatus v-else-if="paymentPhase" :status="paymentPhase" :message="error" />

    <template v-else-if="mode === 'join'">
      <AppCard class="mb-6">
        <p class="mb-4 text-sm text-[var(--color-text-secondary)]">
          Enter the 8-character code shared by your group organizer.
        </p>
        <HoldCodeInput v-model="holdCodeInput" :error="error" />
      </AppCard>
      <AppButton :loading="loading" @click="joinHold">Join Hold</AppButton>
    </template>

    <template v-else-if="mode === 'group'">
      <AppCard class="mb-6">
        <p class="text-sm text-[var(--color-text-secondary)]">Room {{ room?.room_number }}</p>
        <p class="mt-2 font-display text-lg text-hp-green">
          ₦{{ formatPrice(pricePerBed) }} per person
        </p>
        <label class="mt-6 block text-sm text-[var(--color-text-secondary)]">Group size</label>
        <div class="mt-2 flex items-center gap-4">
          <button
            type="button"
            class="flex h-12 w-12 items-center justify-center rounded-xl glass-card text-xl"
            :disabled="groupSize <= 2"
            @click="groupSize = Math.max(2, groupSize - 1)"
          >
            −
          </button>
          <span class="font-mono text-2xl font-bold">{{ groupSize }}</span>
          <button
            type="button"
            class="flex h-12 w-12 items-center justify-center rounded-xl glass-card text-xl"
            :disabled="groupSize >= maxGroupSize"
            @click="groupSize = Math.min(maxGroupSize, groupSize + 1)"
          >
            +
          </button>
        </div>
        <p v-if="error" class="mt-4 text-sm text-hp-danger">{{ error }}</p>
      </AppCard>
      <AppButton :loading="loading" @click="createGroupHold">Create Hold</AppButton>
      <AppButton
        variant="ghost"
        class="mt-3"
        @click="router.push({ path: `/book/${roomId}`, query: { mode: 'join' } })"
      >
        Have a code? Join instead
      </AppButton>
    </template>

    <template v-else>
      <AppCard class="mb-6">
        <h2 class="font-display font-bold tracking-tight">Booking Summary</h2>
        <dl class="mt-4 space-y-2 text-sm">
          <div class="flex justify-between">
            <dt class="text-[var(--color-text-secondary)]">Hostel</dt>
            <dd>{{ room?.hostel_name }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-[var(--color-text-secondary)]">Room</dt>
            <dd class="font-mono">{{ room?.room_number }}</dd>
          </div>
          <div v-if="selectedBed" class="flex justify-between">
            <dt class="text-[var(--color-text-secondary)]">Bed</dt>
            <dd class="font-mono text-hp-green">{{ selectedBed.bed_label }}</dd>
          </div>
          <div class="flex justify-between border-t border-[var(--color-glass-border)] pt-2">
            <dt class="text-[var(--color-text-secondary)]">Total</dt>
            <dd class="font-display text-lg font-bold text-hp-green">
              ₦{{ formatPrice(pricePerBed) }}
            </dd>
          </div>
        </dl>
        <p class="mt-3 text-xs text-[var(--color-text-muted)]">
          Solo booking assigns the next available bed in this room.
        </p>
        <p v-if="error" class="mt-4 text-sm text-hp-danger">{{ error }}</p>
      </AppCard>
      <AppButton :loading="loading" @click="confirmSoloPay">Confirm & Pay</AppButton>
    </template>

    <AppBottomNav />
  </div>
</template>
