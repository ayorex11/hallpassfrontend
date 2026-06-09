<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import jsQR from 'jsqr'
import { porterAPI } from '../../services/api'
import { useToast } from '../../composables/useToast'
import AppButton from '../../components/ui/AppButton.vue'
import AppInput from '../../components/ui/AppInput.vue'
import AppCard from '../../components/ui/AppCard.vue'
import AppLoader from '../../components/ui/AppLoader.vue'
import AppPageHeader from '../../components/layout/AppPageHeader.vue'
import { getApiErrorMessage } from '../../utils/apiError'

const toast = useToast()

const tab = ref('scan')
const reference = ref('')
const loading = ref(false)
const result = ref(null)
const verified = ref(false)
const error = ref('')

const videoRef = ref(null)
const canvasRef = ref(null)
let stream = null
let scanInterval = null

// ─── Reference lookup ─────────────────────────────────────────────────────────
async function lookupReference() {
  const ref = reference.value.trim().toUpperCase()
  if (!ref) {
    error.value = 'Enter a booking reference'
    return
  }
  loading.value = true
  error.value = ''
  result.value = null
  verified.value = false
  try {
    const { data } = await porterAPI.verifyReference(ref)
    result.value = data
  } catch (e) {
    error.value = getApiErrorMessage(e, 'Booking not found')
  } finally {
    loading.value = false
  }
}

function bookingRefFromResult() {
  const raw =
    result.value?.booking_reference ||
    result.value?.reference ||
    reference.value
  return String(raw || '').trim().toUpperCase()
}

async function markVerified() {
  const ref = bookingRefFromResult()
  if (!ref) {
    toast.error('Missing booking reference')
    return
  }
  loading.value = true
  try {
    await porterAPI.verifyScan({ booking_reference: ref })
    verified.value = true
    toast.success('Student verified ✓')
  } catch (e) {
    toast.error(getApiErrorMessage(e, 'Verification failed'))
  } finally {
    loading.value = false
  }
}

// ─── QR decode logic ──────────────────────────────────────────────────────────
async function handleScanData(decodedText) {
  stopCamera()
  try {
    const parsed = JSON.parse(decodedText)
    const ref = parsed.booking_reference || parsed.reference
    if (!ref) throw new Error('no ref')
    reference.value = ref
    const { data } = await porterAPI.verifyReference(ref)
    result.value = data
    tab.value = 'reference'
  } catch {
    const raw = decodedText.trim().toUpperCase()
    if (raw.startsWith('HP-')) {
      reference.value = raw
      await lookupReference()
      tab.value = 'reference'
    } else {
      toast.error('QR code not recognised — try Enter Reference instead')
    }
  }
}

// ─── Camera scanning ──────────────────────────────────────────────────────────
function scanFrame() {
  const video = videoRef.value
  const canvas = canvasRef.value
  if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) return

  const ctx = canvas.getContext('2d')
  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)

  const code = jsQR(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: 'dontInvert',
  })
  if (code?.data) handleScanData(code.data)
}

async function startCamera() {
  stopCamera()

  const attempts = [
    { video: { facingMode: { ideal: 'environment' } } },
    { video: { facingMode: { ideal: 'user' } } },
    { video: true },
  ]
  for (const constraints of attempts) {
    try {
      stream = await navigator.mediaDevices.getUserMedia(constraints)
      break
    } catch {
      stream = null
    }
  }

  if (!stream) {
    toast.error('Camera unavailable — use Enter Reference or upload a QR image')
    return
  }

  if (videoRef.value) {
    videoRef.value.srcObject = stream
    await videoRef.value.play()
  }
  scanInterval = setInterval(scanFrame, 300)
}

// ─── Image upload QR decode ───────────────────────────────────────────────────
function onQrImageUpload(event) {
  const file = event.target.files?.[0]
  if (!file) return

  const objectUrl = URL.createObjectURL(file)
  const img = new Image()

  img.onload = () => {
    const canvas = canvasRef.value || document.createElement('canvas')
    canvas.width = img.width
    canvas.height = img.height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)

    // Try normal first, then inverted — improves detection on photos
    let code = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'dontInvert',
    })
    if (!code) {
      code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'onlyInvert',
      })
    }

    URL.revokeObjectURL(objectUrl)

    if (code?.data) {
      handleScanData(code.data)
    } else {
      toast.error('No QR code found in this image. Make sure the QR is clear and well-lit.')
    }
  }

  img.onerror = () => {
    URL.revokeObjectURL(objectUrl)
    toast.error('Could not read the image file')
  }

  img.src = objectUrl
  event.target.value = ''
}

// ─── Camera cleanup ───────────────────────────────────────────────────────────
function stopCamera() {
  if (scanInterval) { clearInterval(scanInterval); scanInterval = null }
  if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null }
}

function switchTab(t) {
  tab.value = t
  result.value = null
  verified.value = false
  error.value = ''
  if (t === 'scan') startCamera()
  else stopCamera()
}

