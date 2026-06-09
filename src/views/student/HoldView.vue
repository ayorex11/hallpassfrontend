<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBookingStore } from '../../stores/booking'
import { useAuthStore } from '../../stores/auth'
import { useToast } from '../../composables/useToast'
import { getApiErrorMessage } from '../../utils/apiError'
import { getReceiptPathAfterHold } from '../../composables/useBookingRedirect'
import AppPageHeader from '../../components/layout/AppPageHeader.vue'
import HoldCodeDisplay from '../../components/booking/HoldCodeDisplay.vue'
import HoldTimer from '../../components/booking/HoldTimer.vue'
import AppButton from '../../components/ui/AppButton.vue'
import AppCard from '../../components/ui/AppCard.vue'
import AppLoader from '../../components/ui/AppLoader.vue'
import AppBottomNav from '../../components/ui/AppBottomNav.vue'

const route = useRoute()
const router = useRouter()
const bookingStore = useBookingStore()
const authStore = useAuthStore()
const toast = useToast()

const holdCode = computed(() => route.params.holdCode)
const hold = ref(null)
const expired = ref(false)
const loading = ref(true)
const paying = ref(false)
let pollInterval = null

const members = computed(
  () => hold.value?.memberships || hold.value?.members || hold.value?.participants || []
)
const expiresAt = computed(() => hold.value?.expires_at || bookingStore.expiresAt)

const isHoldSettledOrExpired = computed(() => {
  return expired.value || hold.value?.status === 'expired' || hold.value?.status === 'partially_paid'
})

const bannerClass = computed(() => {
  if (hold.value?.status === 'partially_paid') {
    return 'bg-[rgba(245,158,11,0.1)] border-[rgba(245,158,11,0.3)] text-amber-400'
  }
  return 'bg-hp-danger/10 border-hp-danger/30 text-hp-danger'
})

const bannerTitle = computed(() => {
  if (hold.value?.status === 'partially_paid') return '⚠️ Hold Closed'
  return '⚠️ Hold Expired'
})

const bannerText = computed(() => {
  if (hold.value?.status === 'partially_paid') {
    return 'Hold closed. Some members did not complete payment. Their beds have been released. Your booking (if paid) is confirmed.'
  }
  if (hold.value?.status === 'expired') {
    return 'Hold expired. No payments were made. Beds have been released.'
  }
  return 'Hold expired. Members who completed payment will still receive their booking confirmation.'
})

async function loadHold() {
  try {
    const data = await bookingStore.fetchHoldStatus(holdCode.value)
    hold.value = data
    if (data.status === 'expired' || data.status === 'partially_paid') {
      expired.value = true
      if (pollInterval) clearInterval(pollInterval)
      return
    }
    if (data.status === 'completed') {
      if (pollInterval) clearInterval(pollInterval)
      const path = await getReceiptPathAfterHold()
      if (path) router.push(path)
      else router.push('/my-bookings')
      return
    }
  } catch {
    toast.error('Could not load hold session')
  } finally {
    loading.value = false
  }
}

async function payMyShare() {
  paying.value = true
  try {
    const data = await bookingStore.groupInitiatePayment({ hold_code: holdCode.value })
    const url = data.paystack_authorization_url || bookingStore.paymentUrl
    if (url) window.open(url, '_blank', 'noopener')
    toast.info('Complete payment in the new tab')
  } catch (e) {
    toast.error(getApiErrorMessage(e, 'Payment failed'))
  } finally {
    paying.value = false
  }
}

async function shareCode() {
  const text = `Join my HallPass group hold! Code: ${holdCode.value}`
  if (navigator.share) {
    try {
      await navigator.share({ title: 'HallPass Hold Code', text })
      return
    } catch {
      /* fallback */
    }
  }
  await navigator.clipboard.writeText(holdCode.value)
  toast.success('Code copied to clipboard!')
}

function onTimerExpired() {
  expired.value = true
}

onMounted(() => {
  loadHold()
  pollInterval = setInterval(loadHold, 5000)
})

