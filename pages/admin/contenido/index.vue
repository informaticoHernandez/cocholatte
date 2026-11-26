<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useSiteContent } from '~/composables/useSiteContent';
import { useToast } from '~/composables/useToast';
import BaseInput from '~/components/base/BaseInput.vue';
import BaseTextarea from '~/components/base/BaseTextarea.vue';
import BaseButton from '~/components/base/BaseButton.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const { contents, fetchContents, updateSection } = useSiteContent();
const toast = useToast();

const activeTab = ref<'hero' | 'about' | 'orders' | 'contact'>('hero');
const isSaving = ref(false);

onMounted(async () => {
  await fetchContents();
});

// Formularios locales
const heroForm = ref({
  title: '',
  subtitle: '',
  button_text: '',
});

const aboutForm = ref({
  title: '',
  subtitle: '',
  description: '',
});

const ordersForm = ref({
  title: '',
  subtitle: '',
  anticipation: '',
  delivery_area: '',
  custom_orders: '',
});

const contactForm = ref({
  title: '',
  subtitle: '',
  description: '',
});

// Inicializar formularios cuando carguen los contenidos
watch(
  () => contents.value,
  (c) => {
    if (c.hero) {
      heroForm.value = {
        title: c.hero.title || '',
        subtitle: c.hero.subtitle || '',
        button_text: c.hero.button_text || '',
      };
    }
    if (c.about) {
      aboutForm.value = {
        title: c.about.title || '',
        subtitle: c.about.subtitle || '',
        description: c.about.description || '',
      };
    }
    if (c.orders_info) {
      ordersForm.value = {
        title: c.orders_info.title || '',
        subtitle: c.orders_info.subtitle || '',
        anticipation: c.orders_info.additional_data?.anticipation || '',
        delivery_area: c.orders_info.additional_data?.delivery_area || '',
        custom_orders: c.orders_info.additional_data?.custom_orders || '',
      };
    }
    if (c.contact) {
      contactForm.value = {
        title: c.contact.title || '',
        subtitle: c.contact.subtitle || '',
        description: c.contact.description || '',
      };
    }
  },
  { immediate: true, deep: true }
);

const saveHero = async () => {
  isSaving.value = true;
  const res = await updateSection('hero', heroForm.value);
  if (res.success) toast.success('Portada actualizada con éxito');
  else toast.error('Error al guardar');
  isSaving.value = false;
};

const saveAbout = async () => {
  isSaving.value = true;
  const res = await updateSection('about', aboutForm.value);
  if (res.success) toast.success('Sección Nosotros actualizada');
  else toast.error('Error al guardar');
  isSaving.value = false;
};

const saveOrders = async () => {
  isSaving.value = true;
  const res = await updateSection('orders_info', {
    title: ordersForm.value.title,
    subtitle: ordersForm.value.subtitle,
    additional_data: {
      anticipation: ordersForm.value.anticipation,
      delivery_area: ordersForm.value.delivery_area,
      custom_orders: ordersForm.value.custom_orders,
    },
  });
  if (res.success) toast.success('Información de pedidos actualizada');
  else toast.error('Error al guardar');
  isSaving.value = false;
};

