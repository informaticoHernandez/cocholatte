<script setup lang="ts">
import { computed } from 'vue';
import { useSiteContent } from '~/composables/useSiteContent';

const { contents } = useSiteContent();
const aboutContent = computed(() => contents.value.about);

const fitClass = computed(() => {
  return aboutContent.value?.additional_data?.image_fit === 'contain' ? 'object-contain' : 'object-cover';
});

const positionClass = computed(() => {
  const pos = aboutContent.value?.additional_data?.image_position;
  switch (pos) {
    case 'top': return 'object-top';
    case 'bottom': return 'object-bottom';
    case 'left': return 'object-left';
    case 'right': return 'object-right';
    default: return 'object-center';
  }
});
</script>

<template>
  <section id="nosotros" class="py-20 sm:py-28 bg-white border-y border-brand-pink-pastel/40 relative overflow-hidden">
    <div class="pointer-events-none absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-brand-pink-pastel/30 blur-2xl"></div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <!-- Composición Editorial de Fotografía -->
        <div class="lg:col-span-5 order-2 lg:order-1 flex justify-center">
          <div class="relative w-full max-w-md aspect-[4/5] rounded-3xl overflow-hidden shadow-modal border-4 border-white bg-brand-vanilla">
            <img
              :src="aboutContent?.image_path || '/images/about-pastry.svg'"
              alt="Sobre nosotros — Cocholatte Repostero"
              class="w-full h-full"
              :class="[fitClass, positionClass]"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-brand-chocolate/60 via-brand-chocolate/20 to-transparent"></div>
            
            <div class="absolute bottom-6 left-6 right-6 text-white text-left">
              <p class="font-serif text-lg font-bold">Pastelería con Historia</p>
              <p class="text-xs text-white/90 font-light mt-1">Horneado artesanal con los mejores ingredientes.</p>
            </div>
          </div>
        </div>

        <!-- Textos Editoriales -->
        <div class="lg:col-span-7 order-1 lg:order-2 text-left space-y-6">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-pink-pastel text-brand-pink-dark text-xs font-semibold uppercase tracking-wider">
            Nuestra Esencia
          </div>

          <h2 class="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-chocolate tracking-tight">
            {{ aboutContent?.title || 'Nuestra Pasión Pastelera' }}
          </h2>

          <h3 class="text-base sm:text-lg font-medium text-brand-pink-dark">
            {{ aboutContent?.subtitle || 'El arte de endulzar cada celebración con dedicación y calidez' }}
          </h3>

          <div class="prose text-stone-600 leading-relaxed font-light space-y-4">
            <p>
              {{ aboutContent?.description || 'En Cocholatte Repostero creemos que cada momento especial merece un postre memorable. Nacimos como un emprendimiento enfocado en rescatar el sabor auténtico de la pastelería hecha en casa, combinándolo con técnicas modernas de decoración y los más finos ingredientes.' }}
            </p>
          </div>

          <div class="pt-6 grid grid-cols-2 sm:grid-cols-3 gap-6 border-t border-stone-100">
            <div>
              <span class="block font-serif text-3xl font-bold text-brand-chocolate">100%</span>
              <span class="text-xs text-stone-500 font-medium">Artesanal & Natural</span>
            </div>
            <div>
              <span class="block font-serif text-3xl font-bold text-brand-chocolate">+25</span>
              <span class="text-xs text-stone-500 font-medium">Recetas originales</span>
            </div>
            <div class="col-span-2 sm:col-span-1">
              <span class="block font-serif text-3xl font-bold text-brand-chocolate">Chile</span>
              <span class="text-xs text-stone-500 font-medium">Sabor que enamora</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
