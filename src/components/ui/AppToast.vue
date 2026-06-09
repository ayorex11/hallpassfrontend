<script setup>
import { useUiStore } from '../../stores/ui'

const ui = useUiStore()

const icons = {
  success: '✓',
  error: '✕',
  warning: '!',
  info: 'i',
}

const styles = {
  success: 'border-hp-green/40 bg-hp-green/10 text-hp-green',
  error: 'border-hp-danger/40 bg-hp-danger/10 text-hp-danger',
  warning: 'border-hp-warn/40 bg-hp-warn/10 text-hp-warn',
  info: 'border-hp-blue/40 bg-hp-blue/10 text-hp-blue',
}
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4 sm:inset-x-auto sm:right-4 sm:items-end">
    <TransitionGroup name="toast-slide">
      <div
        v-for="toast in ui.toasts"
        :key="toast.id"
        class="pointer-events-auto flex w-full max-w-sm cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-glass glass-card sm:w-auto"
        :class="styles[toast.type]"
        @click="ui.removeToast(toast.id)"
      >
        <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">
          {{ icons[toast.type] }}
        </span>
        <p class="text-sm font-medium text-[var(--color-text-primary)]">{{ toast.message }}</p>
      </div>
    </TransitionGroup>
  </div>
</template>
