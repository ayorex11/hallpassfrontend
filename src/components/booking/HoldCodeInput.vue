<script setup>
import { computed } from 'vue'
import AppInput from '../ui/AppInput.vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  error: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue'])

const code = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', String(v).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)),
})
</script>

<template>
  <AppInput
    v-model="code"
    label="Hold Code"
    placeholder="ABCD1234"
    :error="error"
    maxlength="8"
    class="[&_input]:text-center [&_input]:font-mono [&_input]:text-2xl [&_input]:tracking-[0.3em]"
  />
</template>
