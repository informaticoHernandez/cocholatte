<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { useSiteContent } from '~/composables/useSiteContent';
import { useSiteSettings } from '~/composables/useSiteSettings';
import { useToast } from '~/composables/useToast';
import BaseInput from '~/components/base/BaseInput.vue';
import BaseTextarea from '~/components/base/BaseTextarea.vue';
import BaseButton from '~/components/base/BaseButton.vue';
import BaseSelect from '~/components/base/BaseSelect.vue';
import AdminImageField from '~/components/admin/AdminImageField.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const { contents, fetchContents, updateSection } = useSiteContent();
const { settings, fetchSettings, updateSettings } = useSiteSettings();
const toast = useToast();

const activeTab = ref<'identity' | 'hero' | 'about' | 'orders' | 'contact'>('identity');
const isSaving = ref(false);

onMounted(async () => {
  await Promise.all([
    fetchContents(),
    fetchSettings(),
  ]);
});

// Formularios locales
const identityForm = ref({
  logo_path: null as string | null,
  favicon_path: null as string | null,
  seo_image_path: null as string | null,
});

const heroForm = ref({
  title: '',
  subtitle: '',
  button_text: '',
  image_path: null as string | null,
  image_fit: 'cover' as 'cover' | 'contain',
  image_position: 'center' as 'center' | 'top' | 'bottom' | 'left' | 'right',
});

const aboutForm = ref({
  title: '',
  subtitle: '',
  description: '',
  image_path: null as string | null,
  image_fit: 'cover' as 'cover' | 'contain',
  image_position: 'center' as 'center' | 'top' | 'bottom' | 'left' | 'right',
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
  image_path: null as string | null,
});

// Opciones para ajuste y posición
const fitOptions = [
  { value: 'cover', label: 'Cubrir contenedor (cover)' },
  { value: 'contain', label: 'Mostrar imagen completa (contain)' },
];

const positionOptions = [
  { value: 'center', label: 'Centro' },
  { value: 'top', label: 'Superior' },
  { value: 'bottom', label: 'Inferior' },
  { value: 'left', label: 'Izquierda' },
  { value: 'right', label: 'Derecha' },
];

// Sincronizar formularios cuando carguen las configuraciones de Supabase
watch(
  () => settings.value,
  (s) => {
    if (s) {
      identityForm.value = {
        logo_path: s.logo_path || null,
        favicon_path: s.favicon_path || null,
        seo_image_path: s.seo_image_path || null,
      };
    }
  },
  { immediate: true, deep: true }
);

watch(
  () => contents.value,
  (c) => {
    if (c.hero) {
      heroForm.value = {
        title: c.hero.title || '',
        subtitle: c.hero.subtitle || '',
        button_text: c.hero.button_text || '',
        image_path: c.hero.image_path || null,
        image_fit: c.hero.additional_data?.image_fit || 'cover',
        image_position: c.hero.additional_data?.image_position || 'center',
      };
    }
    if (c.about) {
      aboutForm.value = {
        title: c.about.title || '',
        subtitle: c.about.subtitle || '',
        description: c.about.description || '',
        image_path: c.about.image_path || null,
        image_fit: c.about.additional_data?.image_fit || 'cover',
        image_position: c.about.additional_data?.image_position || 'center',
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
        image_path: c.contact.image_path || null,
      };
    }
  },
  { immediate: true, deep: true }
);

// Guardado de cada pestaña
const saveIdentity = async () => {
  isSaving.value = true;
  const res = await updateSettings({
    logo_path: identityForm.value.logo_path,
    favicon_path: identityForm.value.favicon_path,
    seo_image_path: identityForm.value.seo_image_path,
  });
  if (res.success) {
    toast.success('Identidad visual actualizada con éxito');
  } else {
    toast.error(res.error || 'No se pudo guardar la identidad visual');
  }
  isSaving.value = false;
};

const saveHero = async () => {
  isSaving.value = true;
  const currentAdditional = contents.value.hero?.additional_data || {};
  const res = await updateSection('hero', {
    title: heroForm.value.title,
    subtitle: heroForm.value.subtitle,
    button_text: heroForm.value.button_text,
    image_path: heroForm.value.image_path,
    additional_data: {
      ...currentAdditional,
      image_fit: heroForm.value.image_fit,
      image_position: heroForm.value.image_position,
    },
  });
  if (res.success) toast.success('Portada actualizada con éxito');
  else toast.error('Error al guardar la portada');
  isSaving.value = false;
};

const saveAbout = async () => {
  isSaving.value = true;
  const currentAdditional = contents.value.about?.additional_data || {};
  const res = await updateSection('about', {
    title: aboutForm.value.title,
    subtitle: aboutForm.value.subtitle,
    description: aboutForm.value.description,
    image_path: aboutForm.value.image_path,
    additional_data: {
      ...currentAdditional,
      image_fit: aboutForm.value.image_fit,
      image_position: aboutForm.value.image_position,
    },
  });
  if (res.success) toast.success('Sección Nosotros actualizada con éxito');
  else toast.error('Error al guardar la sección Nosotros');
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
  if (res.success) toast.success('Información de pedidos actualizada con éxito');
  else toast.error('Error al guardar pedidos');
  isSaving.value = false;
};