const saveContact = async () => {
  isSaving.value = true;
  const res = await updateSection('contact', contactForm.value);
  if (res.success) toast.success('Información de contacto actualizada');
  else toast.error('Error al guardar');
  isSaving.value = false;
};
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-6 text-left">
    <div>
      <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
        Mi Sitio Web
      </h1>
      <p class="text-xs sm:text-sm text-stone-500 mt-1">
        Edita visualmente los textos, mensajes y secciones del sitio público sin tocar código
      </p>
    </div>

    <!-- Navegación por pestañas -->
    <div class="flex border-b border-stone-200 overflow-x-auto gap-2">
      <button
        @click="activeTab = 'hero'"
        class="py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"
        :class="activeTab === 'hero' ? 'border-brand-pink text-brand-pink' : 'border-transparent text-stone-500 hover:text-brand-chocolate'"
      >
        Portada (Hero)
      </button>

      <button
        @click="activeTab = 'about'"
        class="py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"
        :class="activeTab === 'about' ? 'border-brand-pink text-brand-pink' : 'border-transparent text-stone-500 hover:text-brand-chocolate'"
      >
        Sobre Nosotros
      </button>

      <button
        @click="activeTab = 'orders'"
        class="py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"
        :class="activeTab === 'orders' ? 'border-brand-pink text-brand-pink' : 'border-transparent text-stone-500 hover:text-brand-chocolate'"
      >
        Información de Pedidos
      </button>

      <button
        @click="activeTab = 'contact'"
        class="py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"
        :class="activeTab === 'contact' ? 'border-brand-pink text-brand-pink' : 'border-transparent text-stone-500 hover:text-brand-chocolate'"
      >
        Contacto
      </button>
    </div>

    <!-- Formulario Portada (Hero) -->
    <div v-if="activeTab === 'hero'" class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6">
      <h2 class="font-serif text-xl font-bold text-brand-chocolate">Textos de la Portada</h2>
      <BaseInput
        v-model="heroForm.title"
        label="Título Principal"
        placeholder="Momentos dulces, hechos con amor."
        required
      />
      <BaseTextarea
        v-model="heroForm.subtitle"
        label="Subtítulo / Bajada"
        placeholder="Descubre nuestras delicias artesanales..."
        :rows="3"
      />
      <BaseInput
        v-model="heroForm.button_text"
        label="Texto del Botón Principal"
        placeholder="Descubre nuestras delicias"
      />
      <div class="flex justify-end pt-4 border-t border-stone-100">
        <BaseButton variant="primary" :loading="isSaving" @click="saveHero">
          Guardar Portada
        </BaseButton>
      </div>
    </div>

    <!-- Formulario Sobre Nosotros -->
    <div v-if="activeTab === 'about'" class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6">
      <h2 class="font-serif text-xl font-bold text-brand-chocolate">Sobre Nosotros</h2>
      <BaseInput
        v-model="aboutForm.title"
        label="Título de la Sección"
        placeholder="Nuestra Pasión Pastelera"
        required
      />
      <BaseInput
        v-model="aboutForm.subtitle"
        label="Subtítulo"
        placeholder="El arte de endulzar cada celebración con dedicación y calidez"
      />
      <BaseTextarea
        v-model="aboutForm.description"
        label="Historia / Descripción"
        :rows="6"
      />
      <div class="flex justify-end pt-4 border-t border-stone-100">
        <BaseButton variant="primary" :loading="isSaving" @click="saveAbout">
          Guardar Historia
        </BaseButton>
      </div>
    </div>

    <!-- Formulario Información de Pedidos -->
    <div v-if="activeTab === 'orders'" class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6">
      <h2 class="font-serif text-xl font-bold text-brand-chocolate">Información de Pedidos y Entregas</h2>
      <BaseInput
        v-model="ordersForm.title"
        label="Título de la Sección"
        placeholder="Información de Pedidos y Entregas"
      />
      <BaseInput
        v-model="ordersForm.subtitle"
        label="Subtítulo"
        placeholder="Todo lo que necesitas saber para encargar tus delicias"
      />
      <BaseTextarea
        v-model="ordersForm.anticipation"
        label="Anticipación Requerida"
        placeholder="Coordinar con al menos 48 horas de anticipación..."
        :rows="3"
      />
      <BaseTextarea
        v-model="ordersForm.delivery_area"
        label="Zonas de Entrega y Retiro"
        placeholder="Entregas a coordinar en Rancagua y comunas aledañas..."
        :rows="3"
      />
      <BaseTextarea
        v-model="ordersForm.custom_orders"
        label="Información de Encargos Especiales"
        placeholder="Realizamos decoraciones temáticas para eventos..."
        :rows="3"
      />
      <div class="flex justify-end pt-4 border-t border-stone-100">
        <BaseButton variant="primary" :loading="isSaving" @click="saveOrders">
          Guardar Pedidos y Entregas
        </BaseButton>
      </div>
    </div>

    <!-- Formulario Contacto -->
    <div v-if="activeTab === 'contact'" class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6">
      <h2 class="font-serif text-xl font-bold text-brand-chocolate">Información de Contacto</h2>
      <BaseInput
        v-model="contactForm.title"
        label="Título de Contacto"
        placeholder="Contáctanos y Endulza tu Día"
      />
      <BaseInput
        v-model="contactForm.subtitle"
        label="Subtítulo"
        placeholder="Estamos atentos para resolver tus consultas"
      />
      <BaseTextarea
        v-model="contactForm.description"
        label="Texto de Bienvenida"
        placeholder="Escríbenos directamente por WhatsApp..."
        :rows="3"
      />
      <div class="flex justify-end pt-4 border-t border-stone-100">
        <BaseButton variant="primary" :loading="isSaving" @click="saveContact">
          Guardar Contacto
        </BaseButton>
      </div>
    </div>
  </div>
</template>