onUnmounted(() => {
  if (pollInterval) clearInterval(pollInterval)
})
</script>

<template>
  <div class="page-padding has-bottom-nav mx-auto max-w-lg">
    <AppPageHeader title="Group Hold" back-fallback="/home" />
    <AppLoader v-if="loading" label="Loading hold..." />

    <template v-else>
      <div v-if="isHoldSettledOrExpired" class="mb-6 rounded-xl border p-4" :class="bannerClass">
        <p class="font-display font-bold text-sm">{{ bannerTitle }}</p>
        <p class="mt-1 text-xs opacity-90 leading-relaxed">{{ bannerText }}</p>
      </div>

      <h1 class="mb-2 text-center font-display text-xl font-bold">
        {{ isHoldSettledOrExpired ? 'Group Hold Details' : 'Group Hold Active' }}
      </h1>
      <p class="mb-6 text-center text-sm text-[var(--color-text-secondary)]">
        {{ isHoldSettledOrExpired ? 'Final group payment status' : 'Share this code with your group' }}
      </p>

      <HoldCodeDisplay :code="holdCode" class="mb-8" />

      <div v-if="expiresAt && !isHoldSettledOrExpired" class="mb-8 flex justify-center">
        <HoldTimer :expires-at="expiresAt" @expired="onTimerExpired" />
      </div>

      <AppCard class="mb-6">
        <h3 class="mb-4 text-sm font-semibold text-[var(--color-text-secondary)]">Members</h3>
        <div class="flex flex-col gap-3">
          <div
            v-for="(member, i) in members"
            :key="i"
            class="flex items-center justify-between rounded-xl border border-[var(--color-glass-border)] p-3 text-sm bg-white/5"
          >
            <div class="flex items-center gap-3">
              <span
                class="flex h-8 w-8 items-center justify-center rounded-full bg-hp-mid text-xs font-bold"
              >
                {{ (member.student_name || member.name || member.full_name || '?')[0] }}
              </span>
              <div class="flex flex-col">
                <span class="font-medium text-white">{{ member.student_name || member.name || member.full_name || `Member ${i + 1}` }}</span>
                <span class="text-[10px] text-[var(--color-text-muted)] font-mono">{{ member.bed_label }}</span>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <template v-if="isHoldSettledOrExpired">
                <span
                  v-if="member.has_paid"
                  class="inline-flex items-center gap-1 rounded bg-hp-green/20 px-2.5 py-1 text-xs font-semibold text-hp-green border border-hp-green/30 animate-pulse"
                >
                  Booking Confirmed
                </span>
                <span
                  v-else
                  class="inline-flex items-center gap-1 rounded bg-hp-danger/20 px-2.5 py-1 text-xs font-semibold text-hp-danger border border-hp-danger/30"
                >
                  Did not pay
                </span>
                <router-link
                  v-if="member.has_paid && member.student_email === authStore.user?.email"
                  to="/my-bookings"
                  class="text-xs text-hp-blue hover:underline font-medium ml-1"
                >
                  Receipt →
                </router-link>
              </template>
              <template v-else>
                <span v-if="member.has_paid || member.paid" class="text-hp-green flex items-center gap-1 font-medium">
                  <span class="text-sm">✓</span> Paid
                </span>
                <span v-else class="text-[var(--color-text-muted)] flex items-center gap-1 font-medium">
                  <span class="text-xs animate-spin">⏱</span> Pending
                </span>
              </template>
            </div>
          </div>
        </div>
        <p v-if="!members.length" class="text-sm text-[var(--color-text-muted)]">Waiting for members...</p>
      </AppCard>

      <div v-if="!isHoldSettledOrExpired" class="space-y-3">
        <AppButton :loading="paying" @click="payMyShare">Pay My Share</AppButton>
        <AppButton variant="secondary" @click="shareCode">Share Code</AppButton>
      </div>
      <div v-else class="space-y-3">
        <AppButton variant="secondary" class="w-full" @click="router.push('/home')">Go back</AppButton>
      </div>
    </template>

    <AppBottomNav />
  </div>
</template>
