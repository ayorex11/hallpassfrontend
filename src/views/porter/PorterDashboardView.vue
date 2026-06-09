<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { porterAPI } from '../../services/api'
import StatsCard from '../../components/porter/StatsCard.vue'
import BookingRow from '../../components/porter/BookingRow.vue'
import AppButton from '../../components/ui/AppButton.vue'
import AppLoader from '../../components/ui/AppLoader.vue'
import AppModal from '../../components/ui/AppModal.vue'
import AppPageHeader from '../../components/layout/AppPageHeader.vue'

const auth = useAuthStore()
const router = useRouter()

// Dashboard state
const stats = ref(null)
const bookings = ref([])
const filter = ref('all')
const loading = ref(true)
const error = ref(null)
const touchStartY = ref(0)

// Room occupancy state
const rooms = ref([])
const loadingRooms = ref(false)
const showOccupantsModal = ref(false)
const selectedRoom = ref(null)
const occupants = ref([])
const loadingOccupants = ref(false)
const occupantSearch = ref('')

const filters = [
  { id: 'all', label: 'All' },
  { id: 'verified', label: 'Verified' },
  { id: 'unverified', label: 'Unverified' },
]

const filteredBookings = computed(() => {
  if (filter.value === 'verified') return bookings.value.filter((b) => b.verified || b.is_verified)
  if (filter.value === 'unverified') return bookings.value.filter((b) => !b.verified && !b.is_verified)
  return bookings.value
})

const filteredOccupants = computed(() => {
  if (!occupantSearch.value.trim()) return occupants.value
  const q = occupantSearch.value.toLowerCase()
  return occupants.value.filter(
    (o) =>
      o.student_name?.toLowerCase().includes(q) ||
      o.matric_number?.toLowerCase().includes(q),
  )
})

async function loadData() {
  loading.value = true
  error.value = null
  try {
    const [statsRes, bookingsRes] = await Promise.all([
      porterAPI.hostelStats(),
      porterAPI.hostelBookings({}),
    ])
    stats.value = statsRes.data
    bookings.value = Array.isArray(bookingsRes.data)
      ? bookingsRes.data
      : bookingsRes.data?.results || []
  } catch {
    error.value = 'Failed to load dashboard'
  } finally {
    loading.value = false
  }
  loadRooms()
}

async function loadRooms() {
  loadingRooms.value = true
  try {
    const res = await porterAPI.roomList()
    rooms.value = Array.isArray(res.data) ? res.data : []
  } catch {
    rooms.value = []
  } finally {
    loadingRooms.value = false
  }
}

async function openOccupants(room) {
  selectedRoom.value = room
  showOccupantsModal.value = true
  occupants.value = []
  occupantSearch.value = ''
  loadingOccupants.value = true
  try {
    const res = await porterAPI.roomOccupants(room.room_id)
    occupants.value = Array.isArray(res.data) ? res.data : []
  } catch {
    occupants.value = []
  } finally {
    loadingOccupants.value = false
  }
}

onMounted(loadData)

function onTouchStart(e) { touchStartY.value = e.touches[0].clientY }
function onTouchEnd(e) {
  const diff = e.changedTouches[0].clientY - touchStartY.value
  if (diff > 80 && window.scrollY < 10) loadData()
}
</script>

