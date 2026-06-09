<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  label: { type: String, default: '' },
  type: { type: String, default: 'text' },
  error: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  autocomplete: { type: String, default: '' },
  maxlength: { type: [String, Number], default: undefined },
})

const emit = defineEmits(['update:modelValue', 'blur'])

const focused = ref(false)
const filled = computed(() => String(props.modelValue ?? '').length > 0)
const floated = computed(() => focused.value || filled.value)
</script>

<template>
  <div class="relative w-full">
    <div
      class="relative rounded-xl border bg-[rgba(6,8,24,0.7)] transition-all duration-200"
      :class="[
        error ? 'border-hp-danger shadow-[0_0_8px_rgba(255,71,87,0.2)]' : 'border-[var(--color-glass-border)]',
        focused && !error ? 'border-hp-blue shadow-[0_0_12px_var(--color-primary-glow)]' : '',
      ]"
    >
      <label
        v-if="label"
        class="pointer-events-none absolute left-4 transition-all duration-200"
        :class="[
          floated
            ? 'top-2 text-xs text-[var(--color-text-secondary)]'
            : 'top-1/2 -translate-y-1/2 text-sm text-[var(--color-text-muted)]',
        ]"
      >
        {{ label }}
      </label>
      <input
        :type="type"
        :value="modelValue"
        :placeholder="floated ? placeholder : ''"
        :autocomplete="autocomplete"
        :maxlength="maxlength"
        class="w-full bg-transparent px-4 pb-3 pt-7 text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)]"
        @input="emit('update:modelValue', $event.target.value)"
        @focus="focused = true"
        @blur="focused = false; emit('blur', $event)"
      />
    </div>
    <p v-if="error" class="mt-1.5 text-sm text-hp-danger">{{ error }}</p>
  </div>
</template>
