<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useKeyboardPadding } from '../../composables/useKeyboardPadding'
import { authAPI } from '../../services/api'
import { useToast } from '../../composables/useToast'
import AppButton from '../../components/ui/AppButton.vue'
import AppInput from '../../components/ui/AppInput.vue'
import AppCard from '../../components/ui/AppCard.vue'

const router = useRouter()
const toast = useToast()

const { padBottom } = useKeyboardPadding()
const step = ref(1)
const loading = ref(false)
const errors = ref({})

const fieldErrors = ref({
  full_name: '',
  email: '',
  matric_number: '',
  phone_number: '',
  password: '',
  password_confirm: '',
})

const nonFieldErrors = ref('')

const form = ref({
  full_name: '',
  email: '',
  phone_number: '',
  matric_number: '',
  password: '',
  password_confirm: '',
})

function nextStep() {
  errors.value = {}
  fieldErrors.value = {
    full_name: '',
    email: '',
    matric_number: '',
    phone_number: '',
    password: '',
    password_confirm: '',
  }
  nonFieldErrors.value = ''
  
  if (!form.value.full_name || !form.value.email || !form.value.phone_number) {
    errors.value.general = 'Please fill in all fields'
    return
  }
  step.value = 2
}

function clearError(key) {
  if (fieldErrors.value[key]) {
    fieldErrors.value[key] = ''
  }
  nonFieldErrors.value = ''
}

async function onSubmit() {
  errors.value = {}
  fieldErrors.value = {
    full_name: '',
    email: '',
    matric_number: '',
    phone_number: '',
    password: '',
    password_confirm: '',
  }
  nonFieldErrors.value = ''

  if (form.value.password !== form.value.password_confirm) {
    fieldErrors.value.password_confirm = 'Passwords do not match'
    nonFieldErrors.value = 'Passwords do not match'
    toast.error('Please fix the errors below')
    return
  }
  loading.value = true
  try {
    await authAPI.registerStudent(form.value)
    toast.success('Account created! Please sign in.')
    router.push('/login')
  } catch (e) {
    if (e.response?.status === 400 && typeof e.response.data === 'object') {
      const errData = e.response.data
      let hasFieldErrors = false
      Object.keys(errData).forEach(key => {
        if (fieldErrors.value[key] !== undefined) {
          fieldErrors.value[key] = Array.isArray(errData[key]) ? errData[key][0] : errData[key]
          hasFieldErrors = true
        }
      })
      if (errData.non_field_errors) {
        nonFieldErrors.value = Array.isArray(errData.non_field_errors) ? errData.non_field_errors[0] : errData.non_field_errors
      }
      if (hasFieldErrors) {
        toast.error('Please fix the errors below')
      }
    } else {
      const data = e.response?.data || {}
      nonFieldErrors.value = data.detail || data.message || 'Registration failed'
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div
    class="flex min-h-screen items-center justify-center px-4 py-8"
    :style="{ paddingBottom: padBottom || undefined }"
  >
    <AppCard class="w-full max-w-sm" :hover="false">
      <router-link to="/" class="mb-4 inline-flex text-sm text-hp-blue hover:underline">← Back to home</router-link>
      <h1 class="mb-2 text-center font-display text-2xl font-bold">Create Account</h1>
      <p class="mb-6 text-center text-sm text-[var(--color-text-secondary)]">Step {{ step }} of 2</p>

      <div class="mb-6 h-1.5 overflow-hidden rounded-full bg-hp-mid">
        <div
          class="h-full rounded-full bg-gradient-to-r from-hp-blue to-hp-green transition-all duration-300"
          :style="{ width: step === 1 ? '50%' : '100%' }"
        />
      </div>

      <Transition name="step-slide" mode="out-in">
        <form v-if="step === 1" key="step1" class="space-y-4" @submit.prevent="nextStep">
          <div v-if="nonFieldErrors" class="rounded-lg bg-hp-danger/10 px-3 py-2 text-sm text-hp-danger">
            {{ nonFieldErrors }}
          </div>
          <AppInput v-model="form.full_name" label="Full Name" :error="fieldErrors.full_name" @input="clearError('full_name')" />
          <AppInput v-model="form.email" label="Email" type="email" :error="fieldErrors.email" @input="clearError('email')" />
          <AppInput v-model="form.phone_number" label="Phone Number" type="tel" :error="fieldErrors.phone_number" @input="clearError('phone_number')" />
          <p v-if="errors.general" class="text-sm text-hp-danger">{{ errors.general }}</p>
          <AppButton type="submit">Continue</AppButton>
        </form>

        <form v-else key="step2" class="space-y-4" @submit.prevent="onSubmit">
          <div v-if="nonFieldErrors" class="rounded-lg bg-hp-danger/10 px-3 py-2 text-sm text-hp-danger">
            {{ nonFieldErrors }}
          </div>
          <AppInput v-model="form.matric_number" label="Matric Number" :error="fieldErrors.matric_number" @input="clearError('matric_number')" />
          <AppInput v-model="form.password" label="Password" type="password" :error="fieldErrors.password" @input="clearError('password')" />
          <AppInput
            v-model="form.password_confirm"
            label="Confirm Password"
            type="password"
            :error="fieldErrors.password_confirm"
            @input="clearError('password_confirm')"
          />
          <p v-if="errors.general || errors.detail" class="text-sm text-hp-danger">
            {{ errors.general || errors.detail }}
          </p>
          <div class="flex gap-3">
            <AppButton variant="secondary" type="button" class="!w-auto flex-1" @click="step = 1">Back</AppButton>
            <AppButton type="submit" :loading="loading" class="flex-1">Register</AppButton>
          </div>
        </form>
      </Transition>

      <p class="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
        Already have an account?
        <router-link to="/login" class="text-hp-blue hover:underline">Sign in</router-link>
      </p>
    </AppCard>
  </div>
</template>
