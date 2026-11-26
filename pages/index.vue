<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import type { Product } from '~/types';
import { useCategories } from '~/composables/useCategories';
import { useProducts } from '~/composables/useProducts';
import { useSiteContent } from '~/composables/useSiteContent';
import HeroSection from '~/components/public/HeroSection.vue';
import CategoryFilter from '~/components/public/CategoryFilter.vue';
import ProductCard from '~/components/public/ProductCard.vue';
import ProductDetailModal from '~/components/public/ProductDetailModal.vue';
import AboutSection from '~/components/public/AboutSection.vue';
import OrdersInfoSection from '~/components/public/OrdersInfoSection.vue';
import ContactSection from '~/components/public/ContactSection.vue';
import BaseSkeleton from '~/components/base/BaseSkeleton.vue';
import BaseEmptyState from '~/components/base/BaseEmptyState.vue';

const { categories, fetchCategories } = useCategories();
const { products, isLoading, fetchProducts } = useProducts();
const { fetchContents } = useSiteContent();

const selectedCategoryId = ref<string | null>(null);
const searchQuery = ref('');
const selectedProduct = ref<Product | null>(null);
const isDetailOpen = ref(false);

onMounted(async () => {
  await Promise.all([
    fetchCategories(),
    fetchProducts(),
    fetchContents(),
  ]);
});

// Filtrar categorías que no estén vacías en el catálogo
const activeCategoriesWithProducts = computed(() => {
  return categories.value.filter((cat) => {
    return products.value.some((p) => p.category_id === cat.id && p.is_active);
  });
});

// Productos destacados
const featuredProducts = computed(() => {
  return products.value.filter((p) => p.is_featured && p.is_active);
});

// Catálogo filtrado por categoría y búsqueda
const filteredProducts = computed(() => {
  return products.value.filter((product) => {
    // Excluir productos ocultos
    if (!product.is_active) return false;

    // Filtro categoría
    if (selectedCategoryId.value && product.category_id !== selectedCategoryId.value) {
      return false;
    }

    // Buscador por nombre o descripción
    if (searchQuery.value.trim().length > 0) {
      const q = searchQuery.value.toLowerCase().trim();
      const matchName = product.name.toLowerCase().includes(q);
      const matchDesc = product.description.toLowerCase().includes(q);
      if (!matchName && !matchDesc) return false;
    }

    return true;
  });
});

const openProductDetail = (product: Product) => {
  selectedProduct.value = product;
  isDetailOpen.value = true;
};
</script>

<template>
  <div>
    <!-- Hero Principal -->
    <HeroSection />

    <!-- Sección Productos Destacados -->
    <section v-if="featuredProducts.length > 0" class="py-16 bg-white border-b border-brand-pink-pastel/40">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span class="text-xs font-semibold uppercase tracking-wider text-brand-pink bg-brand-pink-pastel px-4 py-1.5 rounded-full">
            Selección Especial
          </span>
          <h2 class="font-serif text-3xl sm:text-4xl font-bold text-brand-chocolate">
            Nuestros Favoritos
          </h2>
          <p class="text-sm sm:text-base text-stone-600 font-light">
            Las creaciones artesanales más queridas por nuestros clientes.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <ProductCard
            v-for="product in featuredProducts.slice(0, 4)"
            :key="product.id"
            :product="product"
            @open-detail="openProductDetail"
          />
        </div>
      </div>
    </section>

    <!-- Catálogo Completo -->
    <section id="productos" class="py-16 sm:py-24 bg-brand-vanilla">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Encabezado de Catálogo -->
        <div class="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <span class="text-xs font-semibold uppercase tracking-wider text-brand-pink bg-brand-pink-pastel px-4 py-1.5 rounded-full">
            Carta Completa
          </span>
          <h2 class="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-chocolate">
            Catálogo de Delicias
          </h2>
          <p class="text-sm sm:text-base text-stone-600 font-light leading-relaxed">
            Explora nuestra variedad de tortas, brownies, cupcakes y postres elaborados a mano.
          </p>
        </div>

        <!-- Barra de Búsqueda y Filtro de Categorías -->
        <div class="space-y-6 mb-12">
          <!-- Búsqueda rápida por nombre -->
          <div class="max-w-md mx-auto relative">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Buscar por nombre (ej. chocolate, frutillas, brownie)..."
              class="w-full rounded-full border border-stone-200 bg-white px-5 py-3 pr-10 text-sm text-brand-chocolate placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-brand-pink focus:border-transparent shadow-sm"
            />
            <div class="absolute inset-y-0 right-0 flex items-center pr-4 text-stone-400 pointer-events-none">
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          <!-- Filtros de Categorías -->
          <div class="flex justify-center">
            <CategoryFilter
              :categories="activeCategoriesWithProducts"
              :selected-category-id="selectedCategoryId"
              @select="selectedCategoryId = $event"
            />
          </div>
        </div>

        <!-- Estados de Carga (Skeleton) -->
        <div v-if="isLoading">
          <BaseSkeleton variant="card" :count="8" />
        </div>

        <!-- Estado Vacío -->
        <div v-else-if="filteredProducts.length === 0">
          <BaseEmptyState
            title="No encontramos productos con ese criterio"
            description="Intenta buscar con otra palabra clave o selecciona la categoría 'Todos'."
            action-text="Ver todos los productos"
            @action="selectedCategoryId = null; searchQuery = ''"
          />
        </div>

        <!-- Grilla Adaptable de Productos -->
        <!-- Desktop: 4 cols, Tablet: 2-3 cols, Móvil: 1 col -->
        <div
          v-else
          class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8"
        >
          <ProductCard
            v-for="product in filteredProducts"
            :key="product.id"
            :product="product"
            @open-detail="openProductDetail"
          />
        </div>
      </div>
    </section>

    <!-- Modal / Drawer de Detalle de Producto -->
    <ProductDetailModal
      v-model="isDetailOpen"
      :product="selectedProduct"
    />

    <!-- Sección Sobre Nosotros -->
    <AboutSection />

    <!-- Sección Información de Pedidos -->
    <OrdersInfoSection />

    <!-- Sección Contacto -->
    <ContactSection />
  </div>
</template>
