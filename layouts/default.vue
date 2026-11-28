<script setup lang="ts">
import PublicHeader from '~/components/public/PublicHeader.vue';
import PublicFooter from '~/components/public/PublicFooter.vue';
import WhatsAppButton from '~/components/base/WhatsAppButton.vue';
import BaseToast from '~/components/base/BaseToast.vue';
import CartDrawer from '~/components/public/CartDrawer.vue';
import { useSiteSettings } from '~/composables/useSiteSettings';

const { settings, fetchSettings } = useSiteSettings();

onMounted(async () => {
  await fetchSettings();
});
</script>

<template>
  <div class="min-h-screen flex flex-col bg-brand-vanilla text-brand-chocolate selection:bg-brand-pink-pastel selection:text-brand-chocolate">
    <!-- Header -->
    <PublicHeader />

    <!-- Contenido Principal -->
    <main class="flex-1">
      <slot />
    </main>

    <!-- Footer -->
    <PublicFooter />

    <!-- Drawer del Carrito de Compras -->
    <CartDrawer />

    <!-- Botón Flotante de WhatsApp para toda la navegación pública -->
    <WhatsAppButton
      :phone="settings.whatsapp_number"
      floating
    />

    <!-- Toasts Globales -->
    <BaseToast />
  </div>
</template>
