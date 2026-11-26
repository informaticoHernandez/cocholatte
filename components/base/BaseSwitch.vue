<script setup lang="ts">
interface Props {
  modelValue: boolean;
  label?: string;
  description?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  label: '',
  description: '',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
}>();

const toggle = () => {
  if (!props.disabled) {
    emit('update:modelValue', !props.modelValue);
  }
};
</script>

<template>
  <div class="flex items-center justify-between select-none py-1">
    <div v-if="label || description" class="mr-4">
      <span v-if="label" class="block text-sm font-medium text-brand-chocolate">{{ label }}</span>
      <span v-if="description" class="block text-xs text-stone-500">{{ description }}</span>
    </div>
    <button
      type="button"
      role="switch"
      :aria-checked="modelValue"
      :disabled="disabled"
      @click="toggle"
      class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-brand-pink focus:ring-offset-2"
      :class="[
        modelValue ? 'bg-brand-pink' : 'bg-stone-300',
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      ]"
    >
      <span
        aria-hidden="true"
        class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
        :class="modelValue ? 'translate-x-5' : 'translate-x-0'"
      />
    </button>
  </div>
</template>
