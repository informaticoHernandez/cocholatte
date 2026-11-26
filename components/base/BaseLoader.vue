<script setup lang="ts">
interface Props {
  text?: string;
  size?: 'sm' | 'md' | 'lg';
}

withDefaults(defineProps<Props>(), {
  text: '',
  size: 'md',
});
</script>

<template>
  <div class="flex flex-col items-center justify-center p-6 gap-3">
    <div
      class="animate-spin rounded-full border-brand-pink-pastel border-t-brand-pink"
      :class="[
        size === 'sm' ? 'h-5 w-5 border-2' : size === 'lg' ? 'h-12 w-12 border-4' : 'h-8 w-8 border-3'
      ]"
    ></div>
    <p v-if="text" class="text-xs font-medium text-stone-500 font-sans animate-pulse">
      {{ text }}
    </p>
  </div>
</template>
