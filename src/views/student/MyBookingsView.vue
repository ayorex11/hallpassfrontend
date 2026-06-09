<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useBookingStore } from '../../stores/booking'
import { bookingAPI } from '../../services/api'
import AppBadge from '../../components/ui/AppBadge.vue'
import AppLoader from '../../components/ui/AppLoader.vue'
import AppButton from '../../components/ui/AppButton.vue'
import AppBottomNav from '../../components/ui/AppBottomNav.vue'
import AppPageHeader from '../../components/layout/AppPageHeader.vue'

const bookingStore = useBookingStore()
const router = useRouter()

const activeTab = ref('current')
const history = ref([])
const loadingHistory = ref(false)

onMounted(() => bookingStore.fetchMyBookings())

async function loadHistory() {
  if (history.value.length) return
  loadingHistory.value = true
  try {
    const res = await bookingAPI.bookingHistory()
    history.value = Array.isArray(res.data) ? res.data : []
  } catch {
    history.value = []
  } finally {
    loadingHistory.value = false
  }
}

function onTabChange(tab) {
  activeTab.value = tab
  if (tab === 'history') loadHistory()
}

function statusFor(booking) {
  if (booking.verified || booking.is_verified || booking.status === 'verified') return 'verified'
  return 'confirmed'
}

function openReceipt(ref) {
  router.push(`/receipt/${ref}`)
}
</script>

<template>
  <div class="page-padding has-bottom-nav mx-auto max-w-lg">
    <AppPageHeader title="My Bookings" back-fallback="/home" />

    <!-- Tab switcher -->
    <div class="mb-5 flex rounded-2xl border border-[var(--color-glass-border)] bg-white/5 p-1">
      <button
        class="flex-1 rounded-xl py-3 text-sm font-semibold transition-all min-h-[48px]"
        :class="activeTab === 'current'
          ? 'bg-hp-blue text-white shadow-lg'
          : 'text-[var(--color-text-secondary)]'"
        @click="onTabChange('current')"
      >
        Current
      </button>
      <button
        class="flex-1 rounded-xl py-3 text-sm font-semibold transition-all min-h-[48px]"
        :class="activeTab === 'history'
          ? 'bg-hp-blue text-white shadow-lg'
          : 'text-[var(--color-text-secondary)]'"
        @click="onTabChange('history')"
      >
        History
      </button>
    </div>

    <!-- CURRENT TAB -->
    <div v-if="activeTab === 'current'">
      <AppLoader v-if="bookingStore.loading" label="Loading bookings..." />

      <div v-else-if="!bookingStore.myBookings.length" class="py-16 text-center">
        <svg class="mx-auto h-20 w-20 text-[var(--color-text-muted)]" viewBox="0 0 120 120" fill="none">
          <rect x="20" y="50" width="80" height="40" rx="4" stroke="currentColor" stroke-width="2" />
          <path d="M20 60h80" stroke="currentColor" stroke-width="2" />
          <text x="60" y="85" text-anchor="middle" fill="currentColor" font-size="24">?</text>
        </svg>
        <p class="mt-4 font-display text-lg font-semibold">No bookings yet</p>
        <p class="mt-2 text-sm text-[var(--color-text-secondary)]">Browse hostels to reserve your bed</p>
        <AppButton class="mt-6 mx-auto max-w-xs" @click="router.push('/home')">
          Browse Hostels
        </AppButton>
      </div>

      <div v-else class="space-y-4">
        <article
          v-for="booking in bookingStore.myBookings"
          :key="booking.id || booking.booking_reference"
          class="glass-card-elevated cursor-pointer p-4 transition-transform active:scale-[0.98]"
          @click="openReceipt(booking.booking_reference || booking.reference)"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="font-display font-semibold truncate">{{ booking.hostel_name }}</p>
              <p class="text-sm text-[var(--color-text-secondary)]">
                Room {{ booking.room_number }} · {{ booking.bed_label }}
              </p>
            </div>
            <AppBadge :status="statusFor(booking)" />
          </div>
          <p class="mt-3 font-mono text-sm text-hp-blue">
            {{ booking.booking_reference || booking.reference }}
          </p>
        </article>
      </div>
    </div>

    <!-- HISTORY TAB -->
    <div v-if="activeTab === 'history'">
      <AppLoader v-if="loadingHistory" label="Loading history..." />

      <div v-else-if="!history.length" class="py-16 text-center">
        <p class="font-display text-lg font-semibold">No booking history yet</p>
        <p class="mt-2 text-sm text-[var(--color-text-secondary)]">
          Your past bookings will appear here after each semester reset.
        </p>
      </div>

      <div v-else class="space-y-4">
        <article
          v-for="archive in history"
          :key="archive.id"
          class="glass-card p-4 opacity-80"
        >
          <!-- Semester badge -->
          <span class="mb-3 inline-block rounded-full bg-hp-blue/20 px-3 py-1 text-xs font-semibold text-hp-blue">
            {{ archive.semester_label }}
          </span>

          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="font-display font-semibold truncate">{{ archive.hostel_name }}</p>
              <p class="text-sm text-[var(--color-text-secondary)]">
                Room {{ archive.room_number }} · {{ archive.bed_label }}
              </p>
              <p class="mt-2 font-mono text-xs text-[var(--color-text-muted)]">
                {{ archive.booking_reference }}
              </p>
            </div>
            <p class="shrink-0 text-sm font-semibold text-hp-green">
              ₦{{ Number(archive.amount_paid).toLocaleString() }}
            </p>
          </div>
        </article>
      </div>
    </div>

    <AppBottomNav />
  </div>
</template>