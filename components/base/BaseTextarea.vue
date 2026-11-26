<script setup lang="ts">
interface Props {
  modelValue?: string | null;
  label?: string;
  rows?: number;
  placeholder?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
}

withDefaults(defineProps<Props>(), {
  modelValue: '',
  rows: 4,
  placeholder: '',
  error: '',
  hint: '',
  disabled: false,
  required: false,
  id: () => `textarea-${Math.random().toString(36).substring(2, 9)}`,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const onInput = (event: Event) => {
  const target = event.target as HTMLTextAreaElement;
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
    <textarea
      :id="id"
      :rows="rows"
      :value="modelValue || ''"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      @input="onInput"
      class="block w-full rounded-2xl border px-4 py-3 text-sm text-brand-chocolate transition-colors placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-pink focus:border-transparent bg-white/90"
      :class="[
        error ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-400' : 'border-stone-200 hover:border-brand-pink-light',
        disabled ? 'opacity-60 bg-stone-100 cursor-not-allowed' : ''
      ]"
    ></textarea>
    <p v-if="error" class="mt-1.5 text-xs text-rose-500 font-medium">{{ error }}</p>
    <p v-else-if="hint" class="mt-1.5 text-xs text-stone-500">{{ hint }}</p>
  </div>
</template>
