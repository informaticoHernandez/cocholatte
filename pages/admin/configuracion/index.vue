<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useSiteSettings } from '~/composables/useSiteSettings';
import { useToast } from '~/composables/useToast';
import BaseInput from '~/components/base/BaseInput.vue';
import BaseTextarea from '~/components/base/BaseTextarea.vue';
import BaseButton from '~/components/base/BaseButton.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const { settings, fetchSettings, updateSettings, siteLogo } = useSiteSettings();
const toast = useToast();

const form = ref({
  business_name: '',
  whatsapp_number: '',
  instagram_url: '',
  facebook_url: '',
  contact_email: '',
  business_hours: '',
  location: '',
  delivery_information: '',
  seo_title: '',
  seo_description: '',
});

const isSaving = ref(false);

onMounted(async () => {
  await fetchSettings();
  form.value = {
    business_name: settings.value.business_name || 'Cocholatte Repostero',
    whatsapp_number: settings.value.whatsapp_number || '',
    instagram_url: settings.value.instagram_url || '',
    facebook_url: settings.value.facebook_url || '',
    contact_email: settings.value.contact_email || '',
    business_hours: settings.value.business_hours || '',
    location: settings.value.location || '',
    delivery_information: settings.value.delivery_information || '',
    seo_title: settings.value.seo_title || '',
    seo_description: settings.value.seo_description || '',
  };
});

const handleSave = async () => {
  isSaving.value = true;
  try {
    const res = await updateSettings(form.value);
    if (res.success) {
      toast.success('Configuración guardada con éxito');
    } else {
      toast.error(res.error || 'No se pudo guardar la configuración');
    }
  } catch (err: any) {
    toast.error(err.message);
  } finally {
    isSaving.value = false;
  }
};
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-6 text-left">
    <div>
      <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
        Configuración General
      </h1>
      <p class="text-xs sm:text-sm text-stone-500 mt-1">
        Datos de contacto, número de WhatsApp para pedidos y metadatos SEO
      </p>
    </div>

    <!-- Enlace a Identidad Visual -->
    <div class="rounded-3xl bg-brand-pink-pastel/60 p-5 border border-brand-pink-pastel flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-full bg-brand-pink p-1 flex-shrink-0 overflow-hidden shadow-soft flex items-center justify-center">
          <img :src="siteLogo" alt="Logo Cocholatte" class="w-full h-full object-contain" />
        </div>
        <div>
          <p class="text-xs font-bold text-brand-chocolate">Identidad visual y logotipo</p>
          <p class="text-xs text-stone-600 font-light mt-0.5">
            Puedes cambiar el logo, favicon e imagen para redes sociales desde la sección "Mi Sitio Web".
          </p>
        </div>
      </div>
      <NuxtLink to="/admin/contenido">
        <BaseButton variant="outline" size="sm">
          Gestionar Logo e Imágenes
        </BaseButton>
      </NuxtLink>
    </div>

    <!-- Formulario de Configuración -->
    <form @submit.prevent="handleSave" class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <!-- Nombre Comercial -->
        <BaseInput
          v-model="form.business_name"
          label="Nombre Comercial"
          required
        />

        <!-- WhatsApp de Pedidos -->
        <BaseInput
          v-model="form.whatsapp_number"
          label="Número de WhatsApp para Pedidos"
          placeholder="56912345678"
          hint="Formato internacional chileno: 569XXXXXXXX (sin espacios ni símbolos)."
          required
        />

        <!-- Instagram -->
        <BaseInput
          v-model="form.instagram_url"
          label="Enlace a Instagram"
          placeholder="https://instagram.com/cocholatte"
        />

        <!-- Facebook (opcional) -->
        <BaseInput
          v-model="form.facebook_url"
          label="Enlace a Facebook (opcional)"
          placeholder="https://facebook.com/cocholatte"
        />

        <!-- Correo de Contacto -->
        <BaseInput
          v-model="form.contact_email"
          type="email"
          label="Correo de Contacto"
          placeholder="contacto@cocholatte.cl"
        />

        <!-- Horarios -->
        <BaseInput
          v-model="form.business_hours"
          label="Horarios de Atención"
          placeholder="Lunes a Sábado de 10:00 a 19:00 hrs"
        />
      </div>

      <!-- Ubicación -->
      <BaseInput
        v-model="form.location"
        label="Ubicación General"
        placeholder="Rancagua, Región de O'Higgins, Chile"
      />

      <!-- Información de Entregas -->
      <BaseTextarea
        v-model="form.delivery_information"
        label="Información de Entregas y Envíos"
        placeholder="Pedidos con 48 hrs de anticipación..."
        :rows="3"
      />

      <!-- Sección SEO -->
      <div class="pt-6 border-t border-stone-100 space-y-4">
        <h3 class="font-serif text-lg font-bold text-brand-chocolate">Posicionamiento en Motores de Búsqueda (SEO)</h3>
        
        <BaseInput
          v-model="form.seo_title"
          label="Título SEO para Google y Redes"
          placeholder="Cocholatte Repostero — Repostería Artesanal con Amor"
        />

        <BaseTextarea
          v-model="form.seo_description"
          label="Descripción SEO"
          placeholder="Catálogo digital de pastelería artesanal en Chile..."
          :rows="3"
        />
      </div>

      <!-- Botón de Guardado -->
      <div class="flex justify-end pt-4 border-t border-stone-100">
        <BaseButton type="submit" variant="primary" :loading="isSaving">
          Guardar Configuración
        </BaseButton>
      </div>
    </form>
  </div>
</template>
