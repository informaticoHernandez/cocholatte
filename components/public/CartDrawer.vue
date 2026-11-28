<script setup lang="ts">
import { ref, computed } from 'vue';
import { ShoppingBag, Trash2, ArrowRight, X, AlertTriangle } from 'lucide-vue-next';
import { useCart } from '~/composables/useCart';
import { useSiteSettings } from '~/composables/useSiteSettings';
import { useToast } from '~/composables/useToast';
import { formatCLP } from '~/utils/currency';
import { buildMultiProductOrderMessage, getWhatsAppLink } from '~/utils/whatsapp';
import BaseDrawer from '~/components/base/BaseDrawer.vue';
import BaseButton from '~/components/base/BaseButton.vue';
import BaseConfirmDialog from '~/components/base/BaseConfirmDialog.vue';
import QuantitySelector from '~/components/base/QuantitySelector.vue';
import BaseTextarea from '~/components/base/BaseTextarea.vue';

const {
  items,
  isOpen,
  notes,
  isValidating,
  totalItemsCount,
  totalReferencial,
  isEmpty,
  updateQuantity,
  removeItem,
  clearCart,
  closeCart,
  validateCartItems,
} = useCart();

const { settings } = useSiteSettings();
const toast = useToast();

const isConfirmClearOpen = ref(false);

const handleConfirmClear = () => {
  clearCart();
  isConfirmClearOpen.value = false;
};

const handleWhatsAppCheckout = async () => {
  if (isEmpty.value) {
    toast.warning('Tu carrito está vacío.');
    return;
  }

  // Validar disponibilidad y precios actuales contra Supabase
  const validation = await validateCartItems();
  if (!validation.valid && validation.message) {
    toast.warning(validation.message, 'Aviso de actualización');
    return;
  }

  const message = buildMultiProductOrderMessage({
    items: items.value,
    notes: notes.value,
  });

  const link = getWhatsAppLink(settings.value.whatsapp_number, message);
  if (!link) {
    toast.error('No se pudo generar el enlace de WhatsApp. Verifica el número configurado.');
    return;
  }

  // Abrir WhatsApp sin vaciar automáticamente el carrito
  window.open(link, '_blank', 'noopener,noreferrer');
};
</script>

