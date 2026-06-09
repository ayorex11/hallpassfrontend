<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route  = useRoute()
const router = useRouter()

const items = [
  { name: 'home',     label: 'Home',     path: '/home',        icon: 'home' },
  { name: 'bookings', label: 'Bookings', path: '/my-bookings', icon: 'bed' },
  { name: 'profile',  label: 'Profile',  path: '/profile',     icon: 'person' },
]

const activePath = computed(() => route.path)

function isActive(item) {
  if (item.path === '/my-bookings') return activePath.value.startsWith('/my-bookings') || activePath.value.startsWith('/receipt')
  if (item.path === '/profile')     return activePath.value === '/profile'
  return activePath.value === item.path
}
</script>

<template>
  <nav class="fixed bottom-0 left-0 right-0 z-40 safe-bottom">
    <!-- frosted bar -->
    <div class="mx-3 mb-3 overflow-hidden rounded-2xl border border-white/8 bg-[rgba(6,8,24,0.82)] shadow-[0_-4px_32px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
      <div class="flex items-stretch justify-around px-2 py-1">
        <button
          v-for="item in items"
          :key="item.name"
          type="button"
          class="relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl transition-all duration-200"
          :class="isActive(item) ? 'text-hp-green' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'"
          @click="router.push(item.path)"
        >
          <!-- Active indicator pill -->
          <div
            v-if="isActive(item)"
            class="absolute inset-x-2 top-1 h-px rounded-full bg-hp-green shadow-[0_0_8px_rgba(52,211,153,0.8)]"
          />

          <!-- Icons -->
          <svg v-if="item.icon === 'home'" class="h-[22px] w-[22px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <svg v-else-if="item.icon === 'bed'" class="h-[22px] w-[22px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 7v11m0-4h18m0 0V7M3 11h18M7 7V5a2 2 0 012-2h6a2 2 0 012 2v2" />
          </svg>
          <svg v-else class="h-[22px] w-[22px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
            <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>

          <span class="text-[10px] font-semibold tracking-wide">{{ item.label }}</span>
        </button>
      </div>
    </div>
  </nav>
</template>
