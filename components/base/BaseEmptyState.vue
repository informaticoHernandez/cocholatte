<script setup lang="ts">
import BaseButton from './BaseButton.vue';

interface Props {
  title?: string;
  description?: string;
  actionText?: string;
}

withDefaults(defineProps<Props>(), {
  title: 'No se encontraron resultados',
  description: 'Intenta ajustando los filtros o realizando otra búsqueda.',
  actionText: '',
});

defineEmits<{
  (e: 'action'): void;
}>();
</script>

<template>
  <div class="flex flex-col items-center justify-center p-8 sm:p-12 text-center max-w-md mx-auto">
    <!-- Icono o ilustración delicada de repostería -->
    <div class="w-20 h-20 rounded-full bg-brand-pink-pastel flex items-center justify-center text-brand-pink mb-4 shadow-soft">
      <svg class="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
      </svg>
    </div>
    <h4 class="font-serif text-lg font-bold text-brand-chocolate mb-2">{{ title }}</h4>
    <p class="text-xs sm:text-sm text-stone-500 mb-6 leading-relaxed">{{ description }}</p>
    <BaseButton v-if="actionText" variant="outline" size="sm" @click="$emit('action')">
      {{ actionText }}
    </BaseButton>
  </div>
</template>
