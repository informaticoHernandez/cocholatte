<script setup lang="ts">
import { useAdminAuth } from '~/composables/useAdminAuth';

const { user, logout } = useAdminAuth();

defineEmits<{
  (e: 'toggle-sidebar'): void;
}>();
</script>

<template>
  <header class="sticky top-0 z-30 h-16 bg-white border-b border-stone-200 px-4 sm:px-6 flex items-center justify-between shadow-xs">
    <div class="flex items-center gap-3">
      <!-- Botón móvil para abrir sidebar -->
      <button
        type="button"
        @click="$emit('toggle-sidebar')"
        class="lg:hidden p-2 rounded-xl text-stone-600 hover:bg-stone-100 focus:outline-none"
        aria-label="Menú"
      >
        <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div class="flex items-center gap-2">
        <span class="text-xs font-semibold text-brand-pink uppercase tracking-wider hidden sm:inline">
          Panel de Administración
        </span>
      </div>
    </div>

    <!-- Acciones del Usuario -->
    <div class="flex items-center gap-4">
      <NuxtLink
        to="/"
        target="_blank"
        class="text-xs font-medium text-stone-600 hover:text-brand-pink flex items-center gap-1.5 transition-colors"
      >
        <span>Ver sitio</span>
        <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      </NuxtLink>

      <div class="h-4 w-px bg-stone-200"></div>

      <div class="flex items-center gap-2">
        <span class="text-xs text-stone-500 hidden md:inline truncate max-w-[180px]">
          {{ user?.email }}
        </span>
        <button
          type="button"
          @click="logout"
          class="rounded-xl px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  </header>
</template>
