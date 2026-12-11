<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { BookOpen, Plus, Search, Pencil, Trash2, AlertTriangle, Package } from 'lucide-vue-next';
import type { Recipe } from '~/types';
import { useRecipes } from '~/composables/useRecipes';
import { useCostSettings } from '~/composables/useCostSettings';
import { useToast } from '~/composables/useToast';
import { formatCLP } from '~/utils/currency';
import { calculatePricingComparison, calculateRecipeBreakdown } from '~/utils/costCalculator';
import BaseButton from '~/components/base/BaseButton.vue';
import BaseBadge from '~/components/base/BaseBadge.vue';
import BaseConfirmDialog from '~/components/base/BaseConfirmDialog.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const { recipes, assignments, isLoading, fetchRecipes, fetchAssignments, deleteRecipe } = useRecipes();
const { settings, fetchCostSettings } = useCostSettings();
const toast = useToast();

const searchQuery = ref('');
const isDeleteOpen = ref(false);
const deleteTarget = ref<Recipe | null>(null);

onMounted(async () => {
  await Promise.all([fetchRecipes(), fetchAssignments(), fetchCostSettings()]);
});

const assignedCountByRecipe = computed(() => {
  const counts: Record<string, number> = {};
  assignments.value.forEach((a) => {
    counts[a.recipe_id] = (counts[a.recipe_id] || 0) + 1;
  });
  return counts;
});

const enrichedRecipes = computed(() => {
  return recipes.value
    .filter((r) => {
      if (!searchQuery.value.trim()) return true;
      const q = searchQuery.value.toLowerCase().trim();
      return r.name.toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q);
    })
    .map((recipe) => {
      const breakdown = calculateRecipeBreakdown(recipe, settings.value);
      const pricing = calculatePricingComparison(
        breakdown.presentationTotalCost,
        breakdown.presentationIngredientsCost,
        {
          targetMargin: recipe.target_margin,
          multiplier: recipe.pricing_multiplier,
          roundingRule: recipe.rounding_rule,
          selectedMethod: recipe.pricing_method,
        },
        settings.value
      );
      return {
        recipe,
        breakdown,
        pricing,
        assignedCount: assignedCountByRecipe.value[recipe.id] || 0,
      };
    });
});

const requestDelete = (recipe: Recipe) => {
  deleteTarget.value = recipe;
  isDeleteOpen.value = true;
};

const confirmDelete = async () => {
  if (!deleteTarget.value) return;
  const res = await deleteRecipe(deleteTarget.value.id);
  if (res.success) {
    toast.success('Receta eliminada correctamente.');
    isDeleteOpen.value = false;
    deleteTarget.value = null;
  } else {
    toast.error(res.error || 'No se pudo eliminar la receta.');
  }
};
</script>