const saveContact = async () => {
  isSaving.value = true;
  const res = await updateSection('contact', {
    title: contactForm.value.title,
    subtitle: contactForm.value.subtitle,
    description: contactForm.value.description,
    image_path: contactForm.value.image_path,
  });
  if (res.success) toast.success('Información de contacto actualizada con éxito');
  else toast.error('Error al guardar contacto');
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
        Personaliza el logo, imágenes, textos y secciones de Cocholatte sin modificar código
      </p>
    </div>

    <!-- Navegación por pestañas (5 pestañas oficiales) -->
    <div class="flex border-b border-stone-200 overflow-x-auto gap-2">
      <button
        type="button"
        @click="activeTab = 'identity'"
        class="py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"
        :class="activeTab === 'identity' ? 'border-brand-pink text-brand-pink' : 'border-transparent text-stone-500 hover:text-brand-chocolate'"
      >
        Identidad Visual
      </button>

      <button
        type="button"
        @click="activeTab = 'hero'"
        class="py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"
        :class="activeTab === 'hero' ? 'border-brand-pink text-brand-pink' : 'border-transparent text-stone-500 hover:text-brand-chocolate'"
      >
        Portada
      </button>

      <button
        type="button"
        @click="activeTab = 'about'"
        class="py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"
        :class="activeTab === 'about' ? 'border-brand-pink text-brand-pink' : 'border-transparent text-stone-500 hover:text-brand-chocolate'"
      >
        Nosotros
      </button>

      <button
        type="button"
        @click="activeTab = 'orders'"
        class="py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"
        :class="activeTab === 'orders' ? 'border-brand-pink text-brand-pink' : 'border-transparent text-stone-500 hover:text-brand-chocolate'"
      >
        Pedidos y Entregas
      </button>

      <button
        type="button"
        @click="activeTab = 'contact'"
        class="py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"
        :class="activeTab === 'contact' ? 'border-brand-pink text-brand-pink' : 'border-transparent text-stone-500 hover:text-brand-chocolate'"
      >
        Contacto
      </button>
    </div>

    <!-- Pestaña 1: Identidad Visual -->
    <div v-if="activeTab === 'identity'" class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-8">
      <div>
        <h2 class="font-serif text-xl font-bold text-brand-chocolate">Identidad Visual</h2>
        <p class="text-xs text-stone-500 mt-1">
          Configura el logo oficial, favicon del navegador y la imagen para compartir en redes sociales.
        </p>
      </div>

      <!-- 1.1 Logo Principal -->
      <AdminImageField
        v-model="identityForm.logo_path"
        default-image="/images/logo-cocholatte.svg"
        title="Logo Principal de Cocholatte"
        description="Se utiliza dinámicamente en el encabezado (desktop y móvil), pie de página, contacto, login del administrador y barra lateral."
        folder="branding/logo"
        object-fit="contain"
        aspect-ratio="circle"
        hint="Formato recomendado: PNG o WebP con fondo transparente. Se mantendrán las proporciones originales sin deformación."
      />

      <!-- 1.2 Favicon -->
      <AdminImageField
        v-model="identityForm.favicon_path"
        default-image="/favicon.svg"
        title="Favicon del Sitio Web"
        description="Icono representativo visible en la pestaña del navegador y marcadores."
        folder="branding/favicon"
        object-fit="contain"
        aspect-ratio="square"
        hint="Formato recomendado: SVG, PNG o ICO cuadrado (ej. 32x32 o 64x64 px)."
      />

      <!-- 1.3 Imagen Redes Sociales (Open Graph) -->
      <AdminImageField
        v-model="identityForm.seo_image_path"
        default-image="/images/hero-pastry.svg"
        title="Imagen para Compartir en Redes Sociales (Open Graph)"
        description="Vista previa que aparece automáticamente al compartir el enlace de Cocholatte en WhatsApp, Facebook y Twitter."
        folder="branding/social"
        object-fit="cover"
        aspect-ratio="video"
        hint="Formato recomendado: JPG o WebP horizontal de 1200x630 píxeles para óptima visualización en WhatsApp y Facebook."
      />

      <div class="flex justify-end pt-4 border-t border-stone-100">
        <BaseButton variant="primary" :loading="isSaving" @click="saveIdentity">
          Guardar Identidad Visual
        </BaseButton>
      </div>
    </div>

    <!-- Pestaña 2: Portada (Hero) -->
    <div v-if="activeTab === 'hero'" class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-8">
      <div>
        <h2 class="font-serif text-xl font-bold text-brand-chocolate">Portada Principal</h2>
        <p class="text-xs text-stone-500 mt-1">
          Edita los textos y reemplaza la ilustración protagonista por una fotografía propia.
        </p>
      </div>

      <!-- Textos -->
      <div class="space-y-4">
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
      </div>

      <!-- Imagen y Controles de Ajuste -->
      <div class="space-y-4 pt-4 border-t border-stone-100">
        <AdminImageField
          v-model="heroForm.image_path"
          default-image="/images/hero-pastry.svg"
          title="Fotografía Principal de la Portada"
          description="Aparece dentro del contenedor orgánico en la cabecera del sitio público."
          folder="content/hero"
          object-fit="cover"
          aspect-ratio="square"
          hint="Fotografía de repostería de alta resolución en orientación cuadrada o similar."
        />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-stone-50 p-4 rounded-2xl border border-stone-200">
          <div>
            <label class="block text-xs font-semibold text-brand-chocolate uppercase tracking-wider mb-1.5">
              Ajuste de la Imagen
            </label>
            <select
              v-model="heroForm.image_fit"
              class="w-full rounded-2xl border border-stone-200 bg-white px-4 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-pink"
            >
              <option v-for="opt in fitOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
            <p class="text-[11px] text-stone-400 mt-1 font-light">
              'cover' llena el contenedor; 'contain' muestra la foto entera sin recorte.
            </p>
          </div>

          <div>
            <label class="block text-xs font-semibold text-brand-chocolate uppercase tracking-wider mb-1.5">
              Posición del Encuadre
            </label>
            <select
              v-model="heroForm.image_position"
              class="w-full rounded-2xl border border-stone-200 bg-white px-4 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-pink"
            >
              <option v-for="pos in positionOptions" :key="pos.value" :value="pos.value">
                {{ pos.label }}
              </option>
            </select>
            <p class="text-[11px] text-stone-400 mt-1 font-light">
              Ajusta qué parte de la imagen permanece visible si la proporción no es exacta.
            </p>
          </div>
        </div>
      </div>

      <div class="flex justify-end pt-4 border-t border-stone-100">
        <BaseButton variant="primary" :loading="isSaving" @click="saveHero">
          Guardar Portada
        </BaseButton>
      </div>
    </div>

    <!-- Pestaña 3: Nosotros -->
    <div v-if="activeTab === 'about'" class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-8">
      <div>
        <h2 class="font-serif text-xl font-bold text-brand-chocolate">Sobre Nosotros</h2>
        <p class="text-xs text-stone-500 mt-1">
          Historia del emprendimiento y fotografía de la pastelería.
        </p>
      </div>

      <div class="space-y-4">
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
      </div>

      <!-- Imagen Nosotros y Controles -->
      <div class="space-y-4 pt-4 border-t border-stone-100">
        <AdminImageField
          v-model="aboutForm.image_path"
          default-image="/images/about-pastry.svg"
          title="Fotografía de la Sección Nosotros"
          description="Aparece con bordes redondeados y texto descriptivo superpuesto."
          folder="content/about"
          object-fit="cover"
          aspect-ratio="portrait"
          hint="Recomendado: fotografía vertical o retrato (proporción 4:5)."
        />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-stone-50 p-4 rounded-2xl border border-stone-200">
          <div>
            <label class="block text-xs font-semibold text-brand-chocolate uppercase tracking-wider mb-1.5">
              Ajuste de la Imagen
            </label>
            <select
              v-model="aboutForm.image_fit"
              class="w-full rounded-2xl border border-stone-200 bg-white px-4 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-pink"
            >
              <option v-for="opt in fitOptions" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-brand-chocolate uppercase tracking-wider mb-1.5">
              Posición del Encuadre
            </label>
            <select
              v-model="aboutForm.image_position"
              class="w-full rounded-2xl border border-stone-200 bg-white px-4 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-pink"
            >
              <option v-for="pos in positionOptions" :key="pos.value" :value="pos.value">
                {{ pos.label }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <div class="flex justify-end pt-4 border-t border-stone-100">
        <BaseButton variant="primary" :loading="isSaving" @click="saveAbout">
          Guardar Historia
        </BaseButton>
      </div>
    </div>

    <!-- Pestaña 4: Información de Pedidos -->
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

    <!-- Pestaña 5: Contacto -->
    <div v-if="activeTab === 'contact'" class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-8">
      <div>
        <h2 class="font-serif text-xl font-bold text-brand-chocolate">Información de Contacto</h2>
        <p class="text-xs text-stone-500 mt-1">
          Textos de la sección y fotografía opcional para la tarjeta visual de contacto.
        </p>
      </div>

      <div class="space-y-4">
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
      </div>

      <!-- Imagen Opcional de la Tarjeta de Contacto -->
      <div class="space-y-4 pt-4 border-t border-stone-100">
        <AdminImageField
          v-model="contactForm.image_path"
          default-image="/images/logo-cocholatte.svg"
          title="Imagen de la Tarjeta de Contacto (Opcional)"
          description="Por defecto, esta tarjeta utiliza automáticamente el logo principal del sitio. Puedes cargar una imagen específica si lo deseas."
          folder="content/contact"
          object-fit="contain"
          aspect-ratio="circle"
          hint="Si no defines una imagen personalizada, se mostrará siempre el logo principal."
        />
      </div>

      <div class="flex justify-end pt-4 border-t border-stone-100">
        <BaseButton variant="primary" :loading="isSaving" @click="saveContact">
          Guardar Contacto
        </BaseButton>
      </div>
    </div>
  </div>
</template>