onMounted(() => {
  if (tab.value === 'scan') startCamera()
})

onUnmounted(stopCamera)
</script>

<template>
  <div class="page-padding mx-auto max-w-lg">
    <AppPageHeader title="Verify Student" back-fallback="/porter" />

    <!-- Tab switcher -->
    <div class="mb-6 flex rounded-xl glass-card p-1">
      <button
        type="button"
        class="flex-1 rounded-lg py-3 text-sm font-medium min-h-[48px] transition-all"
        :class="tab === 'scan' ? 'bg-hp-blue/20 text-hp-blue' : 'text-[var(--color-text-secondary)]'"
        @click="switchTab('scan')"
      >
        Scan QR
      </button>
      <button
        type="button"
        class="flex-1 rounded-lg py-3 text-sm font-medium min-h-[48px] transition-all"
        :class="tab === 'reference' ? 'bg-hp-blue/20 text-hp-blue' : 'text-[var(--color-text-secondary)]'"
        @click="switchTab('reference')"
      >
        Enter Reference
      </button>
    </div>

    <!-- ── SCAN TAB ── -->
    <template v-if="tab === 'scan'">
      <AppCard class="relative overflow-hidden p-0" :hover="false">
        <div class="relative aspect-square bg-black/40">
          <video ref="videoRef" class="h-full w-full object-cover" playsinline muted />
          <canvas ref="canvasRef" class="hidden" />

          <!-- Placeholder when camera not active -->
          <div
            v-if="!stream"
            class="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[var(--color-text-secondary)]"
          >
            <svg class="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p class="text-sm">Point camera at QR code</p>
          </div>

          <!-- Scan target frame overlay -->
          <div class="pointer-events-none absolute inset-8 rounded-xl border-2 border-hp-green/60 shadow-[0_0_20px_rgba(52,211,153,0.3)]" />
        </div>
      </AppCard>

      <p class="mt-3 text-center text-xs text-[var(--color-text-secondary)]">
        Laptop? Allow camera access, or upload a photo of the receipt QR.
      </p>

      <!-- Upload fallback -->
      <label class="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl glass-card px-4 py-3 text-sm text-hp-blue min-h-[48px] hover:bg-hp-blue/5 transition-colors">
        <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
        Upload QR image
        <input type="file" accept="image/*" class="sr-only" @change="onQrImageUpload" />
      </label>
    </template>

    <!-- ── REFERENCE TAB ── -->
    <template v-else>
      <AppInput
        v-model="reference"
        label="Booking Reference"
        placeholder="HP-XXXXXX"
        :error="error"
        @blur="reference = reference.toUpperCase()"
      />
      <AppButton class="mt-4" :loading="loading" @click="lookupReference">Look Up</AppButton>
    </template>

    <AppLoader v-if="loading && !result" class="mt-6" />

    <!-- ── RESULT ── -->
    <div v-if="result" class="mt-8">
      <!-- Verified success state -->
      <div
        v-if="verified"
        class="mb-6 flex flex-col items-center py-6"
        style="animation: stamp-in 0.5s ease"
      >
        <span class="flex h-20 w-20 items-center justify-center rounded-full bg-hp-green/20 text-4xl text-hp-green">✓</span>
        <p class="mt-4 font-display text-lg font-bold text-hp-green">Student verified ✓</p>
      </div>

      <!-- Booking detail card -->
      <AppCard v-else>
        <div class="mb-4 flex justify-center">
          <div class="flex h-20 w-20 items-center justify-center rounded-full bg-hp-mid text-3xl font-bold text-hp-blue">
            {{ (result.student_name || '?')[0].toUpperCase() }}
          </div>
        </div>
        <h3 class="text-center font-display text-xl font-bold">{{ result.student_name }}</h3>
        <dl class="mt-4 space-y-2 text-sm">
          <div class="flex justify-between">
            <dt class="text-[var(--color-text-secondary)]">Matric No.</dt>
            <dd class="font-mono">{{ result.matric_number || '—' }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-[var(--color-text-secondary)]">Reference</dt>
            <dd class="font-mono text-hp-blue">{{ result.booking_reference || result.reference }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-[var(--color-text-secondary)]">Hostel</dt>
            <dd>{{ result.hostel_name || '—' }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-[var(--color-text-secondary)]">Room</dt>
            <dd>{{ result.room_number }}</dd>
          </div>
          <div class="flex justify-between">
            <dt class="text-[var(--color-text-secondary)]">Bed</dt>
            <dd class="text-hp-green">{{ result.bed_label }}</dd>
          </div>
        </dl>
        <AppButton
          v-if="!verified && !(result.verified || result.is_verified)"
          class="mt-6"
          :loading="loading"
          @click="markVerified"
        >
          Mark as Verified
        </AppButton>
        <p v-else-if="result.verified || result.is_verified" class="mt-4 text-center font-semibold text-hp-blue">
          Already verified ✓
        </p>
      </AppCard>
    </div>
  </div>
</template>