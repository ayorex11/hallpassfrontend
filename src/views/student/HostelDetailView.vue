<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useHostelsStore } from '../../stores/hostels'
import FloorNav from '../../components/hostel/FloorNav.vue'
import RoomCard from '../../components/hostel/RoomCard.vue'
import AppLoader from '../../components/ui/AppLoader.vue'
import AppBottomNav from '../../components/ui/AppBottomNav.vue'
import AppPageHeader from '../../components/layout/AppPageHeader.vue'
import { formatPrice, hostelImage } from '../../utils/format'

const route = useRoute()
const hostelsStore = useHostelsStore()
const imageError = ref(false)
const error = ref(null)

async function loadRooms() {
  if (!hostelsStore.currentFloor) return
  try {
    await hostelsStore.fetchRooms(route.params.id, hostelsStore.currentFloor.id)
  } catch {
    error.value = 'Failed to load rooms'
  }
}

async function init() {
  error.value = null
  imageError.value = false
  try {
    await hostelsStore.fetchHostelDetail(route.params.id)
    await hostelsStore.fetchFloors(route.params.id)
    await loadRooms()
  } catch {
    error.value = hostelsStore.error || 'Failed to load hostel'
  }
}

onMounted(init)

watch(
  () => hostelsStore.currentFloor?.id,
  () => loadRooms()
)

function onFloorSelect(floor) {
  hostelsStore.setCurrentFloor(floor)
}
</script>

<template>
  <div class="page-padding has-bottom-nav mx-auto max-w-2xl">
    <AppPageHeader
      v-if="hostelsStore.currentHostel"
      :title="hostelsStore.currentHostel.name"
      back-fallback="/home"
      class="!mb-4"
    />

    <AppLoader v-if="hostelsStore.loading && !hostelsStore.currentHostel" />

    <template v-else-if="hostelsStore.currentHostel">
      <div class="relative -mx-4 mb-6 h-[200px] overflow-hidden md:mx-0 md:rounded-2xl">
        <img
          v-if="hostelImage(hostelsStore.currentHostel) && !imageError"
          :src="hostelImage(hostelsStore.currentHostel)"
          :alt="hostelsStore.currentHostel.name"
          class="h-full w-full object-cover"
          @error="imageError = true"
        />
        <div
          v-else
          class="h-full w-full bg-gradient-to-br from-hp-mid via-hp-bg to-black"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-hp-bg/90 to-transparent" />
      </div>

      <div class="mb-6">
        <p class="font-display text-xl font-bold text-hp-green">
          ₦{{ formatPrice(hostelsStore.currentHostel.price_per_bed) }} / bed
        </p>
        <p class="mt-1 text-sm text-[var(--color-text-secondary)]">
          {{ hostelsStore.currentHostel.available_beds_count ?? 0 }} beds available hostel-wide
        </p>
        <p class="mt-2 text-sm text-[var(--color-text-secondary)]">
          {{ hostelsStore.currentHostel.description }}
        </p>
      </div>

      <FloorNav
        :floors="hostelsStore.floors"
        :current-floor-id="hostelsStore.currentFloor?.id"
        @select="onFloorSelect"
      />

      <h2 class="mb-4 mt-6 font-display font-bold tracking-tight">Rooms</h2>
      <p v-if="error" class="text-hp-danger">{{ error }}</p>
      <div v-else-if="hostelsStore.loading" class="py-8">
        <AppLoader size="sm" />
      </div>
      <div v-else-if="!hostelsStore.rooms.length" class="text-center text-[var(--color-text-secondary)]">
        No rooms on this floor.
      </div>
      <div v-else class="grid grid-cols-2 gap-3">
        <RoomCard v-for="room in hostelsStore.rooms" :key="room.id" :room="room" />
      </div>
    </template>

    <p v-else-if="error" class="text-center text-hp-danger">{{ error }}</p>

    <AppBottomNav />
  </div>
</template>
