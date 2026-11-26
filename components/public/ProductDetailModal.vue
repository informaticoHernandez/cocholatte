<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { Product } from '~/types';
import { formatCLP } from '~/utils/currency';
import { buildWhatsAppOrderMessage, getWhatsAppLink } from '~/utils/whatsapp';
import { useSiteSettings } from '~/composables/useSiteSettings';
import BaseDrawer from '~/components/base/BaseDrawer.vue';
import BaseBadge from '~/components/base/BaseBadge.vue';
import QuantitySelector from '~/components/base/QuantitySelector.vue';
import BaseTextarea from '~/components/base/BaseTextarea.vue';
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

const { settings } = useSiteSettings();

const quantity = ref(1);
const notes = ref('');
const activeImageIndex = ref(0);

// Resetear estado al cambiar de producto
watch(
  () => props.product,
  () => {
    quantity.value = 1;
    notes.value = '';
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

const waLink = computed(() => {
  if (!props.product || isSoldOut.value) return '';
  const message = buildWhatsAppOrderMessage({
    productName: props.product.name,
    quantity: quantity.value,
    unitPrice: props.product.price,
    notes: notes.value,
  });
  return getWhatsAppLink(settings.value.whatsapp_number, message);
});

const openWhatsApp = () => {
  if (waLink.value) {
    window.open(waLink.value, '_blank', 'noopener,noreferrer');
  }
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

      <!-- Campo de Observaciones -->
      <div v-if="!isSoldOut">
        <BaseTextarea
          v-model="notes"
          label="Observaciones o dedicatoria (opcional)"
          placeholder="Ej: Es para un cumpleaños, mensaje especial en la tarjeta o entrega con dedicatoria..."
          :rows="3"
        />
      </div>

      <!-- Total Referencial -->
      <div v-if="!isSoldOut" class="rounded-2xl bg-brand-pink-pastel/40 p-4 border border-brand-pink-pastel flex items-center justify-between">
        <div>
          <span class="block text-xs font-semibold uppercase tracking-wider text-brand-chocolate">Total referencial</span>
          <span class="text-[11px] text-stone-500">El pago se coordina por WhatsApp</span>
        </div>
        <div class="text-right">
          <span class="font-serif text-2xl font-bold text-brand-chocolate">
            {{ formatCLP(totalReferencial) }}
          </span>
        </div>
      </div>
    </div>

    <!-- Footer con Botón de WhatsApp -->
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
          @click="openWhatsApp"
        >
          <svg class="h-5 w-5 fill-current mr-2" viewBox="0 0 24 24">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
          </svg>
          Pedir por WhatsApp ({{ formatCLP(totalReferencial) }})
        </BaseButton>
      </div>
    </template>
  </BaseDrawer>
</template>
