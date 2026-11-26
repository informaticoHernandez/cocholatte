<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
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

const route = useRoute();
const productId = route.params.id as string;

const { getProductById, updateProduct, uploadProductImage } = useProducts();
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
const isLoading = ref(true);
const errors = ref<Record<string, string>>({});

onMounted(async () => {
  await fetchCategories(true);
  const existing = await getProductById(productId);
  if (existing) {
    form.value = {
      name: existing.name,
      slug: existing.slug,
      category_id: existing.category_id,
      price: existing.price,
      description: existing.description,
      image_path: existing.image_path || '',
      availability: existing.availability,
      is_active: existing.is_active,
      is_featured: existing.is_featured,
      sort_order: existing.sort_order,
    };
  } else {
    toast.error('Producto no encontrado');
    navigateTo('/admin/productos');
  }
  isLoading.value = false;
});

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
  return Object.keys(errors.value).length === 0;
};

const handleSave = async () => {
  if (isSubmitting.value) return;
  if (!validateForm()) {
    toast.error('Revisa los campos obligatorios del formulario.');
    return;
  }

  isSubmitting.value = true;
  try {
    if (selectedFile.value) {
      const uploadRes = await uploadProductImage(selectedFile.value);
      if (uploadRes.success && uploadRes.url) {
        form.value.image_path = uploadRes.url;
      }
    }

    const res = await updateProduct(productId, {
      name: form.value.name.trim(),
      slug: form.value.slug || generateSlug(form.value.name),
      category_id: form.value.category_id,
      price: Math.round(Number(form.value.price)),
      description: form.value.description.trim(),
      image_path: form.value.image_path,
      availability: form.value.availability,
      is_active: form.value.is_active,
      is_featured: form.value.is_featured,
      sort_order: Number(form.value.sort_order) || 0,
    });

    if (res.success) {
      toast.success('Producto actualizado con éxito');
      navigateTo('/admin/productos');
    } else {
      toast.error(res.error || 'Error al actualizar');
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
    <div class="flex items-center justify-between">
      <div>
        <NuxtLink to="/admin/productos" class="text-xs text-stone-400 hover:text-brand-chocolate mb-1 block">
          ← Volver a productos
        </NuxtLink>
        <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
          Editar Producto
        </h1>
      </div>
    </div>

    <div v-if="isLoading" class="p-12 text-center text-stone-500">
      Cargando producto...
    </div>

    <form v-else @submit.prevent="handleSave" class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <BaseInput
          v-model="form.name"
          label="Nombre del Producto"
          required
          :error="errors.name"
        />

        <BaseSelect
          v-model="form.category_id"
          label="Categoría"
          :options="categoryOptions"
          required
          :error="errors.category_id"
        />

        <BaseInput
          v-model="form.price"
          type="number"
          label="Precio en Pesos Chilenos (CLP)"
          required
          :error="errors.price"
        />

        <BaseInput
          v-model="form.slug"
          label="Slug único para URL"
          hint="Modificar con precaución para preservar enlaces existentes."
        />

        <BaseSelect
          v-model="form.availability"
          label="Disponibilidad"
          :options="availabilityOptions"
        />

        <BaseInput
          v-model="form.sort_order"
          type="number"
          label="Orden de Visualización"
        />
      </div>

      <BaseTextarea
        v-model="form.description"
        label="Descripción Detallada"
        :rows="4"
        required
        :error="errors.description"
      />

      <div>
        <ImageUploader
          label="Fotografía Principal"
          @file-selected="selectedFile = $event"
          v-model="form.image_path"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-stone-100">
        <BaseSwitch
          v-model="form.is_active"
          label="Visible en el catálogo público"
          description="Si se desactiva, no se mostrará a los clientes."
        />

        <BaseSwitch
          v-model="form.is_featured"
          label="Producto Destacado"
          description="Aparecerá en la sección de favoritos de la portada."
        />
      </div>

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
          Guardar Cambios
        </BaseButton>
      </div>
    </form>
  </div>
</template>
