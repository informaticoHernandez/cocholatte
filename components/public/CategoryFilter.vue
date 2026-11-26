<script setup lang="ts">
import type { Category } from '~/types';

interface Props {
  categories: Category[];
  selectedCategoryId: string | null;
}

defineProps<Props>();

const emit = defineEmits<{
  (e: 'select', categoryId: string | null): void;
}>();
</script>

<template>
  <div class="w-full overflow-x-auto pb-2 scrollbar-none">
    <div class="flex items-center gap-2 sm:gap-3 min-w-max px-1">
      <!-- Opción "Todos" -->
      <button
        type="button"
        @click="emit('select', null)"
        class="rounded-full px-5 py-2 text-xs sm:text-sm font-medium transition-all duration-200 select-none shadow-sm"
        :class="[
          selectedCategoryId === null
            ? 'bg-brand-pink text-white shadow-soft scale-105'
            : 'bg-white text-brand-chocolate border border-stone-200 hover:border-brand-pink-light hover:bg-brand-pink-pastel/40'
        ]"
      >
        🍰 Todos los productos
      </button>

      <!-- Categorías Dinámicas -->
      <button
        v-for="cat in categories"
        :key="cat.id"
        type="button"
        @click="emit('select', cat.id)"
        class="rounded-full px-5 py-2 text-xs sm:text-sm font-medium transition-all duration-200 select-none shadow-sm flex items-center gap-1.5"
        :class="[
          selectedCategoryId === cat.id
            ? 'bg-brand-pink text-white shadow-soft scale-105'
            : 'bg-white text-brand-chocolate border border-stone-200 hover:border-brand-pink-light hover:bg-brand-pink-pastel/40'
        ]"
      >
        <span>{{ cat.name }}</span>
      </button>
    </div>
  </div>
</template>
