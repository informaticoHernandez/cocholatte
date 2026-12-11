<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import {
  ChartNoAxesCombined,
  Search,
  AlertTriangle,
  TrendingDown,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  ExternalLink,
  Info,
  BookOpen,
  RefreshCw,
} from 'lucide-vue-next';
import type { ProfitabilityRow, ProfitabilityStatus, Recipe } from '~/types';
import { useProducts } from '~/composables/useProducts';
import { useCategories } from '~/composables/useCategories';
import { useRecipes } from '~/composables/useRecipes';
import { useCostSettings } from '~/composables/useCostSettings';
import { useToast } from '~/composables/useToast';
import { formatCLP } from '~/utils/currency';
import { formatPercentage, formatSignedCLP } from '~/utils/units';
import {
  calculateMarginPercentage,
  calculatePricingComparison,
  calculateRecipeBreakdown,
  evaluateProfitabilityStatus,
} from '~/utils/costCalculator';
import BaseBadge from '~/components/base/BaseBadge.vue';
import BaseButton from '~/components/base/BaseButton.vue';
import BaseConfirmDialog from '~/components/base/BaseConfirmDialog.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const { products, fetchProducts } = useProducts();
const { categories, fetchCategories } = useCategories();
const { recipes, assignments, fetchRecipes, fetchAssignments, applySuggestedPrice } = useRecipes();
const { settings, fetchCostSettings } = useCostSettings();
const toast = useToast();

const isLoading = ref(true);
const searchQuery = ref('');
const selectedCategoryId = ref('');
const selectedStatus = ref<'' | ProfitabilityStatus>('');
const sortBy = ref<'name' | 'margin_asc' | 'margin_desc' | 'profit_asc' | 'profit_desc'>('name');

const isApplyConfirmOpen = ref(false);
const applyTarget = ref<ProfitabilityRow | null>(null);
const isApplying = ref(false);

const loadAll = async () => {
  isLoading.value = true;
  await Promise.all([
    fetchProducts({}, true),
    fetchCategories(true),
    fetchRecipes(),
    fetchAssignments(),
    fetchCostSettings(),
  ]);
  isLoading.value = false;
};

onMounted(loadAll);

const recipesById = computed(() => {
  const map: Record<string, Recipe> = {};
  recipes.value.forEach((r) => {
    map[r.id] = r;
  });
  return map;
});

const buildRow = (
  product: any,
  variant: any | null
): ProfitabilityRow => {
  const variantId = variant ? variant.id : null;
  const assignment =
    assignments.value.find(
      (a) => a.product_id === product.id && (variantId ? a.variant_id === variantId : a.variant_id === null)
    ) || null;

  const recipe = assignment ? recipesById.value[assignment.recipe_id] || null : null;
  const currentSalePrice = Number(variant ? variant.price : product.price) || 0;
  const targetMargin = recipe?.target_margin ?? settings.value.default_target_margin;

  if (!recipe || !assignment) {
    const evalRes = evaluateProfitabilityStatus(currentSalePrice, null, targetMargin, true);
    return {
      key: variantId ? `${product.id}__${variantId}` : product.id,
      productId: product.id,
      productName: product.name,
      categoryId: product.category_id,
      categoryName: product.category?.name || 'Sin categoría',
      variantId,
      variantName: variant ? variant.name : null,
      hasVariants: !!product.has_variants,
      isActive: product.is_active && (!variant || variant.is_active !== false),
      assignment: null,
      recipe: null,
      breakdown: null,
      pricing: null,
      currentSalePrice,
      ingredientsCost: null,
      totalElaborationCost: null,
      suggestedPrice: null,
      priceDifference: null,
      pricingMode: 'manual',
      autoUpdatePrice: false,
      estimatedProfit: null,
      currentMargin: null,
      targetMargin,
      status: evalRes.status,
      statusLabel: evalRes.label,
    };
  }

  const breakdown = calculateRecipeBreakdown(recipe, settings.value, assignment);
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

  const estimatedProfit = currentSalePrice - breakdown.presentationTotalCost;
  const currentMargin = calculateMarginPercentage(currentSalePrice, breakdown.presentationTotalCost);
  const evalRes = evaluateProfitabilityStatus(
    currentSalePrice,
    breakdown.presentationTotalCost,
    targetMargin,
    breakdown.isComplete
  );

  return {
    key: variantId ? `${product.id}__${variantId}` : product.id,
    productId: product.id,
    productName: product.name,
    categoryId: product.category_id,
    categoryName: product.category?.name || 'Sin categoría',
    variantId,
    variantName: variant ? variant.name : null,
    hasVariants: !!product.has_variants,
    isActive: product.is_active && (!variant || variant.is_active !== false),
    assignment,
    recipe,
    breakdown,
    pricing,
    currentSalePrice,
    ingredientsCost: breakdown.presentationIngredientsCost,
    totalElaborationCost: breakdown.presentationTotalCost,
    suggestedPrice: pricing.recommendedPrice,
    priceDifference: pricing.recommendedPrice - currentSalePrice,
    pricingMode: assignment.pricing_mode || 'manual',
    autoUpdatePrice: !!assignment.auto_update_price,
    estimatedProfit,
    currentMargin,
    targetMargin,
    status: evalRes.status,
    statusLabel: evalRes.label,
  };
};

