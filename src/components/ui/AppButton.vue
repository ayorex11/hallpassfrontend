<script setup>
defineProps({
  variant: { type: String, default: 'primary' },
  size:    { type: String, default: 'md' },
  loading: { type: Boolean, default: false },
  disabled:{ type: Boolean, default: false },
  type:    { type: String, default: 'button' },
})

const variantClasses = {
  primary:   'btn-glow-primary text-white border-transparent font-semibold tracking-wide',
  secondary: 'bg-white/5 text-hp-blue border border-hp-blue/25 hover:border-hp-blue/50 hover:bg-hp-blue/8 backdrop-blur-sm',
  ghost:     'bg-transparent text-hp-blue border-transparent hover:bg-hp-blue/8 rounded-xl',
  danger:    'bg-hp-danger/15 text-hp-danger border border-hp-danger/30 hover:bg-hp-danger/25 hover:border-hp-danger/50',
}

const sizeClasses = {
  sm: 'px-4 py-2 text-sm min-h-[40px] rounded-xl',
  md: 'px-6 py-3 text-[0.9375rem] min-h-[48px] rounded-2xl',
  lg: 'px-8 py-4 text-base min-h-[54px] rounded-2xl',
}
</script>

<template>
  <button
    :type="type"
    class="inline-flex w-full items-center justify-center gap-2 font-body font-semibold transition-all duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
    :class="[variantClasses[variant], sizeClasses[size]]"
    :disabled="disabled || loading"
  >
    <span
      v-if="loading"
      class="h-[18px] w-[18px] animate-spin rounded-full border-2 border-white/20 border-t-white"
    />
    <slot v-else />
  </button>
</template>
