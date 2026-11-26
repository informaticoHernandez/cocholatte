<script setup lang="ts">
import { ref } from 'vue';
import { useSiteSettings } from '~/composables/useSiteSettings';
import WhatsAppButton from '~/components/base/WhatsAppButton.vue';

const { settings } = useSiteSettings();
const isMobileMenuOpen = ref(false);

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
};

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false;
};
</script>

<template>
  <header class="sticky top-0 z-40 w-full glass-effect border-b border-brand-pink-pastel/50 transition-all duration-300">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-20">
        <!-- Logo Cocholatte -->
        <NuxtLink to="/" class="flex items-center gap-3 group" @click="closeMobileMenu">
          <div class="relative w-14 h-14 rounded-full p-1 bg-brand-pink-pastel border border-brand-pink/30 shadow-soft group-hover:scale-105 transition-transform overflow-hidden">
            <img
              src="/images/logo-cocholatte.svg"
              alt="Cocholatte Repostero"
              class="w-full h-full object-contain"
            />
          </div>
          <div class="flex flex-col">
            <span class="font-serif text-xl sm:text-2xl font-bold tracking-tight text-brand-chocolate group-hover:text-brand-pink-dark transition-colors">
              Cocholatte
            </span>
            <span class="text-[10px] sm:text-xs font-semibold tracking-widest text-brand-pink uppercase">
              Repostero Artesanal
            </span>
          </div>
        </NuxtLink>

        <!-- Navegación Desktop -->
        <nav class="hidden md:flex items-center gap-8 text-sm font-medium text-brand-chocolate">
          <NuxtLink to="/" class="hover:text-brand-pink transition-colors">
            Inicio
          </NuxtLink>
          <NuxtLink to="/#productos" class="hover:text-brand-pink transition-colors">
            Productos
          </NuxtLink>
          <NuxtLink to="/#nosotros" class="hover:text-brand-pink transition-colors">
            Nosotros
          </NuxtLink>
          <NuxtLink to="/#contacto" class="hover:text-brand-pink transition-colors">
            Contacto
          </NuxtLink>
        </nav>

        <!-- Botón WhatsApp Desktop -->
        <div class="hidden md:flex items-center gap-4">
          <WhatsAppButton :phone="settings.whatsapp_number">
            Pedir por WhatsApp
          </WhatsAppButton>
        </div>

        <!-- Botón Menú Hamburguesa Móvil -->
        <div class="flex md:hidden items-center">
          <button
            type="button"
            @click="toggleMobileMenu"
            class="p-2 rounded-2xl text-brand-chocolate hover:bg-brand-pink-pastel/60 focus:outline-none focus:ring-2 focus:ring-brand-pink transition-colors"
            aria-label="Abrir menú"
          >
            <svg v-if="!isMobileMenuOpen" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <svg v-else class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Menú Desplegable Móvil -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="isMobileMenuOpen"
        class="md:hidden bg-white/95 backdrop-blur-md border-b border-brand-pink-pastel px-4 pt-2 pb-6 shadow-soft"
      >
        <div class="flex flex-col space-y-4 pt-2">
          <NuxtLink
            to="/"
            @click="closeMobileMenu"
            class="text-base font-medium text-brand-chocolate hover:text-brand-pink px-3 py-2 rounded-xl hover:bg-brand-pink-pastel/40 transition-colors"
          >
            Inicio
          </NuxtLink>
          <NuxtLink
            to="/#productos"
            @click="closeMobileMenu"
            class="text-base font-medium text-brand-chocolate hover:text-brand-pink px-3 py-2 rounded-xl hover:bg-brand-pink-pastel/40 transition-colors"
          >
            Productos
          </NuxtLink>
          <NuxtLink
            to="/#nosotros"
            @click="closeMobileMenu"
            class="text-base font-medium text-brand-chocolate hover:text-brand-pink px-3 py-2 rounded-xl hover:bg-brand-pink-pastel/40 transition-colors"
          >
            Nosotros
          </NuxtLink>
          <NuxtLink
            to="/#contacto"
            @click="closeMobileMenu"
            class="text-base font-medium text-brand-chocolate hover:text-brand-pink px-3 py-2 rounded-xl hover:bg-brand-pink-pastel/40 transition-colors"
          >
            Contacto
          </NuxtLink>

          <div class="pt-2">
            <WhatsAppButton :phone="settings.whatsapp_number">
              Pedir por WhatsApp
            </WhatsAppButton>
          </div>
        </div>
      </div>
    </Transition>
  </header>
</template>
