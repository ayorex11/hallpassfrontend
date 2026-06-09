<script setup>
defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue'])

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="slide-fade">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
        @click.self="close"
      >
        <div class="absolute inset-0 bg-black/60 backdrop-blur-md" />
        <div class="relative z-10 max-h-[90vh] w-full overflow-y-auto p-4 sm:max-w-lg">
          <div class="glass-card p-6">
            <div v-if="title" class="mb-4 flex items-center justify-between">
              <h2 class="font-display text-xl font-bold">{{ title }}</h2>
              <button
                type="button"
                class="rounded-lg p-2 text-[var(--color-text-secondary)] hover:bg-white/5"
                aria-label="Close"
                @click="close"
              >
                ✕
              </button>
            </div>
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
