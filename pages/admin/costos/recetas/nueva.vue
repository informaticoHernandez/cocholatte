<script setup lang="ts">
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowLeft, BookOpen } from 'lucide-vue-next';
import { useRecipes, type RecipeFormPayload } from '~/composables/useRecipes';
import { useToast } from '~/composables/useToast';
import RecipeForm from '~/components/admin/RecipeForm.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const route = useRoute();
const { createRecipe, saveAssignment } = useRecipes();
const toast = useToast();

const isSubmitting = ref(false);
const returnProductId = route.query.productId as string | undefined;
const returnVariantId = route.query.variantId as string | undefined;

const handleCreate = async (payload: RecipeFormPayload) => {
  isSubmitting.value = true;
  const res = await createRecipe(payload);
  if (res.success && res.data) {
    if (returnProductId) {
      await saveAssignment({
        product_id: returnProductId,
        variant_id: returnVariantId || null,
        recipe_id: res.data.id,
        portion_quantity: 1,
        quantity_factor: 1,
      });
      toast.success('Receta creada y asociada al producto.');
      await navigateTo(`/admin/productos/${returnProductId}`);
    } else {
      toast.success('Receta creada correctamente.');
      await navigateTo('/admin/costos/recetas');
    }
  } else {
    toast.error(res.error || 'No se pudo crear la receta.');
  }
  isSubmitting.value = false;
};
</script>

<template>
  <div class="space-y-6 text-left">
    <div class="flex items-center gap-3">
      <NuxtLink
        :to="returnProductId ? `/admin/productos/${returnProductId}` : '/admin/costos/recetas'"
        class="p-2 rounded-2xl bg-white border border-stone-200 text-stone-500 hover:text-brand-chocolate transition-colors"
      >
        <ArrowLeft :size="18" />
      </NuxtLink>
      <div class="w-10 h-10 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center shrink-0">
        <BookOpen :size="20" :stroke-width="1.8" />
      </div>
      <div>
        <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
          Nueva receta
        </h1>
        <p class="text-xs sm:text-sm text-stone-500">
          Define ingredientes, rendimiento, mano de obra y costos para calcular tu precio sugerido
        </p>
      </div>
    </div>

    <RecipeForm :is-submitting="isSubmitting" submit-label="Crear receta" @submit="handleCreate" />
  </div>
</template>
