<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useProducts } from '~/composables/useProducts';
import { useCategories } from '~/composables/useCategories';
import { useToast } from '~/composables/useToast';
import { generateSlug } from '~/utils/slugify';
import BaseInput from '~/components/base/BaseInput.vue';
import BaseSelect from '~/components/base/BaseSelect.vue';
import BaseTextarea from '~/components/base/BaseTextarea.vue';
import BaseSwitch from '~/components/base/BaseSwitch.vue';
import BaseButton from '~/components/base/BaseButton.vue';
import ImageUploader from '~/components/base/ImageUploader.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const { createProduct, uploadProductImage } = useProducts();
const { categories, fetchCategories } = useCategories();
const toast = useToast();

const form = ref({
  name: '',
  slug: '',
  category_id: '',
  price: 0,
  description: '',
  image_path: '',
  availability: 'available' as 'available' | 'made_to_order' | 'sold_out',
  is_active: true,
  is_featured: false,
  sort_order: 1,
});

const selectedFile = ref<File | null>(null);
const isSubmitting = ref(false);
const errors = ref<Record<string, string>>({});

onMounted(async () => {
  await fetchCategories(true);
  if (categories.value.length > 0) {
    form.value.category_id = categories.value[0].id;
  }
});

// Auto-generación de slug a partir del nombre
watch(
  () => form.value.name,
  (newName) => {
    form.value.slug = generateSlug(newName);
  }
);

const categoryOptions = computed(() => {
  return categories.value.map((c) => ({
    label: c.name,
    value: c.id,
  }));
});

const availabilityOptions = [
  { label: 'Disponible', value: 'available' },
  { label: 'Por encargo', value: 'made_to_order' },
  { label: 'Agotado', value: 'sold_out' },
];

const validateForm = () => {
  errors.value = {};
  if (!form.value.name.trim()) errors.value.name = 'El nombre es obligatorio.';
  if (!form.value.category_id) errors.value.category_id = 'Debes seleccionar una categoría.';
  if (!form.value.price || form.value.price <= 0) errors.value.price = 'El precio debe ser un número entero mayor que 0.';
  if (!form.value.description.trim()) errors.value.description = 'La descripción es obligatoria.';
  if (form.value.is_active && !form.value.image_path && !selectedFile.value) {
    errors.value.image = 'Se requiere una imagen principal para publicar el producto en el catálogo.';
  }
  return Object.keys(errors.value).length === 0;
};

const handleSave = async () => {
  if (isSubmitting.value) return; // Evitar envíos duplicados
  if (!validateForm()) {
    toast.error('Revisa los campos obligatorios del formulario.');
    return;
  }

  isSubmitting.value = true;
  try {
    // Si se seleccionó un archivo de imagen nuevo, subirlo a Supabase Storage
    if (selectedFile.value) {
      const uploadRes = await uploadProductImage(selectedFile.value);
      if (uploadRes.success && uploadRes.url) {
        form.value.image_path = uploadRes.url;
      }
    }

    // Si aún no tiene imagen asignada, asignar placeholder
    if (!form.value.image_path) {
      form.value.image_path = '/images/seed/torta-chocolate.svg';
    }

    const res = await createProduct({
      name: form.value.name.trim(),
      slug: form.value.slug || generateSlug(form.value.name),
      category_id: form.value.category_id,
      price: Math.round(Number(form.value.price)),
      description: form.value.description.trim(),
      image_path: form.value.image_path,
      additional_images: [],
      availability: form.value.availability,
      is_active: form.value.is_active,
      is_featured: form.value.is_featured,
      sort_order: Number(form.value.sort_order) || 0,
    });

    if (res.success) {
      toast.success('Producto creado con éxito');
      navigateTo('/admin/productos');
    } else {
      toast.error(res.error || 'Error al guardar el producto');
    }
  } catch (err: any) {
    toast.error(err.message);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-6 text-left">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <NuxtLink to="/admin/productos" class="text-xs text-stone-400 hover:text-brand-chocolate mb-1 block">
          ← Volver a productos
        </NuxtLink>
        <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
          Nuevo Producto
        </h1>
      </div>
    </div>

    <!-- Formulario -->
    <form @submit.prevent="handleSave" class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <!-- Nombre -->
        <BaseInput
          v-model="form.name"
          label="Nombre del Producto"
          placeholder="Ej: Torta Selva Negra"
          required
          :error="errors.name"
        />

        <!-- Categoría -->
        <BaseSelect
          v-model="form.category_id"
          label="Categoría"
          :options="categoryOptions"
          required
          :error="errors.category_id"
        />

        <!-- Precio CLP -->
        <BaseInput
          v-model="form.price"
          type="number"
          label="Precio en Pesos Chilenos (CLP)"
          placeholder="24990"
          required
          hint="Ingresa sólo números enteros sin puntos ni comas."
          :error="errors.price"
        />

        <!-- Slug (Auto o manual) -->
        <BaseInput
          v-model="form.slug"
          label="Slug único para URL"
          placeholder="torta-selva-negra"
          hint="Se genera automáticamente a partir del nombre."
        />

        <!-- Disponibilidad -->
        <BaseSelect
          v-model="form.availability"
          label="Disponibilidad"
          :options="availabilityOptions"
        />

        <!-- Orden de Visualización -->
        <BaseInput
          v-model="form.sort_order"
          type="number"
          label="Orden de Visualización"
          placeholder="1"
          hint="Número menor aparece primero en el catálogo."
        />
      </div>

      <!-- Descripción -->
      <BaseTextarea
        v-model="form.description"
        label="Descripción Detallada"
        placeholder="Describe los ingredientes, capas, rellenos y características especiales del producto..."
        :rows="4"
        required
        :error="errors.description"
      />

      <!-- Uploader de Fotografía Principal -->
      <div>
        <ImageUploader
          label="Fotografía Principal"
          @file-selected="selectedFile = $event"
          v-model="form.image_path"
        />
        <p v-if="errors.image" class="mt-1.5 text-xs text-rose-500 font-medium">
          {{ errors.image }}
        </p>
      </div>

      <!-- Switches de Publicación y Destacado -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-stone-100">
        <BaseSwitch
          v-model="form.is_active"
          label="Visible en el catálogo público"
          description="Si se desactiva, se guardará como borrador oculto."
        />

        <BaseSwitch
          v-model="form.is_featured"
          label="Producto Destacado"
          description="Aparecerá en la sección de favoritos de la portada."
        />
      </div>

      <!-- Botones de Acción -->
      <div class="pt-6 border-t border-stone-100 flex items-center justify-end gap-3">
        <NuxtLink to="/admin/productos">
          <BaseButton variant="ghost" :disabled="isSubmitting">
            Cancelar
          </BaseButton>
        </NuxtLink>

        <BaseButton
          type="submit"
          variant="primary"
          :loading="isSubmitting"
        >
          Guardar Producto
        </BaseButton>
      </div>
    </form>
  </div>
</template>
