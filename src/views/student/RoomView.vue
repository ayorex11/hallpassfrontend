<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useHostelsStore } from '../../stores/hostels'
import { useBookingStore } from '../../stores/booking'
import BedGrid from '../../components/booking/BedGrid.vue'
import AppButton from '../../components/ui/AppButton.vue'
import AppLoader from '../../components/ui/AppLoader.vue'
import AppBottomNav from '../../components/ui/AppBottomNav.vue'
import AppPageHeader from '../../components/layout/AppPageHeader.vue'
import { formatPrice } from '../../utils/format'

const route = useRoute()
const router = useRouter()
const hostelsStore = useHostelsStore()
const bookingStore = useBookingStore()

const selectedBedId = ref(null)
const error = ref(null)

const hasExistingBooking = computed(() => bookingStore.myBookings.length > 0)

onMounted(async () => {
  try {
    await Promise.all([
      hostelsStore.fetchRoomDetail(route.params.id),
      hostelsStore.fetchRoomBeds(route.params.id),
      bookingStore.fetchMyBookings(),
    ])
  } catch {
    error.value = 'Failed to load room'
  }
})

function bookSolo() {
  if (!selectedBedId.value) return
  router.push({
    path: `/book/${route.params.id}`,
    query: { mode: 'solo', bed: selectedBedId.value },
  })
}

function bookGroup() {
  router.push({
    path: `/book/${route.params.id}`,
    query: { mode: 'group', bed: selectedBedId.value || undefined },
  })
}
</script>

<template>
  <div class="page-padding has-bottom-nav-actions mx-auto max-w-lg">
    <AppLoader v-if="hostelsStore.loading && !hostelsStore.currentRoom" />

    <template v-else-if="hostelsStore.currentRoom">
      <AppPageHeader
        :title="`Room ${hostelsStore.currentRoom.room_number}`"
        :subtitle="`${hostelsStore.currentRoom.hostel_name} · ₦${formatPrice(hostelsStore.currentRoom.price_per_bed)} per bed`"
        back-fallback="/home"
      />
      <p class="-mt-4 mb-6 text-sm text-[var(--color-text-secondary)]">Select an available bed</p>

      <div
        v-if="hasExistingBooking"
        class="mb-6 rounded-xl border border-hp-blue/30 bg-hp-blue/10 p-4 text-sm"
      >
        <p class="font-medium text-hp-blue">You already have a room booking.</p>
        <p class="mt-1 text-[var(--color-text-secondary)]">
          Each student can only book one bed. View your receipt under My Bookings.
        </p>
        <AppButton class="mt-3" variant="secondary" @click="router.push('/my-bookings')">
          My Bookings
        </AppButton>
      </div>

      <BedGrid
        :beds="hostelsStore.beds"
        :selected-bed-id="selectedBedId"
        @select="selectedBedId = $event"
      />
    </template>

    <p v-else-if="error" class="text-hp-danger">{{ error }}</p>

    <div
      class="fixed bottom-16 left-0 right-0 z-30 border-t border-[var(--color-glass-border)] bg-[var(--color-glass)] p-4 backdrop-blur-glass safe-bottom md:bottom-0 md:static md:mt-8 md:border-0 md:bg-transparent md:p-0"
    >
      <div class="mx-auto flex max-w-lg flex-col gap-2">
        <AppButton :disabled="!selectedBedId || hasExistingBooking" @click="bookSolo">
          Book This Bed
        </AppButton>
        <AppButton variant="secondary" :disabled="hasExistingBooking" @click="bookGroup">
          Book as Group
        </AppButton>
      </div>
    </div>

    <AppBottomNav />
  </div>
</template>
