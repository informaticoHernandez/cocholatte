<script setup lang="ts">
import { computed } from 'vue';
import { Clock, Truck, Gift } from 'lucide-vue-next';
import { useSiteContent } from '~/composables/useSiteContent';

const { contents } = useSiteContent();
const ordersContent = computed(() => contents.value.orders_info);
const extraData = computed(() => ordersContent.value?.additional_data || {});
</script>

<template>
  <section class="py-16 sm:py-24 bg-brand-vanilla text-brand-chocolate">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="max-w-3xl mx-auto text-center space-y-4 mb-16">
        <span class="text-xs font-semibold uppercase tracking-wider text-brand-pink bg-brand-pink-pastel px-4 py-1.5 rounded-full">
          Información Clave
        </span>
        <h2 class="font-serif text-3xl sm:text-4xl font-bold text-brand-chocolate">
          {{ ordersContent?.title || 'Información de Pedidos y Entregas' }}
        </h2>
        <p class="text-sm sm:text-base text-stone-600 font-light leading-relaxed">
          {{ ordersContent?.subtitle || 'Todo lo que necesitas saber para encargar tus delicias' }}
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <!-- Tarjeta 1: Anticipación -->
        <div class="rounded-3xl bg-white p-8 border border-brand-pink-pastel shadow-soft text-left space-y-4 transition-transform hover:-translate-y-1">
          <div class="w-12 h-12 rounded-2xl bg-brand-pink-pastel flex items-center justify-center text-brand-pink">
            <Clock :size="26" :stroke-width="1.8" />
          </div>
          <h3 class="font-serif text-xl font-bold text-brand-chocolate">Anticipación Requerida</h3>
          <p class="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
            {{ extraData.anticipation || 'Coordinar con al menos 48 horas de anticipación para tortas clásicas y 5 días para pedidos temáticos.' }}
          </p>
        </div>

        <!-- Tarjeta 2: Entregas -->
        <div class="rounded-3xl bg-white p-8 border border-brand-pink-pastel shadow-soft text-left space-y-4 transition-transform hover:-translate-y-1">
          <div class="w-12 h-12 rounded-2xl bg-brand-pink-pastel flex items-center justify-center text-brand-pink">
            <Truck :size="26" :stroke-width="1.8" />
          </div>
          <h3 class="font-serif text-xl font-bold text-brand-chocolate">Zonas de Entrega</h3>
          <p class="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
            {{ extraData.delivery_area || 'Entregas a coordinar en Rancagua y comunas aledañas o retiro en punto céntrico acordado.' }}
          </p>
        </div>

        <!-- Tarjeta 3: Personalizados -->
        <div class="rounded-3xl bg-white p-8 border border-brand-pink-pastel shadow-soft text-left space-y-4 transition-transform hover:-translate-y-1">
          <div class="w-12 h-12 rounded-2xl bg-brand-pink-pastel flex items-center justify-center text-brand-pink">
            <Gift :size="26" :stroke-width="1.8" />
          </div>
          <h3 class="font-serif text-xl font-bold text-brand-chocolate">Pedidos Especiales</h3>
          <p class="text-xs sm:text-sm text-stone-600 leading-relaxed font-light">
            {{ extraData.custom_orders || 'Diseñamos decoraciones temáticas para cumpleaños, aniversarios y momentos únicos.' }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
