<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import AppButton from '../components/ui/AppButton.vue'

const router = useRouter()
const auth = useAuthStore()

function goDashboard() {
  router.push(auth.isAuthenticated ? auth.getHomeRoute() : '/login')
}
</script>

<template>
  <div class="relative min-h-screen overflow-hidden px-4 pb-12 pt-16">
    <div class="mx-auto max-w-lg text-center">
      <h1 class="text-gradient-logo text-5xl leading-tight md:text-6xl">
        <span class="hall">HALL</span><span class="pass">PASS</span>
      </h1>
      <p class="mt-4 text-lg text-[var(--color-text-secondary)]">
        Smart hostel allocation for Caleb University — book your bed in minutes.
      </p>

      <div class="mt-10 space-y-3">
        <AppButton size="lg" @click="goDashboard">
          {{ auth.isAuthenticated ? 'Go to Dashboard' : 'Sign In' }}
        </AppButton>
        <AppButton v-if="!auth.isAuthenticated" variant="secondary" size="lg" @click="router.push('/register')">
          Create Student Account
        </AppButton>
      </div>

      <div class="mt-14 grid gap-4 text-left">
        <div class="glass-card p-4">
          <p class="font-display font-semibold text-hp-blue">For Students</p>
          <p class="mt-1 text-sm text-[var(--color-text-secondary)]">
            Browse hostels, pick a bed, pay solo or split with your group.
          </p>
        </div>
        <div class="glass-card p-4">
          <p class="font-display font-semibold text-hp-green">For Porters</p>
          <p class="mt-1 text-sm text-[var(--color-text-secondary)]">
            Verify arrivals with QR scan or booking reference.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
