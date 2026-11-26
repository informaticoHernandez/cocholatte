<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  variant?: 'pink' | 'success' | 'warning' | 'danger' | 'neutral' | 'chocolate';
  size?: 'sm' | 'md';
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'pink',
  size: 'md',
});

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'pink':
      return 'bg-brand-pink-pastel text-brand-pink-dark border border-brand-pink/30';
    case 'success':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'warning':
      return 'bg-amber-50 text-amber-700 border border-amber-200';
    case 'danger':
      return 'bg-rose-50 text-rose-700 border border-rose-200';
    case 'chocolate':
      return 'bg-brand-chocolate text-brand-vanilla border border-brand-chocolate';
    case 'neutral':
    default:
      return 'bg-stone-100 text-stone-700 border border-stone-200';
  }
});

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'px-2 py-0.5 text-[11px] font-medium rounded-full';
    case 'md':
    default:
      return 'px-3 py-1 text-xs font-medium rounded-full';
  }
});
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 transition-colors select-none font-sans"
    :class="[variantClasses, sizeClasses]"
  >
    <slot />
  </span>
</template>
