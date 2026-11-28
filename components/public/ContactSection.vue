<script setup lang="ts">
import { computed } from 'vue';
import { Clock, MapPin, Mail } from 'lucide-vue-next';
import { useSiteSettings } from '~/composables/useSiteSettings';
import { useSiteContent } from '~/composables/useSiteContent';
import WhatsAppButton from '~/components/base/WhatsAppButton.vue';

const { settings, siteLogo } = useSiteSettings();
const { contents } = useSiteContent();

const contactImage = computed(() => {
  return contents.value.contact?.image_path || siteLogo.value;
});
</script>

<template>
  <section id="contacto" class="py-20 sm:py-28 bg-white border-t border-brand-pink-pastel/40">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <!-- Información Directa de Contacto -->
        <div class="lg:col-span-6 text-left space-y-6">
          <span class="text-xs font-semibold uppercase tracking-wider text-brand-pink bg-brand-pink-pastel px-4 py-1.5 rounded-full">
            Estamos Atentos
          </span>

          <h2 class="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-chocolate">
            Contáctanos y Endulza tu Día
          </h2>

          <p class="text-base text-stone-600 font-light leading-relaxed">
            Escríbenos directamente para consultar disponibilidad, agendar entregas o solicitar pedidos por encargo.
          </p>

          <div class="space-y-4 pt-2">
            <!-- Horarios -->
            <div v-if="settings.business_hours" class="flex items-start gap-3">
              <Clock :size="24" :stroke-width="1.8" class="text-brand-pink shrink-0 mt-0.5" />
              <div>
                <p class="text-xs font-semibold text-brand-chocolate uppercase tracking-wider">Horario de Atención</p>
                <p class="text-sm text-stone-600">{{ settings.business_hours }}</p>
              </div>
            </div>

            <!-- Ubicación -->
            <div v-if="settings.location" class="flex items-start gap-3">
              <MapPin :size="24" :stroke-width="1.8" class="text-brand-pink shrink-0 mt-0.5" />
              <div>
                <p class="text-xs font-semibold text-brand-chocolate uppercase tracking-wider">Ubicación</p>
                <p class="text-sm text-stone-600">{{ settings.location }}</p>
              </div>
            </div>

            <!-- Email (opcional) -->
            <div v-if="settings.contact_email" class="flex items-start gap-3">
              <Mail :size="24" :stroke-width="1.8" class="text-brand-pink shrink-0 mt-0.5" />
              <div>
                <p class="text-xs font-semibold text-brand-chocolate uppercase tracking-wider">Correo Electrónico</p>
                <a :href="`mailto:${settings.contact_email}`" class="text-sm text-brand-pink hover:underline">
                  {{ settings.contact_email }}
                </a>
              </div>
            </div>
          </div>

          <div class="pt-4 flex flex-wrap gap-4">
            <WhatsAppButton :phone="settings.whatsapp_number">
              Escribir por WhatsApp
            </WhatsAppButton>

            <a
              v-if="settings.instagram_url"
              :href="settings.instagram_url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2 rounded-full border-2 border-stone-200 px-5 py-2.5 text-sm font-medium text-brand-chocolate hover:border-brand-pink hover:text-brand-pink transition-colors"
            >
              <svg class="h-4 w-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
              <span>Síguenos en Instagram</span>
            </a>
          </div>
        </div>

        <!-- Tarjeta Visual del Logo y Pastelería -->
        <div class="lg:col-span-6 flex justify-center">
          <div class="relative w-full max-w-sm rounded-3xl bg-brand-pink-pastel/40 p-8 border border-brand-pink-pastel text-center shadow-soft">
            <div class="mx-auto w-24 h-24 rounded-full bg-brand-pink p-2 shadow-soft mb-6 flex items-center justify-center overflow-hidden">
              <img
                :src="contactImage"
                alt="Cocholatte Repostero"
                class="w-full h-full object-contain"
              />
            </div>
            <h3 class="font-serif text-xl font-bold text-brand-chocolate">
              {{ contents.contact?.title || 'Cocholatte Repostero' }}
            </h3>
            <p class="text-xs text-brand-pink-dark font-medium mt-1">
              {{ contents.contact?.subtitle || 'Horneado artesanal con amor' }}
            </p>
            <p class="text-xs text-stone-500 mt-4 leading-relaxed font-light">
              {{ contents.contact?.description || 'Cada pedido se prepara con dedicación exclusiva. Agradecemos coordinar con anticipación para ofrecerte la mejor experiencia dulce.' }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
