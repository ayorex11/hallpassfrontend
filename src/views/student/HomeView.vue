<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { useHostelsStore } from '../../stores/hostels'
import { useGreeting } from '../../composables/useGreeting'
import HostelCard from '../../components/hostel/HostelCard.vue'
import AppBottomNav from '../../components/ui/AppBottomNav.vue'
import AppLoader from '../../components/ui/AppLoader.vue'

const auth = useAuthStore()
const hostelsStore = useHostelsStore()
const { greeting } = useGreeting()

const genderFilter = ref('all')
const error = ref(null)

const filters = [
  { id: 'all', label: 'All' },
  { id: 'male', label: 'Male' },
  { id: 'female', label: 'Female' },
]

const filteredHostels = computed(() => {
  if (genderFilter.value === 'all') return hostelsStore.hostels
  return hostelsStore.hostels.filter(
    (h) => (h.gender || '').toLowerCase() === genderFilter.value
  )
})

onMounted(async () => {
  try {
    await hostelsStore.fetchHostels()
  } catch {
    error.value = hostelsStore.error || 'Could not load hostels'
  }
})
</script>

<template>
  <div class="page-padding has-bottom-nav mx-auto max-w-2xl">

    <!-- Header -->
    <header class="mb-7 flex items-center justify-between">
      <div>
        <p class="text-[13px] font-medium text-[var(--color-text-secondary)]">{{ greeting }},</p>
        <h1 class="font-display text-[1.75rem] font-extrabold leading-tight tracking-tight">
          {{ auth.firstName }}
        </h1>
      </div>
      <router-link
        to="/profile"
        class="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/8 bg-white/5 text-[var(--color-text-secondary)] transition-all hover:border-hp-blue/30 hover:text-hp-blue"
        aria-label="Profile"
      >
        <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      </router-link>
    </header>

    <!-- Gender filter chips -->
    <div class="mb-6 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
      <button
        v-for="f in filters"
        :key="f.id"
        type="button"
        class="shrink-0 rounded-full px-5 py-2 text-sm font-semibold min-h-[40px] transition-all duration-200"
        :class="genderFilter === f.id
          ? 'bg-hp-blue/15 text-hp-blue border border-hp-blue/35 shadow-[0_0_16px_rgba(56,189,248,0.15)]'
          : 'bg-white/4 text-[var(--color-text-secondary)] border border-white/8 hover:border-white/15'"
        @click="genderFilter = f.id"
      >
        {{ f.label }}
      </button>
    </div>

    <!-- Section heading -->
    <div class="mb-4 flex items-center justify-between">
      <h2 class="font-display text-base font-bold tracking-wide text-[var(--color-text-primary)]">
        Available Hostels
      </h2>
      <span v-if="filteredHostels.length" class="stat-pill">
        {{ filteredHostels.length }} listed
      </span>
    </div>

    <AppLoader v-if="hostelsStore.loading" label="Loading hostels..." />
    <p v-else-if="error" class="rounded-2xl border border-hp-danger/20 bg-hp-danger/8 p-4 text-center text-sm text-hp-danger">
      {{ error }}
    </p>
    <p v-else-if="!filteredHostels.length" class="py-12 text-center text-[var(--color-text-secondary)]">
      No hostels match this filter.
    </p>
    <div v-else class="space-y-4">
      <HostelCard v-for="hostel in filteredHostels" :key="hostel.id" :hostel="hostel" />
    </div>

    <AppBottomNav />
  </div>
</template>
