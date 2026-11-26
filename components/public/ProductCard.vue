<script setup lang="ts">
import { computed } from 'vue';
import type { Product } from '~/types';
import { formatCLP } from '~/utils/currency';
import BaseBadge from '~/components/base/BaseBadge.vue';
import BaseButton from '~/components/base/BaseButton.vue';

interface Props {
  product: Product;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'open-detail', product: Product): void;
}>();

const availabilityBadge = computed(() => {
  switch (props.product.availability) {
    case 'available':
      return { variant: 'success' as const, text: 'Disponible' };
    case 'made_to_order':
      return { variant: 'warning' as const, text: 'Por encargo' };
    case 'sold_out':
      return { variant: 'danger' as const, text: 'Agotado' };
    default:
      return { variant: 'neutral' as const, text: 'Consultar' };
  }
});

const isSoldOut = computed(() => props.product.availability === 'sold_out');
</script>

<template>
  <div
    class="group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-white border border-brand-pink-pastel/60 shadow-soft hover:shadow-soft-hover transition-all duration-300 hover:-translate-y-1.5"
  >
    <!-- Contenedor de Fotografía -->
    <div class="relative w-full aspect-square overflow-hidden bg-brand-vanilla cursor-pointer" @click="emit('open-detail', product)">
      <img
        :src="product.image_path || '/images/seed/torta-chocolate.svg'"
        :alt="product.name"
        loading="lazy"
        class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        :class="{ 'grayscale opacity-70': isSoldOut }"
      />

      <!-- Badge de Disponibilidad -->
      <div class="absolute top-3 left-3">
        <BaseBadge :variant="availabilityBadge.variant" size="sm">
          {{ availabilityBadge.text }}
        </BaseBadge>
      </div>

      <!-- Badge Destacado -->
      <div v-if="product.is_featured" class="absolute top-3 right-3">
        <BaseBadge variant="pink" size="sm">
          ⭐ Destacado
        </BaseBadge>
      </div>

      <!-- Overlay si está agotado -->
      <div
        v-if="isSoldOut"
        class="absolute inset-0 bg-brand-chocolate/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      >
        <span class="rounded-full bg-white/90 px-4 py-1.5 font-serif text-xs font-bold uppercase tracking-wider text-rose-700 shadow-md">
          Agotado temporalmente
        </span>
      </div>
    </div>

    <!-- Información del Producto -->
    <div class="flex flex-1 flex-col justify-between p-5 text-left">
      <div>
        <!-- Categoría -->
        <p v-if="product.category" class="text-[11px] font-semibold uppercase tracking-wider text-brand-pink mb-1">
          {{ product.category.name }}
        </p>

        <!-- Nombre -->
        <h3
          class="font-serif text-lg font-bold text-brand-chocolate line-clamp-1 group-hover:text-brand-pink-dark transition-colors cursor-pointer"
          @click="emit('open-detail', product)"
        >
          {{ product.name }}
        </h3>

        <!-- Descripción corta -->
        <p class="mt-1 text-xs text-stone-500 line-clamp-2 leading-relaxed font-light">
          {{ product.description }}
        </p>
      </div>

      <!-- Precio y Acción -->
      <div class="mt-4 flex items-center justify-between pt-3 border-t border-brand-pink-pastel/40">
        <div>
          <span class="text-[10px] uppercase tracking-wider text-stone-400 block font-medium">Precio</span>
          <span class="font-serif text-lg sm:text-xl font-bold text-brand-chocolate">
            {{ formatCLP(product.price) }}
          </span>
        </div>

        <BaseButton
          variant="outline"
          size="sm"
          :disabled="isSoldOut"
          @click="emit('open-detail', product)"
        >
          {{ isSoldOut ? 'Agotado' : 'Pedir' }}
        </BaseButton>
      </div>
    </div>
  </div>
</template>
