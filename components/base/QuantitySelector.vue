<script setup lang="ts">
interface Props {
  modelValue: number;
  min?: number;
  max?: number;
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 1,
  min: 1,
  max: 99,
  disabled: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void;
}>();

const decrease = () => {
  if (props.disabled) return;
  if (props.modelValue > props.min) {
    emit('update:modelValue', props.modelValue - 1);
  }
};

const increase = () => {
  if (props.disabled) return;
  if (props.modelValue < props.max) {
    emit('update:modelValue', props.modelValue + 1);
  }
};
</script>

<template>
  <div class="inline-flex items-center rounded-full border border-brand-pink-pastel bg-brand-vanilla/60 p-1 shadow-sm select-none">
    <button
      type="button"
      @click="decrease"
      :disabled="disabled || modelValue <= min"
      class="flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-chocolate shadow-sm hover:bg-brand-pink-pastel hover:text-brand-pink-dark disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95"
      aria-label="Disminuir cantidad"
    >
      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M20 12H4" />
      </svg>
    </button>

    <span class="w-10 text-center font-serif text-base font-bold text-brand-chocolate">
      {{ modelValue }}
    </span>

    <button
      type="button"
      @click="increase"
      :disabled="disabled || modelValue >= max"
      class="flex h-8 w-8 items-center justify-center rounded-full bg-brand-pink text-white shadow-sm hover:bg-brand-pink-dark disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95"
      aria-label="Aumentar cantidad"
    >
      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4" />
      </svg>
    </button>
  </div>
</template>
