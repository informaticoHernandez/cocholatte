<script setup lang="ts">
import { useSiteSettings } from '~/composables/useSiteSettings';

const { settings, siteLogo } = useSiteSettings();
const currentYear = new Date().getFullYear();
</script>

<template>
  <footer class="bg-brand-chocolate text-brand-vanilla border-t border-brand-chocolate-light/30 pt-16 pb-12">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10 text-left">
        <!-- Logo y Resumen -->
        <div class="space-y-4 md:col-span-2">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-full bg-brand-pink p-1 overflow-hidden shadow-soft flex items-center justify-center">
              <img
                :src="siteLogo"
                alt="Cocholatte"
                class="w-full h-full object-contain"
              />
            </div>
            <div>
              <span class="font-serif text-2xl font-bold text-white block">
                Cocholatte
              </span>
              <span class="text-[10px] tracking-widest text-brand-pink-light uppercase font-semibold">
                Repostero Artesanal
              </span>
            </div>
          </div>
          <p class="text-xs sm:text-sm text-brand-vanilla/80 max-w-sm leading-relaxed font-light">
            Repostería boutique con ingredientes selectos, hecha con amor para endulzar tus celebraciones y momentos más especiales.
          </p>
        </div>

        <!-- Navegación Rápida -->
        <div class="space-y-3">
          <h4 class="font-serif text-sm font-bold uppercase tracking-wider text-brand-pink-light">
            Navegación
          </h4>
          <ul class="space-y-2 text-xs sm:text-sm text-brand-vanilla/80">
            <li>
              <NuxtLink to="/" class="hover:text-brand-pink transition-colors">Inicio</NuxtLink>
            </li>
            <li>
              <NuxtLink to="/#productos" class="hover:text-brand-pink transition-colors">Catálogo de Productos</NuxtLink>
            </li>
            <li>
              <NuxtLink to="/#nosotros" class="hover:text-brand-pink transition-colors">Sobre Nosotros</NuxtLink>
            </li>
            <li>
              <NuxtLink to="/#contacto" class="hover:text-brand-pink transition-colors">Contacto y Horarios</NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Redes y Contacto -->
        <div class="space-y-3">
          <h4 class="font-serif text-sm font-bold uppercase tracking-wider text-brand-pink-light">
            Síguenos
          </h4>
          <ul class="space-y-2 text-xs sm:text-sm text-brand-vanilla/80">
            <li v-if="settings.instagram_url">
              <a :href="settings.instagram_url" target="_blank" rel="noopener noreferrer" class="hover:text-brand-pink transition-colors">
                Instagram @cocholatte
              </a>
            </li>
            <li v-if="settings.facebook_url">
              <a :href="settings.facebook_url" target="_blank" rel="noopener noreferrer" class="hover:text-brand-pink transition-colors">
                Facebook
              </a>
            </li>
            <li v-if="settings.whatsapp_number">
              <span class="text-xs block text-stone-300">WhatsApp: +{{ settings.whatsapp_number }}</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- Pie Inferior con Derechos y Enlace Discreto a Admin -->
      <div class="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-brand-vanilla/60 gap-4">
        <p>© {{ currentYear }} Cocholatte Repostero. Todos los derechos reservados.</p>
        
        <div class="flex items-center gap-4">
          <span class="text-[11px]">Rancagua, Chile</span>
          <span class="text-white/20">•</span>
          <!-- Enlace discreto al panel de administración -->
          <NuxtLink
            to="/admin"
            class="text-[11px] text-brand-vanilla/40 hover:text-brand-pink transition-colors"
          >
            Acceso Administrador
          </NuxtLink>
        </div>
      </div>
    </div>
  </footer>
</template>
