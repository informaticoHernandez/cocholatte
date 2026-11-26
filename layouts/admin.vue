<script setup lang="ts">
import { ref } from 'vue';
import AdminHeader from '~/components/admin/AdminHeader.vue';
import AdminSidebar from '~/components/admin/AdminSidebar.vue';
import BaseToast from '~/components/base/BaseToast.vue';

const isSidebarOpen = ref(false);
</script>

<template>
  <div class="min-h-screen bg-stone-50 text-brand-chocolate">
    <!-- Sidebar -->
    <AdminSidebar
      :is-open="isSidebarOpen"
      @close="isSidebarOpen = false"
    />

    <!-- Área Principal de Contenido con offset de Sidebar en desktop -->
    <div class="lg:pl-64 flex flex-col min-h-screen">
      <AdminHeader @toggle-sidebar="isSidebarOpen = !isSidebarOpen" />

      <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <slot />
      </main>
    </div>

    <!-- Toasts Globales -->
    <BaseToast />
  </div>
</template>
