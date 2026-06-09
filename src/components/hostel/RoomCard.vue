<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import AppBadge from '../ui/AppBadge.vue'

const props = defineProps({
  room: { type: Object, required: true },
})

const router = useRouter()

const bedDots = computed(() => {
  if (props.room.beds?.length) {
    return props.room.beds.map((b) => b.status || 'available')
  }
  const total = props.room.total_beds || 0
  const available = props.room.available_beds_count ?? 0
  const dots = []
  for (let i = 0; i < available; i++) dots.push('available')
  for (let i = 0; i < total - available; i++) dots.push('booked')
  return dots
})

const status = computed(() => {
  const avail = props.room.available_beds_count ?? 0
  const total = props.room.total_beds || 1
  if (avail === 0) return 'full'
  if (avail < total) return 'partial'
  return 'available'
})

function dotClass(s) {
  if (s === 'held') return 'bg-hp-warn'
  if (s === 'booked') return 'bg-hp-blue/60'
  return 'bg-hp-green'
}

function openRoom() {
  router.push(`/rooms/${props.room.id}`)
}
</script>

<template>
  <article
    class="glass-card-elevated cursor-pointer p-4 transition-transform active:scale-[0.98]"
    @click="openRoom"
  >
    <div class="flex items-center justify-between">
      <span class="font-mono text-2xl font-bold text-hp-blue">
        {{ room.room_number || room.number }}
      </span>
      <AppBadge :status="status" />
    </div>
    <div class="mt-3 flex flex-wrap gap-1.5">
      <span
        v-for="(dot, i) in bedDots"
        :key="i"
        class="h-3 w-3 rounded-full"
        :class="dotClass(dot)"
        :title="room.beds?.[i]?.bed_label"
      />
    </div>
    <p class="mt-2 text-xs text-[var(--color-text-muted)]">
      {{ room.available_beds_count ?? 0 }} of {{ room.total_beds || '?' }} beds free
    </p>
    <p v-if="room.beds?.length" class="mt-1 truncate font-mono text-[10px] text-[var(--color-text-secondary)]">
      {{ room.beds.map((b) => b.bed_label).join(' · ') }}
    </p>
  </article>
</template>
