<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ShoppingBag } from 'lucide-vue-next';
import { useProducts } from '~/composables/useProducts';
import { useCart } from '~/composables/useCart';
import { formatCLP } from '~/utils/currency';
import type { ProductVariant } from '~/types';
import BaseBadge from '~/components/base/BaseBadge.vue';
import QuantitySelector from '~/components/base/QuantitySelector.vue';
import BaseButton from '~/components/base/BaseButton.vue';
import ProductCard from '~/components/public/ProductCard.vue';
import ProductDetailModal from '~/components/public/ProductDetailModal.vue';

const route = useRoute();
const slug = computed(() => route.params.slug as string);

const { getProductBySlug, products, fetchProducts } = useProducts();
const { addItem } = useCart();

const product = ref(await getProductBySlug(slug.value));
const quantity = ref(1);
const activeImageIndex = ref(0);
const modalProduct = ref<any>(null);
const isModalOpen = ref(false);
const selectedVariant = ref<ProductVariant | null>(null);

// Si no se encontró de inmediato, intentar refrescar productos
if (!product.value) {
  await fetchProducts();
  product.value = await getProductBySlug(slug.value);
}

const activeVariants = computed(() => (product.value?.variants || []).filter((v) => v.is_active));
const hasVariants = computed(() => !!product.value?.has_variants && activeVariants.value.length > 0);

const initSelectedVariant = () => {
  if (!hasVariants.value) {
    selectedVariant.value = null;
    return;
  }
  const firstAvailable = activeVariants.value.find((v) => v.availability !== 'sold_out');
  selectedVariant.value = firstAvailable || activeVariants.value[0] || null;
};

watch(
  () => product.value,
  () => {
    initSelectedVariant();
  },
  { immediate: true }
);

// Productos relacionados de la misma categoría
const relatedProducts = computed(() => {
  if (!product.value) return [];
  return products.value
    .filter((p) => p.category_id === product.value?.category_id && p.id !== product.value?.id && p.is_active)
    .slice(0, 4);
});

const currentPrice = computed(() => {
  if (hasVariants.value && selectedVariant.value) {
    return selectedVariant.value.price;
  }
  return product.value?.price || 0;
});

const currentAvailability = computed(() => {
  if (hasVariants.value && selectedVariant.value) {
    return selectedVariant.value.availability;
  }
  return product.value?.availability || 'available';
});

const isSoldOut = computed(() => currentAvailability.value === 'sold_out');

const totalReferencial = computed(() => {
  return currentPrice.value * quantity.value;
});

const images = computed(() => {
  if (!product.value) return [];
  const list: string[] = [];
  if (product.value.image_path) list.push(product.value.image_path);
  if (product.value.additional_images && Array.isArray(product.value.additional_images)) {
    product.value.additional_images.forEach((img) => {
      if (img && !list.includes(img)) list.push(img);
    });
  }
  return list.length > 0 ? list : ['/images/seed/torta-chocolate.svg'];
});

const handleAddToCart = () => {
  if (!product.value || isSoldOut.value) return;
  addItem(product.value, quantity.value, selectedVariant.value || undefined);
};

const openRelatedDetail = (p: any) => {
  modalProduct.value = p;
  isModalOpen.value = true;
};

// SEO Dinámico para Nuxt 4 SSR
useHead(() => {
  if (!product.value) {
    return { title: 'Producto no encontrado — Cocholatte Repostero' };
  }
  return {
    title: `${product.value.name} — Cocholatte Repostero`,
    meta: [
      { name: 'description', content: product.value.description },
      { property: 'og:title', content: `${product.value.name} — Cocholatte Repostero` },
      { property: 'og:description', content: product.value.description },
      { property: 'og:image', content: images.value[0] || '/images/logo-cocholatte.svg' },
      { property: 'og:type', content: 'product' },
    ],
    script: [
      {
        type: 'application/ld+json',
        children: JSON.stringify({
          '@context': 'https://schema.org/',
          '@type': 'Product',
          name: product.value.name,
          description: product.value.description,
          image: images.value,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'CLP',
            price: currentPrice.value,
            availability: isSoldOut.value ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
          },
        }),
      },
    ],
  };
});
</script>

