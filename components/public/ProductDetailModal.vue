<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { ShoppingBag } from 'lucide-vue-next';
import type { Product } from '~/types';
import { formatCLP } from '~/utils/currency';
import { useCart } from '~/composables/useCart';
import BaseDrawer from '~/components/base/BaseDrawer.vue';
import BaseBadge from '~/components/base/BaseBadge.vue';
import QuantitySelector from '~/components/base/QuantitySelector.vue';
import BaseButton from '~/components/base/BaseButton.vue';

interface Props {
  modelValue: boolean;
  product: Product | null;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  product: null,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
}>();

const { addItem, lastAddedId } = useCart();

const quantity = ref(1);
const activeImageIndex = ref(0);

// Resetear estado al cambiar de producto
watch(
  () => props.product,
  () => {
    quantity.value = 1;
    activeImageIndex.value = 0;
  }
);

const images = computed(() => {
  if (!props.product) return [];
  const list: string[] = [];
  if (props.product.image_path) {
    list.push(props.product.image_path);
  }
  if (props.product.additional_images && Array.isArray(props.product.additional_images)) {
    props.product.additional_images.forEach((img) => {
      if (img && !list.includes(img)) list.push(img);
    });
  }
  return list.length > 0 ? list : ['/images/seed/torta-chocolate.svg'];
});

const totalReferencial = computed(() => {
  if (!props.product) return 0;
  return props.product.price * quantity.value;
});

const isSoldOut = computed(() => props.product?.availability === 'sold_out');

const handleAddToCart = () => {
  if (!props.product || isSoldOut.value) return;
  addItem(props.product, quantity.value);
  emit('update:modelValue', false);
};
</script>

<template>
  <BaseDrawer
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div v-if="product" class="space-y-6 text-left">
      <!-- Galería de Fotos -->
      <div class="relative w-full aspect-square rounded-3xl overflow-hidden bg-brand-vanilla shadow-soft border border-brand-pink-pastel/60">
        <img
          :src="images[activeImageIndex] || '/images/seed/torta-chocolate.svg'"
          :alt="product.name"
          class="w-full h-full object-cover transition-all duration-300"
        />

        <div class="absolute top-4 left-4">
          <BaseBadge
            :variant="product.availability === 'available' ? 'success' : product.availability === 'made_to_order' ? 'warning' : 'danger'"
          >
            {{ product.availability === 'available' ? 'Disponible' : product.availability === 'made_to_order' ? 'Por encargo' : 'Agotado' }}
          </BaseBadge>
        </div>
      </div>

      <!-- Miniaturas si hay más de 1 imagen -->
      <div v-if="images.length > 1" class="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          v-for="(img, idx) in images"
          :key="idx"
          @click="activeImageIndex = idx"
          class="w-16 h-16 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0"
          :class="activeImageIndex === idx ? 'border-brand-pink scale-105' : 'border-stone-200 opacity-60 hover:opacity-100'"
        >
          <img :src="img" :alt="product.name" class="w-full h-full object-cover" />
        </button>
      </div>

      <!-- Título y Categoría -->
      <div>
        <p v-if="product.category" class="text-xs font-semibold uppercase tracking-wider text-brand-pink mb-1">
          {{ product.category.name }}
        </p>
        <h2 class="font-serif text-2xl font-bold text-brand-chocolate">
          {{ product.name }}
        </h2>
        <p class="font-serif text-2xl font-bold text-brand-pink-dark mt-2">
          {{ formatCLP(product.price) }} <span class="text-xs font-sans text-stone-500 font-normal">c/u</span>
        </p>
      </div>

      <!-- Descripción Completa -->
      <div class="prose prose-sm text-stone-600 leading-relaxed font-light">
        <p>{{ product.description }}</p>
      </div>

      <!-- Selector de Cantidad -->
      <div v-if="!isSoldOut" class="border-t border-b border-brand-pink-pastel/50 py-4 flex items-center justify-between">
        <div>
          <span class="block text-sm font-semibold text-brand-chocolate">Cantidad</span>
          <span class="text-xs text-stone-500">Mínimo 1 unidad</span>
        </div>
        <QuantitySelector v-model="quantity" :min="1" :max="99" />
      </div>

      <!-- Subtotal del Producto -->
      <div v-if="!isSoldOut" class="rounded-2xl bg-brand-pink-pastel/40 p-4 border border-brand-pink-pastel flex items-center justify-between">
        <div>
          <span class="block text-xs font-semibold uppercase tracking-wider text-brand-chocolate">Subtotal</span>
          <span class="text-[11px] text-stone-500">{{ quantity }} {{ quantity === 1 ? 'unidad' : 'unidades' }}</span>
        </div>
        <div class="text-right">
          <span class="font-serif text-2xl font-bold text-brand-chocolate">
            {{ formatCLP(totalReferencial) }}
          </span>
        </div>
      </div>
    </div>

    <!-- Footer con Botón de Agregar al Carrito -->
    <template #footer>
      <div v-if="product">
        <div v-if="isSoldOut" class="text-center py-2">
          <p class="text-sm font-medium text-rose-600">Este producto se encuentra temporalmente agotado.</p>
        </div>
        <BaseButton
          v-else
          variant="primary"
          size="lg"
          block
          class="flex items-center justify-center gap-2"
          @click="handleAddToCart"
        >
          <ShoppingBag :size="20" :stroke-width="1.8" />
          <span>Agregar al carrito ({{ formatCLP(totalReferencial) }})</span>
        </BaseButton>
      </div>
    </template>
  </BaseDrawer>
</template>
