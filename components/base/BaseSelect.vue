<script setup lang="ts">
interface Props {
  modelValue?: string | number | null;
  label?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  options: Array<{ label: string; value: string | number | boolean }>;
  placeholder?: string;
  id?: string;
}

withDefaults(defineProps<Props>(), {
  modelValue: '',
  error: '',
  disabled: false,
  required: false,
  placeholder: 'Selecciona una opción',
  id: () => `select-${Math.random().toString(36).substring(2, 9)}`,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: any): void;
}>();

const onChange = (event: Event) => {
  const target = event.target as HTMLSelectElement;
  emit('update:modelValue', target.value);
};
</script>

<template>
  <div class="w-full text-left">
    <label
      v-if="label"
      :for="id"
      class="block text-xs font-semibold text-brand-chocolate uppercase tracking-wider mb-1.5"
    >
      {{ label }} <span v-if="required" class="text-brand-pink">*</span>
    </label>
    <div class="relative">
      <select
        :id="id"
        :value="modelValue"
        :disabled="disabled"
        :required="required"
        @change="onChange"
        class="block w-full appearance-none rounded-2xl border px-4 py-3 pr-10 text-sm text-brand-chocolate transition-colors focus:outline-none focus:ring-2 focus:ring-brand-pink focus:border-transparent bg-white/90"
        :class="[
          error ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-400' : 'border-stone-200 hover:border-brand-pink-light',
          disabled ? 'opacity-60 bg-stone-100 cursor-not-allowed' : 'cursor-pointer'
        ]"
      >
        <option value="" disabled>{{ placeholder }}</option>
        <option
          v-for="opt in options"
          :key="String(opt.value)"
          :value="opt.value"
        >
          {{ opt.label }}
        </option>
      </select>
      <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-stone-500">
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
    <p v-if="error" class="mt-1.5 text-xs text-rose-500 font-medium">{{ error }}</p>
  </div>
</template>
