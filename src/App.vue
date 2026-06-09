<script setup>
import { RouterView } from 'vue-router'
import AppToast from './components/ui/AppToast.vue'
</script>

<template>
  <div class="relative min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_20%_50%,#041e3a_0%,#020d1a_60%)]">
    <div
      class="pointer-events-none absolute -right-20 -top-20 z-0 h-[300px] w-[300px] rounded-full bg-[#00c3ff20] blur-[80px]"
      aria-hidden="true"
    />
    <div
      class="pointer-events-none absolute -bottom-16 -left-16 z-0 h-[250px] w-[250px] rounded-full bg-[#00ff8815] blur-[100px]"
      aria-hidden="true"
    />
    <div
      class="pointer-events-none absolute left-1/2 top-1/3 z-0 h-[200px] w-[200px] -translate-x-1/2 rounded-full bg-[#001a3320] blur-[60px]"
      aria-hidden="true"
    />

    <div class="relative z-10 min-h-screen">
      <RouterView v-slot="{ Component }">
        <Transition name="slide-fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </div>

    <AppToast />
  </div>
</template>

<style>
.timer-flash {
  animation: timer-flash 0.5s ease-in-out infinite alternate;
}

@keyframes timer-flash {
  from {
    opacity: 1;
  }
  to {
    opacity: 0.4;
  }
}
</style>
