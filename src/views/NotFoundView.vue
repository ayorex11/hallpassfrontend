<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import AppButton from '../components/ui/AppButton.vue'

const router = useRouter()
const auth = useAuthStore()

function goHome() {
  router.push(auth.isAuthenticated ? auth.getHomeRoute() : '/login')
}
</script>

<template>
  <div class="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
    <p class="font-display text-8xl font-bold text-hp-blue/30">404</p>
    <h1 class="mt-4 font-display text-2xl font-bold">Page not found</h1>
    <p class="mt-2 text-[var(--color-text-secondary)]">This route doesn't exist in HallPass.</p>
    <AppButton class="mt-8 max-w-xs" variant="secondary" @click="goHome">Go Home</AppButton>
  </div>
</template>
