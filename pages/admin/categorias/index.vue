<script setup lang="ts">
import { ref, onMounted } from 'vue';
import type { Category } from '~/types';
import { useCategories } from '~/composables/useCategories';
import { useToast } from '~/composables/useToast';
import { generateSlug } from '~/utils/slugify';
import BaseButton from '~/components/base/BaseButton.vue';
import BaseModal from '~/components/base/BaseModal.vue';
import BaseInput from '~/components/base/BaseInput.vue';
import BaseTextarea from '~/components/base/BaseTextarea.vue';
import BaseSwitch from '~/components/base/BaseSwitch.vue';
import BaseConfirmDialog from '~/components/base/BaseConfirmDialog.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const { categories, isLoading, fetchCategories, createCategory, updateCategory, deleteCategory } = useCategories();
const toast = useToast();

const isModalOpen = ref(false);
const editingCategory = ref<Category | null>(null);
const categoryToDelete = ref<Category | null>(null);
const isDeleteDialogOpen = ref(false);
const isDeleting = ref(false);
const isSaving = ref(false);

const form = ref({
  name: '',
  slug: '',
  description: '',
  is_active: true,
  sort_order: 1,
});

onMounted(async () => {
  await fetchCategories(true);
});

const openCreateModal = () => {
  editingCategory.value = null;
  form.value = {
    name: '',
    slug: '',
    description: '',
    is_active: true,
    sort_order: categories.value.length + 1,
  };
  isModalOpen.value = true;
};

const openEditModal = (cat: Category) => {
  editingCategory.value = cat;
  form.value = {
    name: cat.name,
    slug: cat.slug,
    description: cat.description || '',
    is_active: cat.is_active,
    sort_order: cat.sort_order,
  };
  isModalOpen.value = true;
};

const handleSaveCategory = async () => {
  if (!form.value.name.trim()) {
    toast.error('El nombre de la categoría es obligatorio');
    return;
  }

  isSaving.value = true;
  try {
    const slug = form.value.slug.trim() || generateSlug(form.value.name);

    if (editingCategory.value) {
      const res = await updateCategory(editingCategory.value.id, {
        name: form.value.name.trim(),
        slug,
        description: form.value.description.trim() || null,
        is_active: form.value.is_active,
        sort_order: Number(form.value.sort_order) || 0,
      });

      if (res.success) {
        toast.success('Categoría actualizada');
        isModalOpen.value = false;
      } else {
        toast.error(res.error || 'Error al actualizar');
      }
    } else {
      const res = await createCategory({
        name: form.value.name.trim(),
        slug,
        description: form.value.description.trim() || null,
        image_path: null,
        is_active: form.value.is_active,
        sort_order: Number(form.value.sort_order) || 0,
      });

      if (res.success) {
        toast.success('Categoría creada');
        isModalOpen.value = false;
      } else {
        toast.error(res.error || 'Error al crear categoría');
      }
    }
  } catch (err: any) {
    toast.error(err.message);
  } finally {
    isSaving.value = false;
  }
};

const confirmDeleteCategory = (cat: Category) => {
  categoryToDelete.value = cat;
  isDeleteDialogOpen.value = true;
};

const handleDeleteCategory = async () => {
  if (!categoryToDelete.value) return;
  isDeleting.value = true;
  try {
    const res = await deleteCategory(categoryToDelete.value.id);
    if (res.success) {
      toast.success('Categoría eliminada con éxito');
      isDeleteDialogOpen.value = false;
    } else {
      toast.error(res.error || 'No se pudo eliminar la categoría');
    }
  } catch (err: any) {
    toast.error(err.message);
  } finally {
    isDeleting.value = false;
  }
};

const handleToggleActive = async (cat: Category, val: boolean) => {
  const res = await updateCategory(cat.id, { is_active: val });
  if (res.success) {
    toast.success(val ? 'Categoría activada' : 'Categoría desactivada');
  } else {
    toast.error('Error al cambiar estado');
  }
};
</script>

<template>
  <div class="space-y-6 text-left">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
          Categorías
        </h1>
        <p class="text-xs sm:text-sm text-stone-500 mt-1">
          Crea y organiza las categorías de tu catálogo de repostería
        </p>
      </div>

      <BaseButton variant="primary" size="md" @click="openCreateModal">
        <svg class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Nueva Categoría
      </BaseButton>
    </div>

    <!-- Lista de Categorías -->
    <div class="bg-white rounded-3xl border border-stone-200 shadow-card overflow-hidden">
      <div class="divide-y divide-stone-100">
        <div
          v-for="cat in categories"
          :key="cat.id"
          class="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 hover:bg-stone-50/60 transition-colors"
        >
          <div class="space-y-1">
            <div class="flex items-center gap-3">
              <h3 class="font-serif text-lg font-bold text-brand-chocolate">
                {{ cat.name }}
              </h3>
              <span class="text-xs px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-500 font-mono">
                /{{ cat.slug }}
              </span>
            </div>
            <p v-if="cat.description" class="text-xs text-stone-500">
              {{ cat.description }}
            </p>
          </div>

          <div class="flex items-center gap-4 justify-between sm:justify-end">
            <div class="flex items-center gap-2">
              <BaseSwitch
                :model-value="cat.is_active"
                @update:model-value="handleToggleActive(cat, $event)"
              />
              <span class="text-xs text-stone-500">{{ cat.is_active ? 'Activa' : 'Inactiva' }}</span>
            </div>

            <div class="flex items-center gap-2">
              <button
                @click="openEditModal(cat)"
                class="rounded-xl px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100 transition-colors"
              >
                Editar
              </button>

              <button
                @click="confirmDeleteCategory(cat)"
                class="rounded-xl px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal para Crear / Editar Categoría -->
    <BaseModal
      v-model="isModalOpen"
      :title="editingCategory ? 'Editar Categoría' : 'Nueva Categoría'"
    >
      <form @submit.prevent="handleSaveCategory" class="space-y-4 text-left">
        <BaseInput
          v-model="form.name"
          label="Nombre de la Categoría"
          placeholder="Ej: Tortas Especiales"
          required
        />

        <BaseInput
          v-model="form.slug"
          label="Slug único"
          placeholder="tortas-especiales"
          hint="Se generará automáticamente si se deja vacío."
        />

        <BaseTextarea
          v-model="form.description"
          label="Descripción (opcional)"
          placeholder="Breve reseña de esta categoría de productos..."
          :rows="3"
        />

        <BaseInput
          v-model="form.sort_order"
          type="number"
          label="Orden de visualización"
          placeholder="1"
        />

        <div class="pt-2">
          <BaseSwitch
            v-model="form.is_active"
            label="Categoría Activa"
            description="Las categorías inactivas no se mostrarán en la portada."
          />
        </div>
      </form>

      <template #footer>
        <BaseButton variant="ghost" @click="isModalOpen = false" :disabled="isSaving">
          Cancelar
        </BaseButton>
        <BaseButton variant="primary" :loading="isSaving" @click="handleSaveCategory">
          Guardar Categoría
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Diálogo de Confirmación para Eliminar Categoría -->
    <BaseConfirmDialog
      v-model="isDeleteDialogOpen"
      title="¿Eliminar categoría?"
      :message="`¿Estás seguro de que deseas eliminar la categoría '${categoryToDelete?.name}'? Solo podrás eliminarla si no tiene productos asociados.`"
      confirm-text="Eliminar Categoría"
      variant="danger"
      :loading="isDeleting"
      @confirm="handleDeleteCategory"
    />
  </div>
</template>