<template>
  <div
    class="page-padding mx-auto max-w-lg pb-8"
    @touchstart="onTouchStart"
    @touchend="onTouchEnd"
  >
    <AppPageHeader
      title="Porter Dashboard"
      :subtitle="auth.user?.porter_profile?.assigned_hostel_name || 'Your Hostel'"
      :show-back="false"
    />

    <AppLoader v-if="loading && !stats" />
    <p v-else-if="error" class="text-hp-danger">{{ error }}</p>

    <template v-else>

      <!-- Stats — 2 columns on mobile -->
      <div class="mb-6 grid grid-cols-2 gap-3">
        <StatsCard label="Total Beds" :value="stats?.total_beds ?? '—'" color="blue" />
        <StatsCard label="Booked" :value="stats?.booked_beds ?? '—'" color="green" icon="check" />
        <StatsCard label="Available" :value="stats?.available_beds ?? '—'" color="accent" />
        <StatsCard label="Verified" :value="stats?.verified_count ?? '—'" color="warn" />
      </div>

      <!-- CTA buttons — stacked on mobile -->
      <div class="mb-6 flex flex-col gap-3">
        <AppButton size="lg" @click="router.push('/porter/verify')">
          Verify Student
        </AppButton>
        <AppButton variant="secondary" @click="auth.logout()">
          Log Out
        </AppButton>
      </div>

      <!-- Booking filter chips -->
      <div class="mb-4 flex gap-2 overflow-x-auto pb-1">
        <button
          v-for="f in filters"
          :key="f.id"
          type="button"
          class="shrink-0 rounded-full px-4 py-2 text-sm min-h-[48px] transition-all"
          :class="filter === f.id
            ? 'bg-hp-blue/15 text-hp-blue border border-hp-blue/35 shadow-[0_0_16px_rgba(56,189,248,0.12)]'
            : 'bg-white/4 text-[var(--color-text-secondary)] border border-white/8'"
          @click="filter = f.id"
        >
          {{ f.label }}
        </button>
      </div>

      <!-- Bookings list -->
      <div class="mb-10 space-y-3">
        <BookingRow
          v-for="booking in filteredBookings"
          :key="booking.id || booking.booking_reference"
          :booking="booking"
        />
        <p v-if="!filteredBookings.length" class="py-8 text-center text-[var(--color-text-secondary)]">
          No bookings in this category.
        </p>
      </div>

      <!-- Room Occupancy header -->
      <div class="mb-3 flex items-center justify-between">
        <h2 class="font-display text-base font-semibold">Room Occupancy</h2>
        <button
          class="flex items-center gap-1.5 rounded-xl border border-hp-blue/30 bg-hp-blue/10 px-3 py-2 text-xs font-semibold text-hp-blue transition-all active:scale-95 min-h-[44px]"
          @click="loadRooms"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
            <path d="M3 3v5h5"/>
          </svg>
          Refresh
        </button>
      </div>

      <!-- Room list -->
      <AppLoader v-if="loadingRooms" label="Loading rooms..." />

      <div v-else-if="!rooms.length" class="glass-card p-4 text-center text-sm text-[var(--color-text-muted)]">
        No room data available.
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="room in rooms"
          :key="room.room_id"
          class="glass-card p-4"
        >
          <div class="flex items-center gap-3">

            <!-- Room info -->
            <div class="min-w-0 flex-1">
              <p class="font-mono font-bold text-hp-blue">Room {{ room.room_number }}</p>
              <p class="text-xs text-[var(--color-text-secondary)]">{{ room.floor_label }}</p>
              <!-- Occupancy progress bar -->
              <div class="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  class="h-full rounded-full bg-hp-green transition-all duration-500"
                  :style="{ width: room.total_beds
                    ? (room.occupied_beds / room.total_beds * 100) + '%'
                    : '0%' }"
                />
              </div>
            </div>

            <!-- Bed count -->
            <div class="shrink-0 text-right">
              <p class="text-sm font-semibold">
                {{ room.occupied_beds }}
                <span class="text-[var(--color-text-muted)]">/ {{ room.total_beds }}</span>
              </p>
              <p class="text-xs text-[var(--color-text-muted)]">occupied</p>
            </div>

            <!-- View button -->
            <button
              class="shrink-0 rounded-xl border border-hp-blue/40 bg-hp-blue/10 px-3 py-2 text-xs font-semibold text-hp-blue min-h-[44px] active:scale-95 transition-transform"
              @click="openOccupants(room)"
            >
              View
            </button>
          </div>
        </div>
      </div>

    </template>

    <!-- Occupants Modal -->
    <AppModal
      v-model="showOccupantsModal"
      :title="`Room ${selectedRoom?.room_number} — Occupants`"
    >
      <div class="mt-3">
        <!-- Search input -->
        <input
          v-model="occupantSearch"
          placeholder="Search by name or matric no..."
          class="mb-4 w-full rounded-xl border border-[var(--color-glass-border)] bg-white/5 px-4 py-3 text-sm outline-none focus:border-hp-blue min-h-[48px]"
        />

        <AppLoader v-if="loadingOccupants" label="Loading occupants..." />

        <div v-else-if="!filteredOccupants.length" class="py-8 text-center text-sm text-[var(--color-text-muted)]">
          {{ occupantSearch ? 'No matching occupants.' : 'No confirmed occupants yet.' }}
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="occupant in filteredOccupants"
            :key="occupant.booking_reference"
            class="rounded-xl border border-white/10 bg-white/5 p-3"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="font-semibold text-sm truncate">{{ occupant.student_name }}</p>
                <p class="font-mono text-xs text-[var(--color-text-secondary)]">{{ occupant.matric_number }}</p>
                <p class="text-xs text-[var(--color-text-muted)] mt-0.5">{{ occupant.phone_number }}</p>
              </div>
              <div class="shrink-0 text-right">
                <p class="font-mono text-xs text-hp-blue">{{ occupant.booking_reference }}</p>
                <p class="text-xs mt-1 text-[var(--color-text-secondary)]">Bed {{ occupant.bed_label }}</p>
                <span
                  class="mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold"
                  :class="occupant.is_verified
                    ? 'bg-hp-green/20 text-hp-green'
                    : 'bg-white/10 text-[var(--color-text-muted)]'"
                >
                  {{ occupant.is_verified ? 'Verified' : 'Pending' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppModal>

  </div>
</template>