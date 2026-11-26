<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import type { Product } from '~/types';
import { useProducts } from '~/composables/useProducts';
import { useCategories } from '~/composables/useCategories';
import { useToast } from '~/composables/useToast';
import { formatCLP } from '~/utils/currency';
import BaseButton from '~/components/base/BaseButton.vue';
import BaseBadge from '~/components/base/BaseBadge.vue';
import BaseConfirmDialog from '~/components/base/BaseConfirmDialog.vue';
import BaseSwitch from '~/components/base/BaseSwitch.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const { products, isLoading, fetchProducts, updateProduct, deleteProduct } = useProducts();
const { categories, fetchCategories } = useCategories();
const toast = useToast();

const searchQuery = ref('');
const selectedCategoryId = ref('');
const productToDelete = ref<Product | null>(null);
const isDeleteDialogOpen = ref(false);
const isDeleting = ref(false);

onMounted(async () => {
  await Promise.all([
    fetchProducts({}, true),
    fetchCategories(true),
  ]);
});

const filteredProducts = computed(() => {
  return products.value.filter((p) => {
    if (selectedCategoryId.value && p.category_id !== selectedCategoryId.value) {
      return false;
    }
    if (searchQuery.value.trim().length > 0) {
      const q = searchQuery.value.toLowerCase().trim();
      const matchName = p.name.toLowerCase().includes(q);
      const matchDesc = p.description.toLowerCase().includes(q);
      if (!matchName && !matchDesc) return false;
    }
    return true;
  });
});

const handleToggleActive = async (product: Product, newValue: boolean) => {
  const res = await updateProduct(product.id, { is_active: newValue });
  if (res.success) {
    toast.success(newValue ? 'Producto publicado' : 'Producto guardado como borrador');
  } else {
    toast.error('No se pudo actualizar el estado');
  }
};

const confirmDelete = (product: Product) => {
  productToDelete.value = product;
  isDeleteDialogOpen.value = true;
};

const handleDelete = async () => {
  if (!productToDelete.value) return;
  isDeleting.value = true;
  try {
    const res = await deleteProduct(productToDelete.value.id);
    if (res.success) {
      toast.success('Producto eliminado con éxito');
      isDeleteDialogOpen.value = false;
    } else {
      toast.error(res.error || 'No se pudo eliminar el producto');
    }
  } catch (err: any) {
    toast.error(err.message);
  } finally {
    isDeleting.value = false;
  }
};
</script>

