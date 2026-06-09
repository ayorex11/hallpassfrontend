<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAdminStore } from '../../stores/admin'
import { useAuthStore } from '../../stores/auth'
import { useToast } from '../../composables/useToast'
import { getApiErrorMessage } from '../../utils/apiError'
import { formatPrice } from '../../utils/format'
import AppButton from '../../components/ui/AppButton.vue'
import AppInput from '../../components/ui/AppInput.vue'
import AppCard from '../../components/ui/AppCard.vue'
import AppLoader from '../../components/ui/AppLoader.vue'
import AppModal from '../../components/ui/AppModal.vue'
import AppPageHeader from '../../components/layout/AppPageHeader.vue'
import { adminAPI } from '../../services/api'

const admin = useAdminStore()
const auth = useAuthStore()
const router = useRouter()
const toast = useToast()

const tab = ref('hostel')

const hostelForm = ref({
  name: '',
  gender: 'male',
  description: '',
  price_per_bed: '',
  is_active: true,
  imageFile: null,
})
const floorForm = ref({ floor_number: 0, label: 'Ground Floor' })
const roomForm = ref({ room_number: '', total_beds: 4, imageFile: null })
const bedLabels = ref('A, B, C, D')
const porterForm = ref({
  full_name: '',
  email: '',
  phone_number: '',
  assigned_hostel_id: null,
  password: '',
  password_confirm: '',
})

const loading = ref(false)

// Semester Reset
const semesterLabel = ref('')
const showResetModal = ref(false)
const currentBookingCount = ref(0)
const loadingReset = ref(false)
const resetSuccessMessage = ref('')
const resetsHistory = ref([])

// Porter Management
const portersList = ref([])
const showAssignModal = ref(false)
const selectedPorter = ref(null)
const assignedHostelId = ref(null)
const loadingPorters = ref(false)

// Booking Archive
const bookingHistory = ref([])
const searchQuery = ref('')
const selectedSemesterFilter = ref('')
const archivePage = ref(1)
const archiveTotalPages = ref(1)
const uniqueSemesterLabels = ref([])
const loadingArchive = ref(false)

async function fetchResetsHistory() {
  try {
    const { data } = await adminAPI.listSemesterResets()
    resetsHistory.value = Array.isArray(data) ? data : []
  } catch (e) {
    console.error(e)
  }
}

async function fetchPorters() {
  loadingPorters.value = true
  try {
    const { data } = await adminAPI.listPorters()
    portersList.value = Array.isArray(data) ? data : []
  } catch (e) {
    toast.error('Failed to load porters')
  } finally {
    loadingPorters.value = false
  }
}

async function fetchArchive() {
  loadingArchive.value = true
  try {
    const params = {
      page: archivePage.value,
      search: searchQuery.value,
      semester_label: selectedSemesterFilter.value,
    }
    const { data } = await adminAPI.listArchive(params)
    bookingHistory.value = data.results || []
    archiveTotalPages.value = data.total_pages || 1
  } catch (e) {
    toast.error('Failed to load booking history')
  } finally {
    loadingArchive.value = false
  }
}

async function fetchUniqueSemesters() {
  const unique = new Set()
  resetsHistory.value.forEach((r) => unique.add(r.semester_label))
  uniqueSemesterLabels.value = Array.from(unique)
}

async function openResetModal() {
  const label = semesterLabel.value.trim()
  if (!label) {
    toast.warning('Please enter a semester label first')
    return
  }
  try {
    let activeBookings = 0
    admin.hostels.forEach((h) => {
      activeBookings += (h.total_beds_count || 0) - (h.available_beds_count || 0)
    })
    currentBookingCount.value = activeBookings
  } catch {
    currentBookingCount.value = 0
  }
  showResetModal.value = true
}

