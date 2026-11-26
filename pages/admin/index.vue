<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useProducts } from '~/composables/useProducts';
import { useCategories } from '~/composables/useCategories';
import BaseButton from '~/components/base/BaseButton.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const { products, fetchProducts } = useProducts();
const { categories, fetchCategories } = useCategories();

onMounted(async () => {
  await Promise.all([
    fetchProducts({}, true), // Cargar todos incluyendo inactivos
    fetchCategories(true),
  ]);
});

// Métricas útiles
const countPublicados = computed(() => products.value.filter((p) => p.is_active).length);
const countOcultos = computed(() => products.value.filter((p) => !p.is_active).length);
const countAgotados = computed(() => products.value.filter((p) => p.availability === 'sold_out').length);
</script>

<template>
  <div class="space-y-8 text-left">
    <!-- Encabezado con acción rápida -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
          Panel de Control
        </h1>
        <p class="text-xs sm:text-sm text-stone-500 mt-1">
          Bienvenido al administrador de Cocholatte Repostero
        </p>
      </div>

      <NuxtLink to="/admin/productos/nuevo">
        <BaseButton variant="primary" size="md">
          <svg class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Crear Nuevo Producto
        </BaseButton>
      </NuxtLink>
    </div>

    <!-- Tarjetas de Información Útil (Sin estadísticas ficticias ni gráficos innecesarios) -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
      <div class="bg-white rounded-3xl p-6 border border-brand-pink-pastel shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold uppercase tracking-wider text-stone-500">Publicados</span>
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
        </div>
        <p class="font-serif text-3xl sm:text-4xl font-bold text-brand-chocolate mt-3">
          {{ countPublicados }}
        </p>
        <p class="text-xs text-stone-400 mt-1">Visibles en el catálogo público</p>
      </div>

      <div class="bg-white rounded-3xl p-6 border border-stone-200 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold uppercase tracking-wider text-stone-500">Ocultos / Borradores</span>
          <span class="w-2.5 h-2.5 rounded-full bg-stone-400"></span>
        </div>
        <p class="font-serif text-3xl sm:text-4xl font-bold text-brand-chocolate mt-3">
          {{ countOcultos }}
        </p>
        <p class="text-xs text-stone-400 mt-1">No visibles para los clientes</p>
      </div>

      <div class="bg-white rounded-3xl p-6 border border-rose-100 shadow-soft">
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold uppercase tracking-wider text-stone-500">Agotados</span>
          <span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
        </div>
        <p class="font-serif text-3xl sm:text-4xl font-bold text-brand-chocolate mt-3">
          {{ countAgotados }}
        </p>
        <p class="text-xs text-stone-400 mt-1">Identificados sin opción de pedido</p>
      </div>
    </div>

    <!-- Accesos Rápidos Principales -->
    <div>
      <h2 class="font-serif text-xl font-bold text-brand-chocolate mb-4">
        Accesos Rápidos
      </h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <NuxtLink
          to="/admin/productos"
          class="bg-white rounded-3xl p-6 border border-stone-200 shadow-card hover:border-brand-pink hover:shadow-soft transition-all group"
        >
          <div class="w-12 h-12 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h3 class="font-serif text-lg font-bold text-brand-chocolate group-hover:text-brand-pink-dark">Mis Productos</h3>
          <p class="text-xs text-stone-500 mt-1">Crear, editar precios y fotos</p>
        </NuxtLink>

        <NuxtLink
          to="/admin/categorias"
          class="bg-white rounded-3xl p-6 border border-stone-200 shadow-card hover:border-brand-pink hover:shadow-soft transition-all group"
        >
          <div class="w-12 h-12 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          </div>
          <h3 class="font-serif text-lg font-bold text-brand-chocolate group-hover:text-brand-pink-dark">Categorías</h3>
          <p class="text-xs text-stone-500 mt-1">Organizar tortas, brownies, etc.</p>
        </NuxtLink>

        <NuxtLink
          to="/admin/contenido"
          class="bg-white rounded-3xl p-6 border border-stone-200 shadow-card hover:border-brand-pink hover:shadow-soft transition-all group"
        >
          <div class="w-12 h-12 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <h3 class="font-serif text-lg font-bold text-brand-chocolate group-hover:text-brand-pink-dark">Mi Sitio Web</h3>
          <p class="text-xs text-stone-500 mt-1">Editar textos, portada y fotos</p>
        </NuxtLink>

        <NuxtLink
          to="/admin/configuracion"
          class="bg-white rounded-3xl p-6 border border-stone-200 shadow-card hover:border-brand-pink hover:shadow-soft transition-all group"
        >
          <div class="w-12 h-12 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            </svg>
          </div>
          <h3 class="font-serif text-lg font-bold text-brand-chocolate group-hover:text-brand-pink-dark">Configuración</h3>
          <p class="text-xs text-stone-500 mt-1">Número de WhatsApp y redes</p>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
