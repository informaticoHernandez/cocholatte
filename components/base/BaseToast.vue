<script setup lang="ts">
import { useToast } from '~/composables/useToast';

const { toasts, removeToast } = useToast();
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      <TransitionGroup
        enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 translate-y-4 scale-95"
        enter-to-class="opacity-100 translate-y-0 scale-100"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="pointer-events-auto flex items-start gap-3 rounded-2xl p-4 shadow-lg border backdrop-blur-md transition-all"
          :class="[
            toast.type === 'success' ? 'bg-emerald-50/95 border-emerald-200 text-emerald-900' :
            toast.type === 'error' ? 'bg-rose-50/95 border-rose-200 text-rose-900' :
            toast.type === 'warning' ? 'bg-amber-50/95 border-amber-200 text-amber-900' :
            'bg-white/95 border-brand-pink-pastel text-brand-chocolate'
          ]"
        >
          <div class="flex-1 text-xs">
            <h5 v-if="toast.title" class="font-bold text-sm mb-0.5">{{ toast.title }}</h5>
            <p class="leading-relaxed">{{ toast.message }}</p>
          </div>
          <button
            @click="removeToast(toast.id)"
            class="p-1 rounded-full text-stone-400 hover:text-stone-700 transition-colors"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
