<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import AppBadge from '../ui/AppBadge.vue'
import { formatPrice, hostelImage } from '../../utils/format'

const props = defineProps({
  hostel: { type: Object, required: true },
})

const router = useRouter()
const imageError = ref(false)

const available = computed(
  () => props.hostel.available_beds_count ?? props.hostel.available_beds ?? props.hostel.beds_available ?? 0
)
const total = computed(() => props.hostel.total_beds_count ?? props.hostel.total_beds ?? 0)
const price = computed(() => props.hostel.price_per_bed ?? props.hostel.price ?? 0)
const imageSrc = computed(() => hostelImage(props.hostel))

const previewDots = computed(() => {
  const t = total.value || Math.max(available.value, 4)
  const avail = available.value
  const held = Math.max(0, t - avail - Math.floor((t - avail) / 2))
  const booked = Math.max(0, t - avail - held)
  const dots = []
  for (let i = 0; i < Math.min(avail, 8); i++) dots.push('available')
  for (let i = 0; i < Math.min(held, 8 - dots.length); i++) dots.push('held')
  for (let i = 0; i < Math.min(booked, 8 - dots.length); i++) dots.push('booked')
  return dots
})

function navigate() {
  router.push(`/hostels/${props.hostel.id}`)
}

function genderBadge() {
  const g = (props.hostel.gender || '').toLowerCase()
  if (g === 'male') return 'M'
  if (g === 'female') return 'F'
  return 'Mixed'
}

function dotClass(s) {
  if (s === 'held') return 'bg-hp-warn'
  if (s === 'booked') return 'bg-hp-blue/60'
  return 'bg-hp-green'
}
</script>

<template>
  <router-link :to="`/hostels/${hostel.id}`" class="block">
    <article class="glass-card-elevated overflow-hidden transition-all duration-300 active:scale-[0.985]">

      <!-- Image -->
      <div class="relative h-44 w-full overflow-hidden bg-gradient-to-br from-hp-mid to-[#0d1a3a]">
        <img
          v-if="imageSrc && !imageError"
          :src="imageSrc"
          :alt="hostel.name"
          class="h-full w-full object-cover opacity-80"
          @error="imageError = true"
        />
        <div v-else class="flex h-full w-full items-center justify-center">
          <svg class="h-16 w-16 text-[var(--color-text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0H5m14 0V9a2 2 0 00-2-2H7a2 2 0 00-2 2v12" />
          </svg>
        </div>
        <!-- Gradient overlay -->
        <div class="absolute inset-0 bg-gradient-to-t from-[#060818]/80 via-transparent to-transparent" />
        <!-- Gender badge -->
        <span class="absolute right-3 top-3 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
          {{ genderBadge() }}
        </span>
      </div>

      <!-- Content -->
      <div class="p-4">
        <div class="flex items-start justify-between gap-2">
          <h3 class="font-display text-base font-bold leading-snug">{{ hostel.name }}</h3>
          <p class="shrink-0 font-mono text-sm font-bold text-hp-green">
            ₦{{ formatPrice(price) }}
            <span class="text-xs font-normal text-[var(--color-text-muted)]">/bed</span>
          </p>
        </div>

        <!-- Availability bar -->
        <div class="mt-3">
          <div class="mb-1 flex items-center justify-between text-xs text-[var(--color-text-secondary)]">
            <span>Availability</span>
            <span
              :class="available > 0 ? 'text-hp-green' : 'text-hp-danger'"
              class="font-semibold"
            >
              {{ available > 0 ? `${available} beds free` : 'Fully booked' }}
            </span>
          </div>
          <div class="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
            <div
              class="h-full rounded-full transition-all duration-700"
              :class="available > 0 ? 'bg-hp-green shadow-[0_0_8px_rgba(52,211,153,0.5)]' : 'bg-hp-danger'"
              :style="{ width: total ? ((available / total) * 100) + '%' : '0%' }"
            />
          </div>
        </div>
      </div>
    </article>
  </router-link>
</template>