<template>
  <div class="space-y-6 text-left">
    <!-- Encabezado -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
          Mis Productos
        </h1>
        <p class="text-xs sm:text-sm text-stone-500 mt-1">
          Administra el catálogo, precios, disponibilidad y fotografías
        </p>
      </div>

      <NuxtLink to="/admin/productos/nuevo">
        <BaseButton variant="primary" size="md">
          <svg class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Nuevo Producto
        </BaseButton>
      </NuxtLink>
    </div>

    <!-- Filtros y Búsqueda -->
    <div class="bg-white rounded-3xl p-4 sm:p-6 border border-stone-200 shadow-card flex flex-col sm:flex-row gap-4">
      <div class="flex-1 relative">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar producto por nombre..."
          class="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"
        />
      </div>

      <div class="sm:w-64">
        <select
          v-model="selectedCategoryId"
          class="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"
        >
          <option value="">Todas las categorías</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">
            {{ cat.name }}
          </option>
        </select>
      </div>
    </div>

    <!-- Lista de Productos en Tabla (Desktop) y Cards (Móvil) -->
    <div class="bg-white rounded-3xl border border-stone-200 shadow-card overflow-hidden">
      <!-- Vista móvil compacta -->
      <div class="block md:hidden divide-y divide-stone-100">
        <div
          v-for="product in filteredProducts"
          :key="product.id"
          class="p-4 space-y-3"
        >
          <div class="flex items-center gap-3">
            <div class="w-14 h-14 rounded-2xl bg-brand-vanilla overflow-hidden border border-brand-pink-pastel/40 flex-shrink-0">
              <img
                :src="product.image_path || '/images/seed/torta-chocolate.svg'"
                :alt="product.name"
                class="w-full h-full object-cover"
              />
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-serif text-sm font-bold text-brand-chocolate truncate">
                {{ product.name }}
              </p>
              <p class="text-[11px] text-stone-500">
                {{ product.category?.name || 'Sin categoría' }}
              </p>
              <p class="text-xs font-bold text-brand-chocolate mt-0.5">
                {{ formatCLP(product.price) }}
              </p>
            </div>
          </div>

          <div class="flex items-center justify-between pt-2 border-t border-stone-50 text-xs">
            <div class="flex items-center gap-2">
              <BaseSwitch
                :model-value="product.is_active"
                @update:model-value="handleToggleActive(product, $event)"
              />
              <span class="text-[11px] text-stone-500">{{ product.is_active ? 'Visible' : 'Oculto' }}</span>
            </div>

            <div class="flex items-center gap-2">
              <NuxtLink :to="`/admin/productos/${product.id}`">
                <button class="p-2 rounded-xl text-stone-600 hover:bg-stone-100">
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              </NuxtLink>
              <button
                @click="confirmDelete(product)"
                class="p-2 rounded-xl text-rose-600 hover:bg-rose-50"
              >
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Vista Desktop Tabla -->
      <div class="hidden md:block overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-stone-50 text-stone-500 uppercase tracking-wider border-b border-stone-200">
            <tr>
              <th class="py-4 px-6">Producto</th>
              <th class="py-4 px-6">Categoría</th>
              <th class="py-4 px-6">Precio</th>
              <th class="py-4 px-6">Disponibilidad</th>
              <th class="py-4 px-6">Visible</th>
              <th class="py-4 px-6 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-100">
            <tr
              v-for="product in filteredProducts"
              :key="product.id"
              class="hover:bg-stone-50/80 transition-colors"
            >
              <!-- Miniatura y Nombre -->
              <td class="py-4 px-6">
                <div class="flex items-center gap-3">
                  <div class="w-12 h-12 rounded-xl bg-brand-vanilla overflow-hidden border border-brand-pink-pastel/40 flex-shrink-0">
                    <img
                      :src="product.image_path || '/images/seed/torta-chocolate.svg'"
                      :alt="product.name"
                      class="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p class="font-serif text-sm font-bold text-brand-chocolate">
                      {{ product.name }}
                    </p>
                    <span v-if="product.is_featured" class="text-[10px] text-brand-pink font-semibold">
                      ⭐ Destacado
                    </span>
                  </div>
                </div>
              </td>

              <!-- Categoría -->
              <td class="py-4 px-6 text-stone-600 font-medium">
                {{ product.category?.name || '—' }}
              </td>

              <!-- Precio -->
              <td class="py-4 px-6 font-serif font-bold text-sm text-brand-chocolate">
                {{ formatCLP(product.price) }}
              </td>

              <!-- Disponibilidad -->
              <td class="py-4 px-6">
                <BaseBadge
                  :variant="product.availability === 'available' ? 'success' : product.availability === 'made_to_order' ? 'warning' : 'danger'"
                  size="sm"
                >
                  {{ product.availability === 'available' ? 'Disponible' : product.availability === 'made_to_order' ? 'Por encargo' : 'Agotado' }}
                </BaseBadge>
              </td>

              <!-- Switch Visible -->
              <td class="py-4 px-6">
                <BaseSwitch
                  :model-value="product.is_active"
                  @update:model-value="handleToggleActive(product, $event)"
                />
              </td>

              <!-- Acciones -->
              <td class="py-4 px-6 text-right space-x-2">
                <NuxtLink :to="`/admin/productos/${product.id}`">
                  <button
                    class="rounded-xl px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100 transition-colors"
                  >
                    Editar
                  </button>
                </NuxtLink>

                <button
                  @click="confirmDelete(product)"
                  class="rounded-xl px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  Eliminar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Estado vacío si no hay coincidencias -->
      <div v-if="filteredProducts.length === 0" class="p-12 text-center text-stone-500">
        <p class="text-sm">No se encontraron productos con los filtros seleccionados.</p>
      </div>
    </div>

    <!-- Diálogo de Confirmación para Eliminar -->
    <BaseConfirmDialog
      v-model="isDeleteDialogOpen"
      title="¿Eliminar producto?"
      :message="`¿Estás seguro de que deseas eliminar permanentemente el producto '${productToDelete?.name}'? Esta acción no se puede deshacer.`"
      confirm-text="Eliminar Producto"
      variant="danger"
      :loading="isDeleting"
      @confirm="handleDelete"
    />
  </div>
</template>
