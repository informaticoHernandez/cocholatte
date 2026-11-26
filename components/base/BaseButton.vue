<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  loading?: boolean;
  block?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
  disabled: false,
  loading: false,
  block: false,
});

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'primary':
      return 'bg-brand-pink text-white hover:bg-brand-pink-dark shadow-soft hover:shadow-soft-hover focus:ring-brand-pink active:scale-[0.98]';
    case 'secondary':
      return 'bg-brand-chocolate text-white hover:bg-brand-chocolate-light shadow-card focus:ring-brand-chocolate active:scale-[0.98]';
    case 'outline':
      return 'border-2 border-brand-pink text-brand-pink hover:bg-brand-pink-pastel hover:text-brand-chocolate focus:ring-brand-pink active:scale-[0.98]';
    case 'ghost':
      return 'text-brand-chocolate hover:bg-brand-pink-pastel/60 focus:ring-brand-pink';
    case 'danger':
      return 'bg-rose-600 text-white hover:bg-rose-700 shadow-soft focus:ring-rose-500 active:scale-[0.98]';
    default:
      return '';
  }
});

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'px-3 py-1.5 text-xs font-medium rounded-full gap-1.5';
    case 'lg':
      return 'px-6 py-3.5 text-base font-semibold rounded-full gap-2.5';
    case 'md':
    default:
      return 'px-5 py-2.5 text-sm font-medium rounded-full gap-2';
  }
});
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    class="inline-flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 select-none"
    :class="[
      variantClasses,
      sizeClasses,
      block ? 'w-full' : '',
      disabled || loading ? 'opacity-60 cursor-not-allowed hover:bg-auto active:scale-100 shadow-none' : 'cursor-pointer'
    ]"
  >
    <svg
      v-if="loading"
      class="animate-spin -ml-0.5 h-4 w-4 text-current"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
    <slot />
  </button>
</template>