const allRows = computed<ProfitabilityRow[]>(() => {
  const rows: ProfitabilityRow[] = [];
  for (const product of products.value) {
    if (product.has_variants && product.variants && product.variants.length > 0) {
      for (const variant of product.variants) {
        rows.push(buildRow(product, variant));
      }
    } else {
      rows.push(buildRow(product, null));
    }
  }
  return rows;
});

const summary = computed(() => {
  const rows = allRows.value;
  return {
    configured: rows.filter((r) => r.status !== 'unconfigured').length,
    unconfigured: rows.filter((r) => r.status === 'unconfigured').length,
    loss: rows.filter((r) => r.status === 'loss').length,
    belowTarget: rows.filter((r) => r.status === 'below_target').length,
    targetMet: rows.filter((r) => r.status === 'target_met').length,
  };
});

const filteredRows = computed(() => {
  const list = allRows.value.filter((row) => {
    if (selectedCategoryId.value && row.categoryId !== selectedCategoryId.value) return false;
    if (selectedStatus.value && row.status !== selectedStatus.value) return false;
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase().trim();
      const matchProd = row.productName.toLowerCase().includes(q);
      const matchVar = (row.variantName || '').toLowerCase().includes(q);
      if (!matchProd && !matchVar) return false;
    }
    return true;
  });

  return [...list].sort((a, b) => {
    if (sortBy.value === 'margin_asc') {
      return (a.currentMargin ?? 9999) - (b.currentMargin ?? 9999);
    }
    if (sortBy.value === 'margin_desc') {
      return (b.currentMargin ?? -9999) - (a.currentMargin ?? -9999);
    }
    if (sortBy.value === 'profit_asc') {
      return (a.estimatedProfit ?? 99999999) - (b.estimatedProfit ?? 99999999);
    }
    if (sortBy.value === 'profit_desc') {
      return (b.estimatedProfit ?? -99999999) - (a.estimatedProfit ?? -99999999);
    }
    return a.productName.localeCompare(b.productName, 'es');
  });
});

const badgeVariant = (status: ProfitabilityStatus) => {
  switch (status) {
    case 'target_met': return 'success' as const;
    case 'below_target': return 'warning' as const;
    case 'loss': return 'danger' as const;
    default: return 'neutral' as const;
  }
};

const requestApplyPrice = (row: ProfitabilityRow) => {
  if (!row.suggestedPrice || row.suggestedPrice <= 0) return;
  applyTarget.value = row;
  isApplyConfirmOpen.value = true;
};

const confirmApplyPrice = async () => {
  if (!applyTarget.value || !applyTarget.value.suggestedPrice) return;
  isApplying.value = true;
  const res = await applySuggestedPrice(
    applyTarget.value.productId,
    applyTarget.value.variantId,
    applyTarget.value.suggestedPrice,
    applyTarget.value.recipe?.id || null,
    'manual_apply'
  );
  if (res.success) {
    toast.success(`Precio actualizado a ${formatCLP(applyTarget.value.suggestedPrice)}.`);
    await fetchProducts({}, true);
    isApplyConfirmOpen.value = false;
    applyTarget.value = null;
  } else {
    toast.error(res.error || 'No se pudo aplicar el precio.');
  }
  isApplying.value = false;
};

