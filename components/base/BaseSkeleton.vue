<script setup lang="ts">
interface Props {
  variant?: 'card' | 'line' | 'circle' | 'image';
  count?: number;
}

withDefaults(defineProps<Props>(), {
  variant: 'line',
  count: 1,
});
</script>

<template>
  <div v-if="variant === 'card'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 w-full">
    <div
      v-for="i in count"
      :key="i"
      class="animate-pulse bg-white/70 rounded-3xl p-4 border border-brand-pink-pastel/40 shadow-soft"
    >
      <div class="w-full aspect-square bg-stone-200/80 rounded-2xl mb-4"></div>
      <div class="h-4 bg-stone-200/80 rounded-full w-2/3 mb-2"></div>
      <div class="h-3 bg-stone-200/60 rounded-full w-full mb-2"></div>
      <div class="h-3 bg-stone-200/60 rounded-full w-4/5 mb-4"></div>
      <div class="flex items-center justify-between pt-2">
        <div class="h-5 bg-stone-200/80 rounded-full w-1/3"></div>
        <div class="h-9 bg-brand-pink-pastel/60 rounded-full w-24"></div>
      </div>
    </div>
  </div>

  <div v-else-if="variant === 'circle'" class="animate-pulse rounded-full bg-stone-200/80 w-12 h-12"></div>

  <div v-else-if="variant === 'image'" class="animate-pulse bg-stone-200/80 rounded-2xl aspect-square w-full"></div>

  <div v-else class="space-y-2.5 w-full">
    <div
      v-for="i in count"
      :key="i"
      class="animate-pulse bg-stone-200/80 rounded-full h-4"
      :style="{ width: `${85 - (i % 3) * 15}%` }"
    ></div>
  </div>
</template>
