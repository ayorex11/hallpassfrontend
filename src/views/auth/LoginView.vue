<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { useKeyboardPadding } from '../../composables/useKeyboardPadding'
import { getApiErrorMessage } from '../../utils/apiError'
import AppButton from '../../components/ui/AppButton.vue'
import AppInput from '../../components/ui/AppInput.vue'
import AppCard from '../../components/ui/AppCard.vue'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const { padBottom } = useKeyboardPadding()

async function onSubmit() {
  error.value = ''
  loading.value = true
  try {
    const role = await auth.login({ email: email.value, password: password.value })
    const redirect = route.query.redirect
    if (redirect && typeof redirect === 'string') {
      router.push(redirect)
    } else if (role === 'admin') {
      router.push('/admin')
    } else if (role === 'porter') {
      router.push('/porter')
    } else {
      router.push('/home')
    }
  } catch (e) {
    error.value = getApiErrorMessage(e, 'Invalid email or password')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div
    class="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4"
    :style="{ paddingBottom: padBottom || undefined }"
  >
    <!-- Atmospheric orbs -->
    <div class="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-hp-blue/10 blur-[120px]" />
    <div class="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-hp-green/8 blur-[100px]" />

    <div class="relative w-full max-w-sm">
      <!-- Back link -->
      <router-link to="/" class="mb-6 inline-flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)] hover:text-hp-blue transition-colors">
        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to home
      </router-link>

      <!-- Logo -->
      <div class="mb-8 text-center">
        <h1 class="text-gradient-logo text-5xl tracking-tight">
          <span class="hall">HALL</span><span class="pass">PASS</span>
        </h1>
        <p class="mt-2 text-sm text-[var(--color-text-secondary)]">Caleb University · Hostel Booking</p>
      </div>

      <!-- Card -->
      <div class="glass-card-elevated p-7">
        <h2 class="mb-5 font-display text-xl font-bold">Sign in to your account</h2>

        <form class="space-y-4" @submit.prevent="onSubmit">
          <AppInput v-model="email" label="Email address" type="email" autocomplete="email" />
          <AppInput v-model="password" label="Password" type="password" autocomplete="current-password" />

          <div
            v-if="error"
            class="flex items-center gap-2 rounded-xl border border-hp-danger/25 bg-hp-danger/10 px-4 py-3 text-sm text-hp-danger"
          >
            <svg class="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3m0 3h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
            {{ error }}
          </div>

          <AppButton type="submit" :loading="loading" class="mt-2">Sign In</AppButton>
        </form>

        <div class="mt-6 border-t border-white/6 pt-5 text-center text-sm text-[var(--color-text-secondary)]">
          New student?
          <router-link to="/register" class="ml-1 font-semibold text-hp-blue hover:text-hp-blue/80 transition-colors">
            Create account →
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>
