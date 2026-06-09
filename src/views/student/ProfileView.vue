<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { useToast } from '../../composables/useToast'
import { getApiErrorMessage } from '../../utils/apiError'
import AppButton from '../../components/ui/AppButton.vue'
import AppInput from '../../components/ui/AppInput.vue'
import AppCard from '../../components/ui/AppCard.vue'
import AppBottomNav from '../../components/ui/AppBottomNav.vue'
import AppPageHeader from '../../components/layout/AppPageHeader.vue'

const auth = useAuthStore()
const toast = useToast()

const profile = ref({ full_name: '', phone_number: '' })
const passwordForm = ref({
  current_password: '',
  new_password: '',
  new_password_confirm: '',
})
const savingProfile = ref(false)
const savingPassword = ref(false)
const loggingOut = ref(false)

onMounted(async () => {
  if (auth.user) {
    profile.value.full_name = auth.user.full_name || ''
    profile.value.phone_number = auth.user.phone_number || ''
  }
  try {
    await auth.fetchMe()
    profile.value.full_name = auth.user?.full_name || ''
    profile.value.phone_number = auth.user?.phone_number || ''
  } catch {
    /* use cached */
  }
})

async function saveProfile() {
  savingProfile.value = true
  try {
    await auth.updateProfile(profile.value)
    toast.success('Profile updated')
  } catch (e) {
    toast.error(getApiErrorMessage(e, 'Could not update profile'))
  } finally {
    savingProfile.value = false
  }
}

async function changePassword() {
  savingPassword.value = true
  try {
    await auth.changePassword(passwordForm.value)
    toast.success('Password changed')
    passwordForm.value = { current_password: '', new_password: '', new_password_confirm: '' }
  } catch (e) {
    toast.error(getApiErrorMessage(e, 'Could not change password'))
  } finally {
    savingPassword.value = false
  }
}

async function logout() {
  loggingOut.value = true
  await auth.logout()
}
</script>

<template>
  <div class="page-padding has-bottom-nav mx-auto max-w-lg">
    <AppPageHeader title="Profile" subtitle="Manage your account" back-fallback="/home" />

    <AppCard class="mb-6">
      <p class="text-sm text-[var(--color-text-secondary)]">{{ auth.user?.email }}</p>
      <p v-if="auth.matricNumber" class="mt-1 font-mono text-sm text-hp-blue">{{ auth.matricNumber }}</p>
      <p class="mt-2 text-xs uppercase tracking-wide text-[var(--color-text-muted)]">{{ auth.role }}</p>
    </AppCard>

    <form class="mb-8 space-y-4" @submit.prevent="saveProfile">
      <h2 class="font-display font-bold tracking-tight">Personal Info</h2>
      <AppInput v-model="profile.full_name" label="Full Name" />
      <AppInput v-model="profile.phone_number" label="Phone Number" type="tel" />
      <AppButton type="submit" :loading="savingProfile">Save Profile</AppButton>
    </form>

    <form class="mb-8 space-y-4" @submit.prevent="changePassword">
      <h2 class="font-display font-semibold">Change Password</h2>
      <AppInput v-model="passwordForm.current_password" label="Current Password" type="password" />
      <AppInput v-model="passwordForm.new_password" label="New Password" type="password" />
      <AppInput v-model="passwordForm.new_password_confirm" label="Confirm New Password" type="password" />
      <AppButton type="submit" variant="secondary" :loading="savingPassword">Update Password</AppButton>
    </form>

    <AppButton variant="danger" :loading="loggingOut" @click="logout">Log Out</AppButton>

    <AppBottomNav />
  </div>
</template>
