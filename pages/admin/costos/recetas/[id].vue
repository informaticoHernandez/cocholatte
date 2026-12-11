<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowLeft, BookOpen } from 'lucide-vue-next';
import type { Recipe } from '~/types';
import { useRecipes, type RecipeFormPayload } from '~/composables/useRecipes';
import { useToast } from '~/composables/useToast';
import RecipeForm from '~/components/admin/RecipeForm.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const route = useRoute();
const recipeId = route.params.id as string;

const { getRecipeById, updateRecipe } = useRecipes();
const toast = useToast();

const recipe = ref<Recipe | null>(null);
const isLoading = ref(true);
const isSubmitting = ref(false);

onMounted(async () => {
  const existing = await getRecipeById(recipeId);
  if (!existing) {
    toast.error('Receta no encontrada.');
    await navigateTo('/admin/costos/recetas');
    return;
  }
  recipe.value = existing;
  isLoading.value = false;
});

const handleUpdate = async (payload: RecipeFormPayload) => {
  isSubmitting.value = true;
  const res = await updateRecipe(recipeId, payload);
  if (res.success) {
    toast.success('Receta actualizada correctamente.');
    await navigateTo('/admin/costos/recetas');
  } else {
    toast.error(res.error || 'No se pudo actualizar la receta.');
  }
  isSubmitting.value = false;
};
</script>

<template>
  <div class="space-y-6 text-left">
    <div class="flex items-center gap-3">
      <NuxtLink
        to="/admin/costos/recetas"
        class="p-2 rounded-2xl bg-white border border-stone-200 text-stone-500 hover:text-brand-chocolate transition-colors"
      >
        <ArrowLeft :size="18" />
      </NuxtLink>
      <div class="w-10 h-10 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center shrink-0">
        <BookOpen :size="20" :stroke-width="1.8" />
      </div>
      <div>
        <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
          {{ recipe ? `Editar: ${recipe.name}` : 'Editar receta' }}
        </h1>
        <p class="text-xs sm:text-sm text-stone-500">
          Los cambios de ingredientes o costos actualizarán automáticamente la rentabilidad de los productos asociados
        </p>
      </div>
    </div>

    <div v-if="isLoading" class="bg-white rounded-3xl p-12 border border-stone-200 text-center text-sm text-stone-500">
      Cargando receta...
    </div>

    <RecipeForm
      v-else
      :initial-recipe="recipe"
      :is-submitting="isSubmitting"
      submit-label="Guardar cambios"
      @submit="handleUpdate"
    />
  </div>
</template>
