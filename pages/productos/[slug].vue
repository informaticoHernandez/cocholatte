<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useProducts } from '~/composables/useProducts';
import { useSiteSettings } from '~/composables/useSiteSettings';
import { formatCLP } from '~/utils/currency';
import { buildWhatsAppOrderMessage, getWhatsAppLink } from '~/utils/whatsapp';
import BaseBadge from '~/components/base/BaseBadge.vue';
import QuantitySelector from '~/components/base/QuantitySelector.vue';
import BaseTextarea from '~/components/base/BaseTextarea.vue';
import BaseButton from '~/components/base/BaseButton.vue';
import ProductCard from '~/components/public/ProductCard.vue';
import ProductDetailModal from '~/components/public/ProductDetailModal.vue';

const route = useRoute();
const slug = computed(() => route.params.slug as string);

const { getProductBySlug, products, fetchProducts } = useProducts();
const { settings } = useSiteSettings();

const product = ref(await getProductBySlug(slug.value));
const quantity = ref(1);
const notes = ref('');
const activeImageIndex = ref(0);
const modalProduct = ref<any>(null);
const isModalOpen = ref(false);

// Si no se encontró de inmediato, intentar refrescar productos
if (!product.value) {
  await fetchProducts();
  product.value = await getProductBySlug(slug.value);
}

// Productos relacionados de la misma categoría
const relatedProducts = computed(() => {
  if (!product.value) return [];
  return products.value
    .filter((p) => p.category_id === product.value?.category_id && p.id !== product.value?.id && p.is_active)
    .slice(0, 4);
});

const isSoldOut = computed(() => product.value?.availability === 'sold_out');

const totalReferencial = computed(() => {
  if (!product.value) return 0;
  return product.value.price * quantity.value;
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

const waLink = computed(() => {
  if (!product.value || isSoldOut.value) return '';
  const message = buildWhatsAppOrderMessage({
    productName: product.value.name,
    quantity: quantity.value,
    unitPrice: product.value.price,
    notes: notes.value,
  });
  return getWhatsAppLink(settings.value.whatsapp_number, message);
});

const openWhatsApp = () => {
  if (waLink.value) {
    window.open(waLink.value, '_blank', 'noopener,noreferrer');
  }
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
            price: product.value.price,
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
                :variant="product.availability === 'available' ? 'success' : product.availability === 'made_to_order' ? 'warning' : 'danger'"
              >
                {{ product.availability === 'available' ? 'Disponible' : product.availability === 'made_to_order' ? 'Por encargo' : 'Agotado' }}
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
              {{ formatCLP(product.price) }}
            </p>

            <div class="prose text-stone-600 leading-relaxed font-light pt-2 border-t border-stone-100">
              <p>{{ product.description }}</p>
            </div>
          </div>

          <!-- Selector de Cantidad y Pedido -->
          <div v-if="!isSoldOut" class="space-y-6 pt-6 border-t border-stone-100">
            <div class="flex items-center justify-between">
              <div>
                <span class="block text-sm font-semibold text-brand-chocolate">Cantidad de unidades</span>
                <span class="text-xs text-stone-500">Mínimo 1 unidad</span>
              </div>
              <QuantitySelector v-model="quantity" :min="1" :max="99" />
            </div>

            <BaseTextarea
              v-model="notes"
              label="Observaciones o dedicatoria (opcional)"
              placeholder="Ej: Es para un cumpleaños, mensaje especial en la tarjeta o entrega con dedicatoria..."
              :rows="3"
            />

            <!-- Caja de Total Referencial -->
            <div class="rounded-2xl bg-brand-pink-pastel/50 p-5 border border-brand-pink-pastel flex items-center justify-between">
              <div>
                <span class="block text-xs font-semibold uppercase tracking-wider text-brand-chocolate">Total referencial</span>
                <span class="text-[11px] text-stone-500">El pago se coordina directamente por WhatsApp</span>
              </div>
              <span class="font-serif text-3xl font-bold text-brand-chocolate">
                {{ formatCLP(totalReferencial) }}
              </span>
            </div>

            <!-- Botón WhatsApp -->
            <BaseButton
              variant="primary"
              size="lg"
              block
              @click="openWhatsApp"
            >
              <svg class="h-5 w-5 fill-current mr-2" viewBox="0 0 24 24">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
              </svg>
              Pedir por WhatsApp ({{ formatCLP(totalReferencial) }})
            </BaseButton>
          </div>

          <div v-else class="rounded-2xl bg-rose-50 p-6 border border-rose-200 text-center">
            <p class="font-serif text-lg font-bold text-rose-800">Producto agotado temporalmente</p>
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