async function triggerReset() {
  showResetModal.value = false
  loadingReset.value = true
  resetSuccessMessage.value = ''
  try {
    const res = await adminAPI.triggerSemesterReset({ semester_label: semesterLabel.value.trim() })
    const data = res.data
    const message = res.apiMessage
    resetSuccessMessage.value =
      message ||
      `Reset complete! ${data.bookings_archived} bookings archived. ${data.beds_reset} beds are now available.`
    toast.success('Semester reset completed successfully!')
    semesterLabel.value = ''
    await Promise.all([admin.fetchHostels(), fetchResetsHistory(), fetchArchive(), fetchUniqueSemesters()])
  } catch (e) {
    toast.error(getApiErrorMessage(e, 'Semester reset failed'))
  } finally {
    loadingReset.value = false
  }
}

function openAssignModal(porter) {
  selectedPorter.value = porter
  assignedHostelId.value = porter.assigned_hostel_id || null
  showAssignModal.value = true
}

async function savePorterAssignment() {
  if (!selectedPorter.value) return
  loading.value = true
  try {
    await adminAPI.assignPorterHostel(selectedPorter.value.id, {
      hostel_id: assignedHostelId.value ? Number(assignedHostelId.value) : null,
    })
    toast.success('Porter hostel assignment updated!')
    showAssignModal.value = false
    await fetchPorters()
  } catch (e) {
    toast.error(getApiErrorMessage(e, 'Failed to assign porter'))
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await admin.fetchHostels()
  await Promise.all([fetchResetsHistory(), fetchPorters(), fetchArchive()])
  await fetchUniqueSemesters()
})

watch(
  () => admin.selectedHostelId,
  (id) => { if (id) admin.fetchFloors(id) },
)

watch(
  () => admin.selectedFloorId,
  (id) => { if (id && admin.selectedHostelId) admin.fetchRooms(admin.selectedHostelId, id) },
)

watch(
  () => admin.selectedRoomId,
  (id) => { if (id) admin.fetchBeds(id) },
)

watch([searchQuery, selectedSemesterFilter], () => {
  archivePage.value = 1
  fetchArchive()
})

async function submitHostel() {
  loading.value = true
  try {
    const fd = new FormData()
    fd.append('name', hostelForm.value.name)
    fd.append('gender', hostelForm.value.gender)
    fd.append('description', hostelForm.value.description)
    fd.append('price_per_bed', String(hostelForm.value.price_per_bed))
    fd.append('is_active', hostelForm.value.is_active ? 'true' : 'false')
    if (hostelForm.value.imageFile) fd.append('image', hostelForm.value.imageFile)
    await admin.createHostel(fd)
    toast.success('Hostel created')
    hostelForm.value = { name: '', gender: 'male', description: '', price_per_bed: '', is_active: true, imageFile: null }
  } catch (e) {
    toast.error(getApiErrorMessage(e, 'Failed to create hostel'))
  } finally {
    loading.value = false
  }
}

async function submitFloor() {
  if (!admin.selectedHostelId) return toast.warning('Select a hostel first')
  loading.value = true
  try {
    await admin.createFloor(admin.selectedHostelId, {
      floor_number: Number(floorForm.value.floor_number),
      label: floorForm.value.label,
    })
    toast.success('Floor created')
  } catch (e) {
    toast.error(getApiErrorMessage(e, 'Failed to create floor'))
  } finally {
    loading.value = false
  }
}

async function submitRoom() {
  if (!admin.selectedFloorId) return toast.warning('Select a floor first')
  loading.value = true
  try {
    const fd = new FormData()
    fd.append('room_number', roomForm.value.room_number)
    fd.append('total_beds', String(roomForm.value.total_beds))
    if (roomForm.value.imageFile) fd.append('image', roomForm.value.imageFile)
    await admin.createRoom(admin.selectedFloorId, fd)
    toast.success('Room created')
    roomForm.value = { room_number: '', total_beds: 4, imageFile: null }
  } catch (e) {
    toast.error(getApiErrorMessage(e, 'Failed to create room'))
  } finally {
    loading.value = false
  }
}

async function submitBeds() {
  if (!admin.selectedRoomId) return toast.warning('Select a room first')
  const labels = bedLabels.value.split(',').map((s) => s.trim()).filter(Boolean)
  if (!labels.length) return toast.warning('Enter at least one bed label')
  loading.value = true
  try {
    await admin.createBeds(admin.selectedRoomId, labels)
    toast.success('Beds created')
  } catch (e) {
    toast.error(getApiErrorMessage(e, 'Failed to create beds'))
  } finally {
    loading.value = false
  }
}