const applyConfirmMessage = computed(() => {
  const t = applyTarget.value;
  if (!t || !t.suggestedPrice || t.totalElaborationCost === null) return '';
  const name = t.variantName ? `${t.productName} (${t.variantName})` : t.productName;
  const resultingMargin = calculateMarginPercentage(t.suggestedPrice, t.totalElaborationCost);
  return `Producto: ${name}. Precio anterior: ${formatCLP(t.currentSalePrice)} → Nuevo precio: ${formatCLP(t.suggestedPrice)}. Margen estimado resultante: ${formatPercentage(resultingMargin)}.`;
});
</script>

<template>
  <div class="space-y-6 text-left">
    <!-- Encabezado -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center shrink-0">
          <ChartNoAxesCombined :size="20" :stroke-width="1.8" />
        </div>
        <div>
          <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
            Rentabilidad estimada
          </h1>
          <p class="text-xs sm:text-sm text-stone-500">
            Revisa el margen y ganancia estimada por unidad de cada producto y variante
          </p>
        </div>
      </div>
    </div>

    <!-- Alerta destacada si hay productos por debajo del costo -->
    <div
      v-if="summary.loss > 0"
      class="rounded-3xl bg-rose-50 border border-rose-200 p-4 sm:p-5 flex items-start gap-3 text-rose-900"
    >
      <TrendingDown :size="20" class="text-rose-600 shrink-0 mt-0.5" />
      <div class="text-xs sm:text-sm">
        <p class="font-bold">
          Atención: {{ summary.loss }} {{ summary.loss === 1 ? 'producto o variante se vende' : 'productos o variantes se venden' }} por debajo de su costo estimado
        </p>
        <p class="text-rose-700 mt-0.5">
          Revisa los elementos marcados en rojo para ajustar su precio o revisar los costos de su receta.
        </p>
      </div>
    </div>

    <!-- Tarjetas Resumen -->
    <div class="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
      <div class="bg-white rounded-3xl p-4 border border-stone-200 shadow-card">
        <p class="text-[11px] uppercase tracking-wider text-stone-500 font-semibold">Con costos</p>
        <p class="font-serif text-2xl font-bold text-brand-chocolate mt-1">{{ summary.configured }}</p>
      </div>
      <div class="bg-white rounded-3xl p-4 border border-stone-200 shadow-card">
        <p class="text-[11px] uppercase tracking-wider text-stone-500 font-semibold">Sin configurar</p>
        <p class="font-serif text-2xl font-bold text-stone-500 mt-1">{{ summary.unconfigured }}</p>
      </div>
      <div class="bg-white rounded-3xl p-4 border border-emerald-200 shadow-card">
        <p class="text-[11px] uppercase tracking-wider text-emerald-700 font-semibold flex items-center gap-1">
          <CheckCircle2 :size="12" /> Margen OK
        </p>
        <p class="font-serif text-2xl font-bold text-emerald-700 mt-1">{{ summary.targetMet }}</p>
      </div>
      <div class="bg-white rounded-3xl p-4 border border-amber-200 shadow-card">
        <p class="text-[11px] uppercase tracking-wider text-amber-700 font-semibold flex items-center gap-1">
          <AlertTriangle :size="12" /> Bajo objetivo
        </p>
        <p class="font-serif text-2xl font-bold text-amber-700 mt-1">{{ summary.belowTarget }}</p>
      </div>
      <div class="bg-white rounded-3xl p-4 border border-rose-200 shadow-card col-span-2 lg:col-span-1">
        <p class="text-[11px] uppercase tracking-wider text-rose-700 font-semibold flex items-center gap-1">
          <TrendingDown :size="12" /> En pérdida
        </p>
        <p class="font-serif text-2xl font-bold text-rose-700 mt-1">{{ summary.loss }}</p>
      </div>
    </div>

    <!-- Filtros y Orden -->
    <div class="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200 shadow-card grid grid-cols-1 sm:grid-cols-12 gap-3">
      <div class="sm:col-span-4 relative">
        <Search :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar producto o variante..."
          class="w-full rounded-2xl border border-stone-200 bg-stone-50 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"
        />
      </div>

      <div class="sm:col-span-3">
        <select
          v-model="selectedCategoryId"
          class="w-full rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"
        >
          <option value="">Todas las categorías</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
        </select>
      </div>

      <div class="sm:col-span-3">
        <select
          v-model="selectedStatus"
          class="w-full rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"
        >
          <option value="">Todos los estados</option>
          <option value="loss">Por debajo del costo</option>
          <option value="below_target">Bajo margen objetivo</option>
          <option value="target_met">Alcanza margen objetivo</option>
          <option value="incomplete">Costos incompletos</option>
          <option value="unconfigured">Sin costos configurados</option>
        </select>
      </div>

      <div class="sm:col-span-2">
        <select
          v-model="sortBy"
          class="w-full rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"
        >
          <option value="name">Nombre A–Z</option>
          <option value="margin_asc">Menor margen</option>
          <option value="margin_desc">Mayor margen</option>
          <option value="profit_asc">Menor ganancia</option>
          <option value="profit_desc">Mayor ganancia</option>
        </select>
      </div>
    </div>

    <!-- Tabla de Rentabilidad -->
    <div class="bg-white rounded-3xl border border-stone-200 shadow-card overflow-hidden">
      <div v-if="isLoading" class="p-12 text-center text-sm text-stone-500">
        Calculando rentabilidad de productos...
      </div>

      <div v-else-if="filteredRows.length === 0" class="p-12 text-center text-sm text-stone-500">
        No se encontraron productos con los filtros seleccionados.
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-stone-100 text-sm">
          <thead class="bg-stone-50/80 text-[11px] uppercase tracking-wider text-stone-500 font-semibold">
            <tr>
              <th class="px-5 py-3.5 text-left">Producto / Variante</th>
              <th class="px-3 py-3.5 text-left">Modalidad</th>
              <th class="px-3 py-3.5 text-right">Costo total</th>
              <th class="px-3 py-3.5 text-right">Precio venta</th>
              <th class="px-3 py-3.5 text-right">Sugerido / Dif.</th>
              <th class="px-3 py-3.5 text-right">Ganancia est.</th>
              <th class="px-3 py-3.5 text-right">Margen</th>
              <th class="px-3 py-3.5 text-left">Estado</th>
              <th class="px-5 py-3.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-100">
            <tr
              v-for="row in filteredRows"
              :key="row.key"
              class="hover:bg-brand-vanilla/40 transition-colors"
            >
              <td class="px-5 py-3.5">
                <div class="font-semibold text-brand-chocolate">{{ row.productName }}</div>
                <div class="text-xs text-stone-400 flex items-center gap-1.5 mt-0.5">
                  <span>{{ row.categoryName }}</span>
                  <span v-if="row.variantName" class="text-brand-pink-dark font-medium">· {{ row.variantName }}</span>
                </div>
              </td>
              <td class="px-3 py-3.5 whitespace-nowrap">
                <div class="flex flex-col items-start gap-1">
                  <BaseBadge :variant="row.pricingMode === 'recipe' ? 'pink' : 'neutral'" size="sm">
                    {{ row.pricingMode === 'recipe' ? 'Por receta' : 'Manual' }}
                  </BaseBadge>
                  <span
                    v-if="row.pricingMode === 'recipe' && row.autoUpdatePrice"
                    class="inline-flex items-center gap-1 text-[10px] font-semibold text-brand-pink-dark"
                  >
                    <RefreshCw :size="10" /> Auto-actualizable
                  </span>
                </div>
              </td>
              <td class="px-3 py-3.5 text-right font-semibold text-brand-chocolate whitespace-nowrap">
                {{ row.totalElaborationCost !== null ? formatCLP(row.totalElaborationCost) : '—' }}
              </td>
              <td class="px-3 py-3.5 text-right font-semibold text-brand-chocolate whitespace-nowrap">
                {{ formatCLP(row.currentSalePrice) }}
              </td>
              <td class="px-3 py-3.5 text-right whitespace-nowrap">
                <span class="font-serif font-bold text-brand-pink-dark block">
                  {{ row.suggestedPrice !== null ? formatCLP(row.suggestedPrice) : '—' }}
                </span>
                <span
                  v-if="row.priceDifference !== null && row.priceDifference !== 0"
                  class="text-[10px] font-semibold"
                  :class="row.priceDifference > 0 ? 'text-amber-700' : 'text-emerald-700'"
                >
                  {{ row.priceDifference > 0 ? '+' : '' }}{{ formatSignedCLP(row.priceDifference) }}
                </span>
              </td>
              <td
                class="px-3 py-3.5 text-right font-semibold whitespace-nowrap"
                :class="
                  row.estimatedProfit === null
                    ? 'text-stone-400'
                    : row.estimatedProfit < 0
                    ? 'text-rose-600'
                    : 'text-emerald-700'
                "
              >
                {{ row.estimatedProfit !== null ? formatSignedCLP(row.estimatedProfit) : '—' }}
              </td>
              <td class="px-3 py-3.5 text-right font-semibold whitespace-nowrap">
                {{ row.currentMargin !== null ? formatPercentage(row.currentMargin) : '—' }}
              </td>
              <td class="px-3 py-3.5 whitespace-nowrap">
                <BaseBadge :variant="badgeVariant(row.status)" size="sm">
                  <HelpCircle v-if="row.status === 'unconfigured'" :size="11" />
                  <TrendingDown v-else-if="row.status === 'loss'" :size="11" />
                  <AlertTriangle v-else-if="row.status === 'below_target' || row.status === 'incomplete'" :size="11" />
                  <CheckCircle2 v-else :size="11" />
                  <span>{{ row.statusLabel }}</span>
                </BaseBadge>
              </td>
              <td class="px-5 py-3.5">
                <div class="flex items-center justify-end gap-1">
                  <BaseButton
                    v-if="row.suggestedPrice && row.suggestedPrice !== row.currentSalePrice"
                    variant="outline"
                    size="sm"
                    @click="requestApplyPrice(row)"
                    class="inline-flex items-center gap-1 text-xs"
                    title="Aplicar precio sugerido a este producto o variante"
                  >
                    <Sparkles :size="12" />
                    <span>Aplicar</span>
                  </BaseButton>
                  <NuxtLink
                    v-if="row.recipe"
                    :to="`/admin/costos/recetas/${row.recipe.id}`"
                    class="p-2 rounded-xl text-stone-500 hover:bg-stone-100 hover:text-brand-chocolate transition-colors"
                    title="Ver / editar receta"
                  >
                    <BookOpen :size="15" />
                  </NuxtLink>
                  <NuxtLink
                    :to="`/admin/productos/${row.productId}?tab=costs`"
                    class="p-2 rounded-xl text-stone-500 hover:bg-brand-pink-pastel/60 hover:text-brand-pink-dark transition-colors"
                    title="Editar producto y costos"
                  >
                    <ExternalLink :size="15" />
                  </NuxtLink>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Nota sobre rentabilidad estimada por unidad -->
    <div class="rounded-2xl bg-stone-50 border border-stone-200 p-4 text-xs text-stone-600 flex items-start gap-2.5 leading-relaxed">
      <Info :size="16" class="text-brand-pink shrink-0 mt-0.5" />
      <p>
        Los valores mostrados corresponden a <strong>rentabilidad estimada por unidad</strong> según los costos
        registrados en cada receta (no representan ventas confirmadas ni ganancia neta contable). Considera impuestos,
        comisiones y otros gastos del negocio antes de confirmar tus precios definitivos.
      </p>
    </div>

    <!-- Confirmación para aplicar precio sugerido individual -->
    <BaseConfirmDialog
      v-model="isApplyConfirmOpen"
      title="¿Aplicar precio sugerido?"
      :message="applyConfirmMessage"
      confirm-text="Aplicar precio"
      variant="primary"
      :loading="isApplying"
      @confirm="confirmApplyPrice"
    />
  </div>
</template>
