<script setup lang="ts">
import { computed } from 'vue';
import { useSiteContent } from '~/composables/useSiteContent';
import BaseButton from '~/components/base/BaseButton.vue';

const { contents } = useSiteContent();
const heroContent = computed(() => contents.value.hero);

const fitClass = computed(() => {
  return heroContent.value?.additional_data?.image_fit === 'contain' ? 'object-contain' : 'object-cover';
});

const positionClass = computed(() => {
  const pos = heroContent.value?.additional_data?.image_position;
  switch (pos) {
    case 'top': return 'object-top';
    case 'bottom': return 'object-bottom';
    case 'left': return 'object-left';
    case 'right': return 'object-right';
    default: return 'object-center';
  }
});

const scrollToProducts = () => {
  const el = document.getElementById('productos');
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
  }
};
</script>

<template>
  <section class="relative overflow-hidden pt-8 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-32 bg-gradient-to-b from-brand-vanilla via-brand-pink-pastel/20 to-brand-vanilla">
    <!-- Elementos decorativos de fondo tipo glaseado orgánico -->
    <div class="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-pink-pastel/40 blur-3xl"></div>
    <div class="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-brand-pink-light/30 blur-3xl"></div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        <!-- Textos Editoriales -->
        <div class="lg:col-span-7 text-left space-y-6 sm:space-y-8">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-pink-pastel border border-brand-pink/20 shadow-soft">
            <span class="w-2 h-2 rounded-full bg-brand-pink animate-pulse"></span>
            <span class="text-xs font-semibold tracking-wider text-brand-pink-dark uppercase">
              {{ heroContent?.additional_data?.badge || 'Repostería Artesanal' }}
            </span>
          </div>

          <h1 class="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-brand-chocolate tracking-tight leading-[1.15]">
            {{ heroContent?.title || 'Momentos dulces, hechos con amor.' }}
          </h1>

          <p class="text-base sm:text-lg text-brand-chocolate-light leading-relaxed max-w-2xl font-light">
            {{ heroContent?.subtitle || 'Descubre nuestras delicias artesanales, preparadas especialmente para ti y tus momentos más especiales.' }}
          </p>

          <div class="flex flex-wrap items-center gap-4 pt-2">
            <BaseButton size="lg" @click="scrollToProducts">
              {{ heroContent?.button_text || 'Descubre nuestras delicias' }}
              <svg class="h-4 w-4 ml-1 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </BaseButton>

            <a
              href="#nosotros"
              class="inline-flex items-center justify-center px-6 py-3.5 text-sm font-medium text-brand-chocolate hover:text-brand-pink-dark transition-colors"
            >
              Conoce nuestra historia
            </a>
          </div>

          <!-- Puntos destacados de confianza -->
          <div class="pt-6 border-t border-brand-pink-pastel/60 grid grid-cols-3 gap-4 text-left">
            <div>
              <p class="font-serif text-xl sm:text-2xl font-bold text-brand-chocolate">100%</p>
              <p class="text-xs text-stone-500 font-medium">Hecho a mano</p>
            </div>
            <div>
              <p class="font-serif text-xl sm:text-2xl font-bold text-brand-chocolate">48 hrs</p>
              <p class="text-xs text-stone-500 font-medium">Frescura garantizada</p>
            </div>
            <div>
              <p class="font-serif text-xl sm:text-2xl font-bold text-brand-chocolate">Directo</p>
              <p class="text-xs text-stone-500 font-medium">Por WhatsApp</p>
            </div>
          </div>
        </div>

        <!-- Imagen Protagonista Hero con formas orgánicas -->
        <div class="lg:col-span-5 relative flex justify-center items-center">
          <div class="relative w-full max-w-md aspect-square">
            <!-- Marco orgánico decorativo -->
            <div class="absolute inset-0 organic-border bg-gradient-to-tr from-brand-pink-light/60 to-brand-pink-pastel transform rotate-3 scale-105 shadow-soft"></div>
            
            <!-- Imagen contenedor -->
            <div class="relative w-full h-full organic-border overflow-hidden bg-white shadow-modal border-4 border-white">
              <img
                :src="heroContent?.image_path || '/images/hero-pastry.svg'"
                alt="Repostería fina artesanal Cocholatte"
                class="w-full h-full transform hover:scale-105 transition-transform duration-700"
                :class="[fitClass, positionClass]"
              />
            </div>

            <!-- Tarjeta flotante con nota artesanal -->
            <div class="absolute -bottom-4 -left-4 sm:-bottom-6 sm:-left-6 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-modal border border-brand-pink-pastel/80 flex items-center gap-3 animate-float">
              <div class="w-10 h-10 rounded-full bg-brand-pink flex items-center justify-center text-white shadow-soft">
                🍰
              </div>
              <div class="text-left">
                <p class="text-xs font-bold text-brand-chocolate">Pastelería Boutique</p>
                <p class="text-[11px] text-brand-pink-dark font-medium">Recetas originales</p>
              </div>
            </div>

            <!-- Detalle flotante superior derecho -->
            <div class="absolute -top-3 -right-3 sm:-top-5 sm:-right-5 bg-brand-chocolate text-brand-vanilla rounded-full py-1.5 px-3.5 shadow-lg text-xs font-serif italic animate-float-slow">
              ✨ Amor en cada detalle
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