async function submitPorter() {
  loading.value = true
  try {
    await admin.createPorter({
      ...porterForm.value,
      assigned_hostel_id: porterForm.value.assigned_hostel_id
        ? Number(porterForm.value.assigned_hostel_id)
        : null,
    })
    toast.success('Porter account created')
    porterForm.value = { full_name: '', email: '', phone_number: '', assigned_hostel_id: null, password: '', password_confirm: '' }
    await fetchPorters()
  } catch (e) {
    toast.error(getApiErrorMessage(e, 'Failed to create porter'))
  } finally {
    loading.value = false
  }
}

async function logout() {
  await auth.logout()
}

function prevArchivePage() {
  if (archivePage.value > 1) { archivePage.value--; fetchArchive() }
}

function nextArchivePage() {
  if (archivePage.value < archiveTotalPages.value) { archivePage.value++; fetchArchive() }
}
</script>

<template>
  <div class="page-padding mx-auto max-w-4xl pb-12">

    <!-- Semester reset loading overlay -->
    <div
      v-if="loadingReset"
      class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md"
    >
      <AppLoader label="Archiving bookings and resetting beds..." />
    </div>

    <AppPageHeader
      :title="`HallPass Admin — ${auth.firstName}`"
      subtitle="Manage semester resets, porter assignments, bookings & hostels"
      :show-back="false"
    />

    <!-- Tab bar — scrollable on mobile -->
    <div class="mb-6 flex flex-wrap gap-2">
      <button
        v-for="t in [
          { id: 'hostel', label: 'Hostel' },
          { id: 'floor', label: 'Floor' },
          { id: 'room', label: 'Room' },
          { id: 'bed', label: 'Bed' },
          { id: 'porters', label: 'Porter Allocation' },
          { id: 'semester_reset', label: 'Semester Reset' },
          { id: 'history', label: 'Booking History' },
        ]"
        :key="t.id"
        type="button"
        class="rounded-full px-4 py-2 text-sm capitalize min-h-[44px] transition-all"
        :class="tab === t.id
          ? 'bg-hp-blue/25 text-hp-blue border border-hp-blue/50'
          : 'glass-card text-[var(--color-text-secondary)] hover:bg-white/5'"
        @click="tab = t.id"
      >
        {{ t.label }}
      </button>
      <AppButton variant="ghost" size="sm" class="!w-auto ml-auto" @click="logout">Logout</AppButton>
    </div>

    <!-- ── HOSTEL ── -->
    <section v-if="tab === 'hostel'" class="space-y-6 animate-fade-in">
      <AppCard>
        <h2 class="mb-4 font-display font-semibold">Add Hostel</h2>
        <form class="space-y-3" @submit.prevent="submitHostel">
          <AppInput v-model="hostelForm.name" label="Hostel Name" />
          <label class="block text-sm text-[var(--color-text-secondary)]">Gender</label>
          <select
            v-model="hostelForm.gender"
            class="w-full rounded-xl border border-[var(--color-glass-border)] bg-[rgba(4,20,40,0.8)] px-4 py-3 text-[var(--color-text-primary)]"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="mixed">Mixed</option>
          </select>
          <AppInput v-model="hostelForm.description" label="Description" />
          <AppInput v-model="hostelForm.price_per_bed" label="Price per Bed (₦)" type="number" />
          <div>
            <label class="block text-sm text-[var(--color-text-secondary)]">Hostel Image</label>
            <input
              type="file"
              accept="image/*"
              class="mt-2 w-full rounded-xl border border-[var(--color-glass-border)] bg-[rgba(4,20,40,0.8)] px-3 py-3 text-[var(--color-text-primary)]"
              @change="hostelForm.imageFile = ($event.target.files && $event.target.files[0]) || null"
            />
          </div>
          <AppButton type="submit" :loading="loading">Create Hostel</AppButton>
        </form>
      </AppCard>

      <div>
        <h3 class="mb-3 font-display font-semibold">Existing Hostels</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            v-for="h in admin.hostels"
            :key="h.id"
            type="button"
            class="glass-card w-full p-4 text-left transition-colors hover:bg-white/5"
            :class="admin.selectedHostelId === h.id ? 'ring-2 ring-hp-blue' : ''"
            @click="admin.selectedHostelId = h.id; tab = 'floor'"
          >
            <p class="font-semibold text-white">{{ h.name }}</p>
            <p class="text-sm text-hp-green">₦{{ formatPrice(h.price_per_bed) }} / bed</p>
            <p class="text-xs text-[var(--color-text-muted)]">
              {{ h.available_beds_count ?? 0 }} / {{ h.total_beds_count ?? 0 }} beds available
            </p>
          </button>
        </div>
      </div>
    </section>

    <!-- ── FLOOR ── -->
    <section v-else-if="tab === 'floor'" class="space-y-6 animate-fade-in">
      <AppCard>
        <h2 class="mb-2 font-display font-semibold">Add Floor</h2>
        <p class="mb-4 text-sm text-[var(--color-text-secondary)]">
          Hostel: {{ admin.hostels.find((h) => h.id === admin.selectedHostelId)?.name || 'Select below' }}
        </p>
        <select
          v-model="admin.selectedHostelId"
          class="mb-4 w-full rounded-xl border border-[var(--color-glass-border)] bg-[rgba(4,20,40,0.8)] px-4 py-3"
        >
          <option :value="null">Select hostel</option>
          <option v-for="h in admin.hostels" :key="h.id" :value="h.id">{{ h.name }}</option>
        </select>
        <form class="space-y-3" @submit.prevent="submitFloor">
          <AppInput v-model="floorForm.floor_number" label="Floor Number" type="number" />
          <AppInput v-model="floorForm.label" label="Label (e.g. Ground Floor)" />
          <AppButton type="submit" :loading="loading">Create Floor</AppButton>
        </form>
      </AppCard>

      <div v-if="admin.floors.length" class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <button
          v-for="f in admin.floors"
          :key="f.id"
          type="button"
          class="glass-card w-full p-4 text-left hover:bg-white/5"
          :class="admin.selectedFloorId === f.id ? 'ring-2 ring-hp-green' : ''"
          @click="admin.selectedFloorId = f.id; tab = 'room'"
        >
          {{ f.label }} ({{ f.floor_number }})
        </button>
      </div>
    </section>

    <!-- ── ROOM ── -->
    <section v-else-if="tab === 'room'" class="space-y-6 animate-fade-in">
      <AppCard>
        <h2 class="mb-4 font-display font-semibold">Add Room</h2>
        <select
          v-model="admin.selectedFloorId"
          class="mb-4 w-full rounded-xl border border-[var(--color-glass-border)] bg-[rgba(4,20,40,0.8)] px-4 py-3"
        >
          <option :value="null">Select floor</option>
          <option v-for="f in admin.floors" :key="f.id" :value="f.id">{{ f.label }}</option>
        </select>
        <form class="space-y-3" @submit.prevent="submitRoom">
          <AppInput v-model="roomForm.room_number" label="Room Number" />
          <AppInput v-model="roomForm.total_beds" label="Total Beds" type="number" />
          <div>
            <label class="block text-sm text-[var(--color-text-secondary)] mb-1">Room Image (optional)</label>
            <input
              type="file"
              accept="image/*"
              class="w-full rounded-xl border border-[var(--color-glass-border)] bg-[rgba(4,20,40,0.8)] px-3 py-3 text-[var(--color-text-primary)] text-sm"
              @change="roomForm.imageFile = ($event.target.files && $event.target.files[0]) || null"
            />
            <p class="mt-1 text-xs text-[var(--color-text-muted)]">
              Students will see this image before booking. Recommended: a clear photo of the room interior.
            </p>
          </div>
          <AppButton type="submit" :loading="loading">Create Room</AppButton>
        </form>
      </AppCard>

      <div v-if="admin.rooms.length" class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <button
          v-for="r in admin.rooms"
          :key="r.id"
          type="button"
          class="glass-card p-3 text-left font-mono hover:bg-white/5"
          :class="admin.selectedRoomId === r.id ? 'ring-2 ring-hp-warn' : ''"
          @click="admin.selectedRoomId = r.id; tab = 'bed'"
        >
          {{ r.room_number }}
        </button>
      </div>
    </section>

    <!-- ── BED ── -->
    <section v-else-if="tab === 'bed'" class="space-y-6 animate-fade-in">
      <AppCard>
        <h2 class="mb-4 font-display font-semibold">Add Beds</h2>
        <select
          v-model="admin.selectedRoomId"
          class="mb-4 w-full rounded-xl border border-[var(--color-glass-border)] bg-[rgba(4,20,40,0.8)] px-4 py-3"
        >
          <option :value="null">Select room</option>
          <option v-for="r in admin.rooms" :key="r.id" :value="r.id">Room {{ r.room_number }}</option>
        </select>
        <form class="space-y-3" @submit.prevent="submitBeds">
          <AppInput v-model="bedLabels" label="Bed Labels (comma-separated)" placeholder="A, B, C, D" />
          <AppButton type="submit" :loading="loading">Create Beds</AppButton>
        </form>
      </AppCard>

      <div v-if="admin.beds.length" class="flex flex-wrap gap-2">
        <span
          v-for="b in admin.beds"
          :key="b.id"
          class="rounded-lg border border-[var(--color-glass-border)] px-3 py-1 font-mono text-sm bg-white/5"
        >
          {{ b.bed_label }} · {{ b.status }}
        </span>
      </div>
    </section>

    <!-- ── SEMESTER RESET ── -->
    <section v-else-if="tab === 'semester_reset'" class="space-y-6 animate-fade-in">
      <AppCard>
        <h2 class="mb-2 font-display text-xl font-bold text-white">Semester Reset</h2>
        <p class="mb-4 text-sm text-[var(--color-text-secondary)] leading-relaxed">
          Archiving a semester saves all current booking history permanently and opens the system for new student allocations. This cannot be undone.
        </p>

        <div
          v-if="resetSuccessMessage"
          class="mb-4 flex items-center gap-2 rounded-xl border border-hp-green/30 bg-hp-green/10 p-4 text-sm text-hp-green"
        >
          <span class="text-lg">✓</span> {{ resetSuccessMessage }}
        </div>

        <form class="space-y-4" @submit.prevent="openResetModal">
          <AppInput
            v-model="semesterLabel"
            label="Semester Label"
            placeholder="e.g. 2025/2026 Second Semester"
            maxlength="50"
          />
          <p class="mt-1 text-right text-xs text-[var(--color-text-muted)]">
            {{ semesterLabel.length }} / 50 characters
          </p>
          <AppButton type="submit" class="!bg-hp-danger hover:!bg-hp-danger/80 w-full flex items-center justify-center gap-2">
            <span>⚠️</span> Reset Semester
          </AppButton>
        </form>
      </AppCard>

      <!-- Reset history table -->
      <div>
        <h3 class="mb-3 font-display font-semibold text-white">Past Semester Resets</h3>
        <AppCard class="!p-0 overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full border-collapse text-left text-sm">
              <thead>
                <tr class="border-b border-[var(--color-glass-border)] bg-white/5 font-medium text-[var(--color-text-secondary)]">
                  <th class="p-3">Semester Label</th>
                  <th class="p-3">Date</th>
                  <th class="p-3 text-center">Archived</th>
                  <th class="p-3 text-center">Beds Reset</th>
                  <th class="p-3">Triggered By</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="r in resetsHistory"
                  :key="r.id"
                  class="border-b border-[var(--color-glass-border)] hover:bg-white/5"
                >
                  <td class="p-3 font-medium text-white">{{ r.semester_label }}</td>
                  <td class="p-3 font-mono text-[var(--color-text-secondary)]">
                    {{ new Date(r.triggered_at).toLocaleDateString() }}
                  </td>
                  <td class="p-3 text-center font-bold text-hp-green">{{ r.bookings_archived }}</td>
                  <td class="p-3 text-center font-bold text-hp-blue">{{ r.beds_reset }}</td>
                  <td class="p-3 text-[var(--color-text-secondary)]">{{ r.triggered_by_name || 'Admin' }}</td>
                </tr>
                <tr v-if="!resetsHistory.length">
                  <td colspan="5" class="p-6 text-center text-[var(--color-text-muted)]">
                    No resets have been performed yet.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </AppCard>
      </div>

      <!-- Confirm reset modal -->
      <AppModal v-model="showResetModal" title="⚠️ Confirm Semester Reset">
        <div class="space-y-4">
          <p class="text-sm leading-relaxed text-[var(--color-text-primary)]">
            This will archive all
            <strong class="text-hp-danger">[{{ currentBookingCount }}]</strong>
            current bookings and release all beds. Students will be able to rebook for the new semester.
          </p>
          <p class="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
            This action cannot be undone.
          </p>
          <div class="mt-6 flex gap-3">
            <AppButton variant="secondary" class="flex-1" @click="showResetModal = false">Cancel</AppButton>
            <AppButton class="flex-1 !bg-hp-danger hover:!bg-hp-danger/80" @click="triggerReset">
              Yes, Reset Semester
            </AppButton>
          </div>
        </div>
      </AppModal>
    </section>

    <!-- ── PORTER ALLOCATION ── -->
    <section v-else-if="tab === 'porters'" class="space-y-6 animate-fade-in">
      <AppCard class="mb-4">
        <h2 class="mb-2 font-display text-xl font-bold text-white">Porter Allocations</h2>
        <p class="text-sm text-[var(--color-text-secondary)]">
          Manage porter assignments across all active hostels.
        </p>
      </AppCard>

      <AppLoader v-if="loadingPorters" label="Loading porters..." />
      <div v-else class="space-y-3">
        <div
          v-for="porter in portersList"
          :key="porter.id"
          class="glass-card flex flex-col gap-4 p-4 transition-transform sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h4 class="font-display font-bold text-white">{{ porter.full_name }}</h4>
            <p class="text-xs text-[var(--color-text-secondary)]">{{ porter.email }} · {{ porter.phone_number }}</p>
            <p class="mt-2 text-xs">
              Status:
              <span v-if="porter.assigned_hostel_name" class="font-semibold text-hp-green">
                Assigned to {{ porter.assigned_hostel_name }}
              </span>
              <span v-else class="font-semibold text-amber-500">Unassigned</span>
            </p>
          </div>
          <AppButton variant="secondary" size="sm" class="!w-auto shrink-0" @click="openAssignModal(porter)">
            Assign Hostel
          </AppButton>
        </div>
        <p v-if="!portersList.length" class="py-6 text-center text-[var(--color-text-secondary)]">
          No porters registered yet.
        </p>
      </div>

      <!-- Create porter form -->
      <AppCard class="mt-6">
        <h3 class="mb-4 font-display font-semibold text-white">Create New Porter Account</h3>
        <form class="space-y-3" @submit.prevent="submitPorter">
          <AppInput v-model="porterForm.full_name" label="Full Name" />
          <AppInput v-model="porterForm.email" label="Email" type="email" />
          <AppInput v-model="porterForm.phone_number" label="Phone" />
          <select
            v-model="porterForm.assigned_hostel_id"
            class="w-full rounded-xl border border-[var(--color-glass-border)] bg-[rgba(4,20,40,0.8)] px-4 py-3"
          >
            <option :value="null">Assign hostel (optional)</option>
            <option v-for="h in admin.hostels" :key="h.id" :value="h.id">{{ h.name }}</option>
          </select>
          <AppInput v-model="porterForm.password" label="Password" type="password" />
          <AppInput v-model="porterForm.password_confirm" label="Confirm Password" type="password" />
          <AppButton type="submit" :loading="loading">Create Porter</AppButton>
        </form>
      </AppCard>

      <!-- Assign hostel modal -->
      <AppModal v-model="showAssignModal" :title="`Assign Hostel — ${selectedPorter?.full_name}`">
        <form class="space-y-4" @submit.prevent="savePorterAssignment">
          <label class="block text-sm text-[var(--color-text-secondary)]">Select Assigned Hostel</label>
          <select
            v-model="assignedHostelId"
            class="w-full rounded-xl border border-[var(--color-glass-border)] bg-[rgba(4,20,40,0.8)] px-4 py-3 text-[var(--color-text-primary)]"
          >
            <option :value="null">Unassign (None)</option>
            <option v-for="h in admin.hostels" :key="h.id" :value="h.id">{{ h.name }}</option>
          </select>
          <div class="mt-6 flex gap-3">
            <AppButton variant="secondary" type="button" class="flex-1" @click="showAssignModal = false">Cancel</AppButton>
            <AppButton type="submit" class="flex-1" :loading="loading">Save</AppButton>
          </div>
        </form>
      </AppModal>
    </section>

    <!-- ── BOOKING HISTORY ── -->
    <section v-else-if="tab === 'history'" class="space-y-6 animate-fade-in">
      <AppCard>
        <h2 class="mb-4 font-display text-xl font-bold text-white">Booking History</h2>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div class="flex flex-col">
            <label class="mb-1 block text-xs font-semibold uppercase text-[var(--color-text-muted)]">Semester</label>
            <select
              v-model="selectedSemesterFilter"
              class="w-full rounded-xl border border-[var(--color-glass-border)] bg-[rgba(4,20,40,0.8)] px-4 py-3 text-white"
            >
              <option value="">All Semesters</option>
              <option v-for="label in uniqueSemesterLabels" :key="label" :value="label">{{ label }}</option>
            </select>
          </div>
          <div class="flex flex-col">
            <label class="mb-1 block text-xs font-semibold uppercase text-[var(--color-text-muted)]">Search</label>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Student name or matric no."
              class="w-full rounded-xl border border-[var(--color-glass-border)] bg-[rgba(4,20,40,0.8)] px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-hp-blue"
            />
          </div>
        </div>
      </AppCard>

      <AppLoader v-if="loadingArchive" label="Loading archives..." />
      <template v-else>
        <AppCard class="!p-0 overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full border-collapse text-left text-xs">
              <thead>
                <tr class="border-b border-[var(--color-glass-border)] bg-white/5 font-semibold text-[var(--color-text-secondary)]">
                  <th class="p-3">Semester</th>
                  <th class="p-3">Booking Ref</th>
                  <th class="p-3">Student Name</th>
                  <th class="p-3">Matric No.</th>
                  <th class="p-3">Hostel</th>
                  <th class="p-3">Room / Bed</th>
                  <th class="p-3 text-right">Amount Paid</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="booking in bookingHistory"
                  :key="booking.id"
                  class="border-b border-[var(--color-glass-border)] hover:bg-white/5"
                >
                  <td class="p-3 font-medium text-white">{{ booking.semester_label }}</td>
                  <td class="p-3 font-mono font-semibold text-hp-blue">{{ booking.booking_reference }}</td>
                  <td class="p-3 text-white">{{ booking.student_name }}</td>
                  <td class="p-3 font-mono text-[var(--color-text-secondary)]">{{ booking.matric_number || '—' }}</td>
                  <td class="p-3 text-[var(--color-text-secondary)]">{{ booking.hostel_name }}</td>
                  <td class="p-3 text-[var(--color-text-secondary)]">Room {{ booking.room_number }} · {{ booking.bed_label }}</td>
                  <td class="p-3 text-right font-bold text-hp-green">₦{{ formatPrice(booking.amount_paid) }}</td>
                </tr>
                <tr v-if="!bookingHistory.length">
                  <td colspan="7" class="p-6 text-center text-[var(--color-text-muted)]">
                    No booking archives match the filters.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </AppCard>

        <!-- Pagination -->
        <div class="flex items-center justify-between rounded-xl border border-[var(--color-glass-border)] bg-white/5 p-4">
          <span class="text-xs text-[var(--color-text-secondary)]">Page {{ archivePage }} of {{ archiveTotalPages }}</span>
          <div class="flex gap-2">
            <AppButton variant="secondary" size="sm" class="!w-auto px-3 !py-1" :disabled="archivePage === 1" @click="prevArchivePage">
              Prev
            </AppButton>
            <AppButton variant="secondary" size="sm" class="!w-auto px-3 !py-1" :disabled="archivePage === archiveTotalPages" @click="nextArchivePage">
              Next
            </AppButton>
          </div>
        </div>
      </template>
    </section>

  </div>
</template>