<template>
  <BaseDrawer
    :model-value="isOpen"
    @update:model-value="isOpen = $event"
  >
    <!-- Título Principal con Contador de Unidades a la Derecha -->
    <template #title>
      <div class="flex items-center gap-2 min-w-0">
        <h3 class="font-serif text-lg sm:text-xl font-bold text-brand-chocolate truncate">
          Mi pedido
        </h3>
        <span
          v-if="!isEmpty"
          class="inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold rounded-full bg-brand-pink-pastel text-brand-pink-dark shrink-0"
        >
          {{ totalItemsCount }} {{ totalItemsCount === 1 ? 'unidad' : 'unidades' }}
        </span>
      </div>
    </template>

    <!-- Acción Vaciar en la Cabecera Superior antes del botón de cierre -->
    <template #header-actions>
      <button
        v-if="!isEmpty"
        type="button"
        @click="isConfirmClearOpen = true"
        class="text-xs text-stone-500 hover:text-rose-600 transition-colors inline-flex items-center gap-1 py-1 px-2 rounded-lg hover:bg-rose-50 focus:outline-none focus:ring-1 focus:ring-rose-400"
        title="Vaciar carrito"
      >
        <Trash2 :size="14" />
        <span>Vaciar</span>
      </button>
    </template>

    <div class="flex flex-col h-full -mx-6 -my-6">
      <!-- Estado Vacío -->
      <div
        v-if="isEmpty"
        class="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4"
      >
        <div class="w-20 h-20 rounded-full bg-brand-pink-pastel/70 flex items-center justify-center text-brand-pink shadow-soft">
          <ShoppingBag :size="36" :stroke-width="1.6" />
        </div>
        <div class="space-y-1">
          <h4 class="font-serif text-xl font-bold text-brand-chocolate">Tu carrito está vacío</h4>
          <p class="text-xs sm:text-sm text-stone-500 max-w-xs leading-relaxed font-light">
            Agrega tus delicias favoritas para realizar un pedido.
          </p>
        </div>
        <BaseButton variant="primary" size="md" @click="closeCart">
          Explorar productos
        </BaseButton>
      </div>

      <!-- Listado de Productos con Scroll Interno -->
      <div v-else class="flex-1 overflow-y-auto px-6 py-4 space-y-4 divide-y divide-brand-pink-pastel/30">
        <div
          v-for="item in items"
          :key="item.id"
          class="pt-4 first:pt-0 flex gap-4 items-center group transition-all"
        >
          <!-- Fotografía del Producto -->
          <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-brand-vanilla border border-brand-pink-pastel/60 shrink-0 shadow-sm">
            <img
              :src="item.image_path || '/images/seed/torta-chocolate.svg'"
              :alt="item.name"
              class="w-full h-full object-cover"
            />
          </div>

          <!-- Detalles del Producto -->
          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <h4 class="font-serif text-sm sm:text-base font-bold text-brand-chocolate truncate">
                  {{ item.name }}
                </h4>
                <p v-if="item.variant_name" class="text-xs text-brand-pink font-medium mt-0.5">
                  Tamaño: {{ item.variant_name }}
                </p>
              </div>
              <button
                type="button"
                @click="removeItem(item.id)"
                class="text-stone-400 hover:text-rose-600 transition-colors p-1 rounded-md focus:outline-none shrink-0"
                :title="`Eliminar ${item.name}`"
                :aria-label="`Eliminar ${item.name}`"
              >
                <Trash2 :size="16" />
              </button>
            </div>

            <p class="text-xs text-stone-500 font-light mt-0.5">
              {{ formatCLP(item.price) }} c/u
            </p>

            <!-- Selector de Cantidad y Subtotal -->
            <div class="mt-3 flex items-center justify-between">
              <QuantitySelector
                :model-value="item.quantity"
                :min="1"
                :max="99"
                @update:model-value="updateQuantity(item.id, $event)"
              />
              <span class="font-serif text-sm sm:text-base font-bold text-brand-pink-dark">
                {{ formatCLP(item.price * item.quantity) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Observaciones Generales del Pedido -->
        <div class="pt-6">
          <label class="block text-xs font-semibold text-brand-chocolate uppercase tracking-wider mb-2">
            Observaciones generales (opcional)
          </label>
          <BaseTextarea
            v-model="notes"
            placeholder="Ej: Es para un cumpleaños, dedicatoria especial, fecha preferida de entrega..."
            :rows="3"
            maxlength="400"
          />
        </div>
      </div>

      <!-- Resumen y Acciones Inferiores (Sticky en móvil y desktop) -->
      <div v-if="!isEmpty" class="px-6 py-4 bg-brand-vanilla/90 backdrop-blur-md border-t border-brand-pink-pastel/60 space-y-3 shadow-lg">
        <div class="flex items-center justify-between text-brand-chocolate">
          <span class="text-xs uppercase tracking-wider font-semibold text-stone-500">Total referencial</span>
          <span class="font-serif text-2xl font-bold text-brand-chocolate">
            {{ formatCLP(totalReferencial) }}
          </span>
        </div>

        <p class="text-[11px] text-stone-500 leading-snug font-light">
          El total no incluye costos de despacho específicos a coordinar por WhatsApp.
        </p>

        <div class="flex flex-col gap-2 pt-1">
          <BaseButton
            variant="primary"
            size="lg"
            class="w-full justify-center shadow-md shadow-brand-pink/20"
            :loading="isValidating"
            @click="handleWhatsAppCheckout"
          >
            <span class="flex items-center justify-center gap-2">
              <span>Enviar pedido por WhatsApp</span>
              <ArrowRight :size="18" />
            </span>
          </BaseButton>

          <BaseButton
            variant="ghost"
            size="sm"
            class="w-full text-stone-600 hover:text-brand-chocolate"
            @click="closeCart"
          >
            Seguir comprando
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- Diálogo de Confirmación para Vaciar Carrito -->
    <BaseConfirmDialog
      v-model="isConfirmClearOpen"
      title="¿Vaciar tu pedido?"
      message="¿Estás seguro de que deseas eliminar todos los productos seleccionados? Esta acción no se puede deshacer."
      confirm-text="Sí, vaciar"
      cancel-text="Cancelar"
      variant="danger"
      @confirm="handleConfirmClear"
    />
  </BaseDrawer>
</template>