<template>
  <div class="space-y-6 text-left">
    <!-- Encabezado -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center shrink-0">
          <BookOpen :size="20" :stroke-width="1.8" />
        </div>
        <div>
          <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
            Recetas y costos
          </h1>
          <p class="text-xs sm:text-sm text-stone-500">
            Calcula cuánto cuesta elaborar cada preparación con precios vigentes de tus materias primas
          </p>
        </div>
      </div>

      <NuxtLink to="/admin/costos/recetas/nueva">
        <BaseButton variant="primary" size="md" class="inline-flex items-center gap-1.5">
          <Plus :size="16" />
          <span>Nueva receta</span>
        </BaseButton>
      </NuxtLink>
    </div>

    <!-- Buscador -->
    <div class="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200 shadow-card">
      <div class="relative max-w-md">
        <Search :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar receta por nombre..."
          class="w-full rounded-2xl border border-stone-200 bg-stone-50 pl-10 pr-4 py-2.5 text-sm text-brand-chocolate focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"
        />
      </div>
    </div>

    <!-- Listado -->
    <div class="bg-white rounded-3xl border border-stone-200 shadow-card overflow-hidden">
      <div v-if="isLoading && recipes.length === 0" class="p-12 text-center text-sm text-stone-500">
        Cargando recetas...
      </div>

      <div v-else-if="enrichedRecipes.length === 0" class="p-12 text-center space-y-3">
        <p class="text-sm font-medium text-brand-chocolate">Aún no tienes recetas registradas</p>
        <p class="text-xs text-stone-500 max-w-md mx-auto">
          Crea una receta agregando materias primas, rendimiento y mano de obra para conocer su costo real y precio sugerido.
        </p>
        <NuxtLink to="/admin/costos/recetas/nueva">
          <BaseButton variant="outline" size="sm" class="inline-flex items-center gap-1.5">
            <Plus :size="14" />
            <span>Crear primera receta</span>
          </BaseButton>
        </NuxtLink>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-stone-100 text-sm">
          <thead class="bg-stone-50/80 text-[11px] uppercase tracking-wider text-stone-500 font-semibold">
            <tr>
              <th class="px-5 py-3.5 text-left">Receta</th>
              <th class="px-4 py-3.5 text-left">Rendimiento</th>
              <th class="px-4 py-3.5 text-right">Ingredientes</th>
              <th class="px-4 py-3.5 text-right">Costo elaboración</th>
              <th class="px-4 py-3.5 text-right">Precio sugerido</th>
              <th class="px-4 py-3.5 text-center">Productos</th>
              <th class="px-5 py-3.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-100">
            <tr
              v-for="row in enrichedRecipes"
              :key="row.recipe.id"
              class="hover:bg-brand-vanilla/40 transition-colors"
            >
              <td class="px-5 py-3.5">
                <div class="flex items-center gap-2">
                  <NuxtLink
                    :to="`/admin/costos/recetas/${row.recipe.id}`"
                    class="font-semibold text-brand-chocolate hover:text-brand-pink"
                  >
                    {{ row.recipe.name }}
                  </NuxtLink>
                  <BaseBadge v-if="!row.breakdown.isComplete" variant="warning" size="sm">
                    <AlertTriangle :size="11" />
                    Incompleta
                  </BaseBadge>
                </div>
                <p v-if="row.recipe.description" class="text-xs text-stone-400 line-clamp-1 mt-0.5">
                  {{ row.recipe.description }}
                </p>
              </td>
              <td class="px-4 py-3.5 text-stone-600 whitespace-nowrap">
                {{ row.recipe.yield_quantity }} {{ row.recipe.yield_unit }}
              </td>
              <td class="px-4 py-3.5 text-right text-stone-600 whitespace-nowrap">
                {{ formatCLP(row.breakdown.presentationIngredientsCost) }}
              </td>
              <td class="px-4 py-3.5 text-right font-semibold text-brand-chocolate whitespace-nowrap">
                {{ formatCLP(row.breakdown.presentationTotalCost) }}
              </td>
              <td class="px-4 py-3.5 text-right font-serif font-bold text-brand-pink-dark whitespace-nowrap">
                {{ formatCLP(row.pricing.recommendedPrice) }}
              </td>
              <td class="px-4 py-3.5 text-center">
                <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-700">
                  <Package :size="12" />
                  {{ row.assignedCount }}
                </span>
              </td>
              <td class="px-5 py-3.5">
                <div class="flex items-center justify-end gap-1">
                  <NuxtLink
                    :to="`/admin/costos/recetas/${row.recipe.id}`"
                    class="p-2 rounded-xl text-stone-500 hover:bg-brand-pink-pastel/60 hover:text-brand-pink-dark transition-colors"
                    title="Editar receta"
                  >
                    <Pencil :size="16" />
                  </NuxtLink>
                  <button
                    type="button"
                    @click="requestDelete(row.recipe)"
                    class="p-2 rounded-xl text-stone-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                    title="Eliminar receta"
                  >
                    <Trash2 :size="16" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <BaseConfirmDialog
      v-model="isDeleteOpen"
      title="¿Eliminar receta?"
      :message="`¿Estás seguro de que deseas eliminar '${deleteTarget?.name}'? Si está asociada a productos, quedará desvinculada.`"
      confirm-text="Eliminar receta"
      variant="danger"
      @confirm="confirmDelete"
    />
  </div>
</template>
