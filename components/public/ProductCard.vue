<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { ShoppingBag } from 'lucide-vue-next';
import type { Product, ProductVariant } from '~/types';
import { formatCLP } from '~/utils/currency';
import { useCart } from '~/composables/useCart';
import BaseBadge from '~/components/base/BaseBadge.vue';
import BaseButton from '~/components/base/BaseButton.vue';

interface Props {
  product: Product;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'open-detail', product: Product): void;
}>();

const { addItem, lastAddedId } = useCart();

const activeVariants = computed(() => (props.product.variants || []).filter((v) => v.is_active));
const hasVariants = computed(() => !!props.product.has_variants && activeVariants.value.length > 0);

const selectedVariant = ref<ProductVariant | null>(null);

const initSelectedVariant = () => {
  if (!hasVariants.value) {
    selectedVariant.value = null;
    return;
  }
  // Seleccionar la primera variante disponible; si no hay, la primera activa
  const firstAvailable = activeVariants.value.find((v) => v.availability !== 'sold_out');
  selectedVariant.value = firstAvailable || activeVariants.value[0] || null;
};

watch(
  () => props.product,
  () => {
    initSelectedVariant();
  },
  { immediate: true }
);

const currentPrice = computed(() => {
  if (hasVariants.value && selectedVariant.value) {
    return selectedVariant.value.price;
  }
  return props.product.price;
});

const currentAvailability = computed(() => {
  if (hasVariants.value && selectedVariant.value) {
    return selectedVariant.value.availability;
  }
  return props.product.availability;
});

const isSoldOut = computed(() => currentAvailability.value === 'sold_out');

const availabilityBadge = computed(() => {
  switch (currentAvailability.value) {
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

const handleAddToCart = (e: MouseEvent) => {
  e.stopPropagation();
  if (isSoldOut.value) return;
  addItem(props.product, 1, selectedVariant.value || undefined);
};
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

        <!-- Selector de Tamaños (Chips compactos) -->
        <div v-if="hasVariants" class="mt-3 flex flex-wrap items-center gap-1.5" @click.stop>
          <span class="text-[10px] text-stone-400 font-medium mr-0.5">Tamaño:</span>
          <button
            v-for="v in activeVariants"
            :key="v.id"
            type="button"
            @click="selectedVariant = v"
            :disabled="v.availability === 'sold_out'"
            class="px-2 py-0.5 text-[11px] font-medium rounded-lg transition-all border"
            :class="[
              selectedVariant?.id === v.id
                ? 'bg-brand-pink text-white border-brand-pink shadow-xs'
                : v.availability === 'sold_out'
                ? 'bg-stone-100 text-stone-300 border-stone-200 cursor-not-allowed line-through'
                : 'bg-white text-stone-600 border-stone-200 hover:border-brand-pink-pastel hover:text-brand-pink-dark'
            ]"
            :title="v.availability === 'sold_out' ? `${v.name} (Agotado)` : v.name"
          >
            {{ v.name }}
          </button>
        </div>
      </div>

      <!-- Precio y Acción -->
      <div class="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-brand-pink-pastel/40">
        <div>
          <span class="text-[10px] uppercase tracking-wider text-stone-400 block font-medium">
            {{ hasVariants && !selectedVariant ? 'Desde' : 'Precio' }}
          </span>
          <span class="font-serif text-lg sm:text-xl font-bold text-brand-chocolate">
            {{ formatCLP(currentPrice) }}
          </span>
        </div>

        <BaseButton
          variant="outline"
          size="sm"
          :disabled="isSoldOut"
          @click="handleAddToCart"
          class="inline-flex items-center gap-1.5 transition-transform active:scale-95"
          :class="{ 'ring-2 ring-brand-pink scale-105': lastAddedId === (selectedVariant ? `${product.id}__${selectedVariant.id}` : product.id) }"
        >
          <ShoppingBag :size="16" class="text-brand-pink shrink-0" :stroke-width="1.8" />
          <span>{{ isSoldOut ? 'Agotado' : 'Agregar' }}</span>
        </BaseButton>
      </div>
    </div>
  </div>
</template>
