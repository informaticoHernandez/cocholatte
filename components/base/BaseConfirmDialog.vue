<script setup lang="ts">
import BaseModal from './BaseModal.vue';
import BaseButton from './BaseButton.vue';

interface Props {
  modelValue: boolean;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'primary';
  loading?: boolean;
}

withDefaults(defineProps<Props>(), {
  modelValue: false,
  title: '¿Confirmar acción?',
  message: '¿Estás seguro de continuar con esta operación?',
  confirmText: 'Confirmar',
  cancelText: 'Cancelar',
  variant: 'danger',
  loading: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void;
  (e: 'confirm'): void;
  (e: 'cancel'): void;
}>();

const onCancel = () => {
  emit('update:modelValue', false);
  emit('cancel');
};

const onConfirm = () => {
  emit('confirm');
};
</script>

<template>
  <BaseModal
    :model-value="modelValue"
    :title="title"
    max-width="sm"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="py-2">
      <p class="text-sm text-stone-600 leading-relaxed">{{ message }}</p>
    </div>
    <template #footer>
      <BaseButton variant="ghost" size="sm" @click="onCancel" :disabled="loading">
        {{ cancelText }}
      </BaseButton>
      <BaseButton :variant="variant" size="sm" :loading="loading" @click="onConfirm">
        {{ confirmText }}
      </BaseButton>
    </template>
  </BaseModal>
</template>
