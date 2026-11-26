<script setup lang="ts">
interface Props {
  modelValue?: string | number | null;
  label?: string;
  type?: string;
  placeholder?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  type: 'text',
  placeholder: '',
  error: '',
  hint: '',
  disabled: false,
  required: false,
  id: () => `input-${Math.random().toString(36).substring(2, 9)}`,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void;
}>();

const onInput = (event: Event) => {
  const target = event.target as HTMLInputElement;
  emit('update:modelValue', props.type === 'number' ? (target.value === '' ? '' : Number(target.value)) : target.value);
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
    <div class="relative rounded-2xl shadow-sm">
      <input
        :id="id"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :required="required"
        @input="onInput"
        class="block w-full rounded-2xl border px-4 py-3 text-sm text-brand-chocolate transition-colors placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-pink focus:border-transparent bg-white/90"
        :class="[
          error ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-400' : 'border-stone-200 hover:border-brand-pink-light',
          disabled ? 'opacity-60 bg-stone-100 cursor-not-allowed' : ''
        ]"
      />
    </div>
    <p v-if="error" class="mt-1.5 text-xs text-rose-500 font-medium">{{ error }}</p>
    <p v-else-if="hint" class="mt-1.5 text-xs text-stone-500">{{ hint }}</p>
  </div>
</template>