<template>
  <div class="py-12 sm:py-16 bg-brand-vanilla min-h-screen">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Breadcrumb -->
      <nav class="flex items-center gap-2 text-xs text-stone-500 mb-8" aria-label="Breadcrumb">
        <NuxtLink to="/" class="hover:text-brand-pink transition-colors">Inicio</NuxtLink>
        <span>/</span>
        <NuxtLink to="/#productos" class="hover:text-brand-pink transition-colors">Productos</NuxtLink>
        <span>/</span>
        <span class="text-brand-chocolate font-medium truncate">{{ product?.name || 'Cargando...' }}</span>
      </nav>

      <!-- Producto no encontrado -->
      <div v-if="!product" class="text-center py-24 bg-white rounded-3xl p-8 border border-brand-pink-pastel max-w-lg mx-auto">
        <h2 class="font-serif text-2xl font-bold text-brand-chocolate mb-3">Producto no encontrado</h2>
        <p class="text-sm text-stone-500 mb-6">El producto que buscas ya no está disponible o la dirección no es correcta.</p>
        <NuxtLink to="/#productos">
          <BaseButton variant="primary">Volver al catálogo</BaseButton>
        </NuxtLink>
      </div>

      <!-- Ficha de Producto Individual -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-12 bg-white rounded-4xl p-6 sm:p-10 border border-brand-pink-pastel/60 shadow-soft">
        <!-- Galería de Fotos -->
        <div class="lg:col-span-6 space-y-4">
          <div class="relative w-full aspect-square rounded-3xl overflow-hidden bg-brand-vanilla border border-brand-pink-pastel/60 shadow-soft">
            <img
              :src="images[activeImageIndex] || '/images/seed/torta-chocolate.svg'"
              :alt="product.name"
              class="w-full h-full object-cover"
            />
            <div class="absolute top-4 left-4">
              <BaseBadge
                :variant="currentAvailability === 'available' ? 'success' : currentAvailability === 'made_to_order' ? 'warning' : 'danger'"
              >
                {{ currentAvailability === 'available' ? 'Disponible' : currentAvailability === 'made_to_order' ? 'Por encargo' : 'Agotado' }}
              </BaseBadge>
            </div>
          </div>

          <!-- Miniaturas -->
          <div v-if="images.length > 1" class="flex items-center gap-3 overflow-x-auto pb-2">
            <button
              v-for="(img, idx) in images"
              :key="idx"
              @click="activeImageIndex = idx"
              class="w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0"
              :class="activeImageIndex === idx ? 'border-brand-pink scale-105 shadow-soft' : 'border-stone-200 opacity-60 hover:opacity-100'"
            >
              <img :src="img" :alt="product.name" class="w-full h-full object-cover" />
            </button>
          </div>
        </div>

        <!-- Información y Formulario de Pedido WhatsApp -->
        <div class="lg:col-span-6 flex flex-col justify-between text-left space-y-6">
          <div class="space-y-4">
            <p v-if="product.category" class="text-xs font-semibold uppercase tracking-wider text-brand-pink">
              {{ product.category.name }}
            </p>

            <h1 class="font-serif text-3xl sm:text-4xl font-bold text-brand-chocolate tracking-tight">
              {{ product.name }}
            </h1>

            <p class="font-serif text-3xl font-bold text-brand-pink-dark">
              {{ formatCLP(currentPrice) }}
            </p>

            <!-- Selector de Variantes de Tamaño si corresponde -->
            <div v-if="hasVariants" class="space-y-3 pt-3 border-t border-brand-pink-pastel/40">
              <label class="block text-xs font-semibold text-brand-chocolate uppercase tracking-wider">
                Selecciona un tamaño
              </label>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <button
                  v-for="v in activeVariants"
                  :key="v.id"
                  type="button"
                  @click="selectedVariant = v"
                  :disabled="v.availability === 'sold_out'"
                  class="flex flex-col p-3 rounded-2xl border text-left transition-all relative"
                  :class="[
                    selectedVariant?.id === v.id
                      ? 'border-brand-pink bg-brand-pink-pastel/30 ring-2 ring-brand-pink/50'
                      : v.availability === 'sold_out'
                      ? 'border-stone-200 bg-stone-50 opacity-50 cursor-not-allowed'
                      : 'border-stone-200 bg-white hover:border-brand-pink-pastel'
                  ]"
                >
                  <div class="flex items-center justify-between">
                    <span class="font-medium text-xs text-brand-chocolate">{{ v.name }}</span>
                    <span v-if="v.availability === 'sold_out'" class="text-[10px] text-rose-500 font-medium">Agotado</span>
                  </div>
                  <span class="text-xs font-serif font-bold text-brand-pink-dark mt-1">
                    {{ formatCLP(v.price) }}
                  </span>
                </button>
              </div>
            </div>

            <div class="prose text-stone-600 leading-relaxed font-light pt-2 border-t border-stone-100">
              <p>{{ product.description }}</p>
            </div>
          </div>

          <!-- Selector de Cantidad y Botón de Carrito -->
          <div v-if="!isSoldOut" class="space-y-6 pt-6 border-t border-stone-100">
            <div class="flex items-center justify-between">
              <div>
                <span class="block text-sm font-semibold text-brand-chocolate">Cantidad de unidades</span>
                <span class="text-xs text-stone-500">Mínimo 1 unidad</span>
              </div>
              <QuantitySelector v-model="quantity" :min="1" :max="99" />
            </div>

            <!-- Caja de Subtotal -->
            <div class="rounded-2xl bg-brand-pink-pastel/50 p-5 border border-brand-pink-pastel flex items-center justify-between">
              <div>
                <span class="block text-xs font-semibold uppercase tracking-wider text-brand-chocolate">Subtotal</span>
                <span class="text-[11px] text-stone-500">{{ quantity }} {{ quantity === 1 ? 'unidad' : 'unidades' }}</span>
              </div>
              <span class="font-serif text-3xl font-bold text-brand-chocolate">
                {{ formatCLP(totalReferencial) }}
              </span>
            </div>

            <!-- Botón Agregar al Carrito -->
            <BaseButton
              variant="primary"
              size="lg"
              block
              @click="handleAddToCart"
              class="flex items-center justify-center gap-2"
            >
              <ShoppingBag :size="20" :stroke-width="1.8" />
              <span>Agregar al carrito ({{ formatCLP(totalReferencial) }})</span>
            </BaseButton>
          </div>

          <div v-else class="rounded-2xl bg-rose-50 p-6 border border-rose-200 text-center">
            <p class="font-serif text-lg font-bold text-rose-800">Producto o tamaño agotado temporalmente</p>
            <p class="text-xs text-rose-600 mt-1">Vuelve a consultar pronto o revisa nuestras otras delicias.</p>
          </div>
        </div>
      </div>

      <!-- Productos Relacionados -->
      <div v-if="relatedProducts.length > 0" class="mt-20">
        <h3 class="font-serif text-2xl font-bold text-brand-chocolate mb-8 text-left">
          Otras delicias que te encantarán
        </h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <ProductCard
            v-for="p in relatedProducts"
            :key="p.id"
            :product="p"
            @open-detail="openRelatedDetail"
          />
        </div>
      </div>
    </div>

    <!-- Modal para productos relacionados -->
    <ProductDetailModal
      v-model="isModalOpen"
      :product="modalProduct"
    />
  </div>
</template>
