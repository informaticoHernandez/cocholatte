<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { BookOpen, Plus, Unlink, ExternalLink, Save, SlidersHorizontal, RefreshCw, AlertTriangle } from 'lucide-vue-next';
import type { PricingMethod, PricingMode, ProductRecipeAssignment, Recipe, RoundingRule } from '~/types';
import { useRecipes } from '~/composables/useRecipes';
import { useCostSettings } from '~/composables/useCostSettings';
import { useToast } from '~/composables/useToast';
import { formatCLP } from '~/utils/currency';
import { getUnitShortLabel } from '~/utils/units';
import { calculatePricingComparison, calculateRecipeBreakdown } from '~/utils/costCalculator';
import BaseButton from '~/components/base/BaseButton.vue';
import BaseBadge from '~/components/base/BaseBadge.vue';
import BaseInput from '~/components/base/BaseInput.vue';
import BaseSwitch from '~/components/base/BaseSwitch.vue';
import CostCalculatorCard from '~/components/admin/CostCalculatorCard.vue';

interface SimpleVariant {
  id?: string;
  name: string;
  price: number;
}

interface Props {
  productId: string;
  hasVariants: boolean;
  productPrice: number;
  variants: SimpleVariant[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'apply-suggested-price', payload: { variantId: string | null; price: number }): void;
}>();

const { recipes, fetchRecipes, fetchAssignments, saveAssignment, removeAssignment } = useRecipes();
const { settings, fetchCostSettings } = useCostSettings();
const toast = useToast();

const productAssignments = ref<ProductRecipeAssignment[]>([]);
const selectedVariantId = ref<string | null>(null);
const isLoading = ref(true);
const isSavingAssignment = ref(false);

// Estado editable de la asignación seleccionada
const selectedRecipeId = ref<string>('');
const pricingMode = ref<PricingMode>('manual');
const autoUpdatePrice = ref(false);
const portionQuantity = ref(1);
const quantityFactor = ref(1);
const showOverrides = ref(false);
const overrideWorkMinutes = ref<number | ''>('');
const overrideEnergyCost = ref<number | ''>('');
const overridePackagingCost = ref<number | ''>('');
const overrideOtherCost = ref<number | ''>('');

// Controles interactivos locales de calculadora
const interactiveMargin = ref(30);
const interactiveMethod = ref<PricingMethod>('margin');

const persistedVariants = computed(() => props.variants.filter((v) => !!v.id));

const loadData = async () => {
  isLoading.value = true;
  await Promise.all([fetchRecipes(), fetchCostSettings()]);
  productAssignments.value = await fetchAssignments(props.productId);

  if (props.hasVariants && persistedVariants.value.length > 0 && !selectedVariantId.value) {
    selectedVariantId.value = persistedVariants.value[0]?.id || null;
  } else if (!props.hasVariants) {
    selectedVariantId.value = null;
  }

  syncFormFromAssignment();
  isLoading.value = false;
};

onMounted(loadData);

const currentAssignment = computed<ProductRecipeAssignment | null>(() => {
  return (
    productAssignments.value.find((a) =>
      props.hasVariants ? a.variant_id === selectedVariantId.value : a.variant_id === null
    ) || null
  );
});

const syncFormFromAssignment = () => {
  const a = currentAssignment.value;
  if (a) {
    selectedRecipeId.value = a.recipe_id;
    pricingMode.value = a.pricing_mode || 'manual';
    autoUpdatePrice.value = !!a.auto_update_price;
    portionQuantity.value = a.portion_quantity || 1;
    quantityFactor.value = a.quantity_factor || 1;
    overrideWorkMinutes.value = a.override_active_work_minutes ?? '';
    overrideEnergyCost.value = a.override_energy_cost ?? '';
    overridePackagingCost.value = a.override_packaging_cost ?? '';
    overrideOtherCost.value = a.override_other_cost ?? '';
    showOverrides.value =
      a.override_active_work_minutes !== null ||
      a.override_energy_cost !== null ||
      a.override_packaging_cost !== null ||
      a.override_other_cost !== null;
  } else {
    selectedRecipeId.value = '';
    pricingMode.value = 'manual';
    autoUpdatePrice.value = false;
    portionQuantity.value = 1;
    quantityFactor.value = 1;
    overrideWorkMinutes.value = '';
    overrideEnergyCost.value = '';
    overridePackagingCost.value = '';
    overrideOtherCost.value = '';
    showOverrides.value = false;
  }
};

watch(selectedVariantId, syncFormFromAssignment);

const selectedRecipe = computed<Recipe | null>(() => {
  if (!selectedRecipeId.value) return null;
  return recipes.value.find((r) => r.id === selectedRecipeId.value) || null;
});

watch(
  selectedRecipe,
  (rec) => {
    if (rec) {
      interactiveMargin.value = rec.target_margin ?? settings.value.default_target_margin;
      interactiveMethod.value = rec.pricing_method || settings.value.default_pricing_method;
    } else {
      interactiveMargin.value = settings.value.default_target_margin;
      interactiveMethod.value = settings.value.default_pricing_method;
    }
  },
  { immediate: true }
);

const currentSalePrice = computed(() => {
  if (props.hasVariants && selectedVariantId.value) {
    const v = props.variants.find((item) => item.id === selectedVariantId.value);
    return Number(v?.price || 0);
  }
  return Number(props.productPrice || 0);
});

const draftAssignment = computed<Partial<ProductRecipeAssignment>>(() => ({
  portion_quantity: Number(portionQuantity.value) || 1,
  quantity_factor: Number(quantityFactor.value) || 1,
  override_active_work_minutes: overrideWorkMinutes.value === '' ? null : Number(overrideWorkMinutes.value),
  override_energy_cost: overrideEnergyCost.value === '' ? null : Number(overrideEnergyCost.value),
  override_packaging_cost: overridePackagingCost.value === '' ? null : Number(overridePackagingCost.value),
  override_other_cost: overrideOtherCost.value === '' ? null : Number(overrideOtherCost.value),
}));

const liveBreakdown = computed(() => {
  if (!selectedRecipe.value) return null;
  return calculateRecipeBreakdown(selectedRecipe.value, settings.value, draftAssignment.value);
});

const livePricing = computed(() => {
  if (!liveBreakdown.value || !selectedRecipe.value) return null;
  return calculatePricingComparison(
    liveBreakdown.value.presentationTotalCost,
    liveBreakdown.value.presentationIngredientsCost,
    {
      targetMargin: interactiveMargin.value,
      markupPercentage: interactiveMargin.value,
      multiplier: selectedRecipe.value.pricing_multiplier,
      roundingRule: (selectedRecipe.value.rounding_rule || settings.value.default_rounding_rule) as RoundingRule,
      selectedMethod: interactiveMethod.value,
    },
    settings.value
  );
});

const handleSaveAssignment = async () => {
  if (!selectedRecipeId.value) {
    toast.error('Selecciona una receta para asociar.');
    return;
  }
  if (props.hasVariants && !selectedVariantId.value) {
    toast.error('Primero guarda las variantes del producto para asociarles una receta.');
    return;
  }

  isSavingAssignment.value = true;
  const res = await saveAssignment({
    id: currentAssignment.value?.id,
    product_id: props.productId,
    variant_id: props.hasVariants ? selectedVariantId.value : null,
    recipe_id: selectedRecipeId.value,
    pricing_mode: pricingMode.value,
    auto_update_price: pricingMode.value === 'recipe' ? autoUpdatePrice.value : false,
    portion_quantity: Number(portionQuantity.value) || 1,
    quantity_factor: Number(quantityFactor.value) || 1,
    override_active_work_minutes: overrideWorkMinutes.value === '' ? null : Number(overrideWorkMinutes.value),
    override_energy_cost: overrideEnergyCost.value === '' ? null : Number(overrideEnergyCost.value),
    override_packaging_cost: overridePackagingCost.value === '' ? null : Number(overridePackagingCost.value),
    override_other_cost: overrideOtherCost.value === '' ? null : Number(overrideOtherCost.value),
  });

  if (res.success) {
    if (pricingMode.value === 'recipe' && livePricing.value && livePricing.value.recommendedPrice > 0) {
      emit('apply-suggested-price', {
        variantId: props.hasVariants ? selectedVariantId.value : null,
        price: livePricing.value.recommendedPrice,
      });
    }
    toast.success('Receta y configuración de precio guardadas.');
    productAssignments.value = await fetchAssignments(props.productId);
  } else {
    toast.error(res.error || 'No se pudo guardar la asociación.');
  }
  isSavingAssignment.value = false;
};

const handleUnlink = async () => {
  if (!currentAssignment.value) return;
  isSavingAssignment.value = true;
  const res = await removeAssignment(currentAssignment.value.id);
  if (res.success) {
    toast.info('Receta desvinculada del producto (la receta sigue disponible en Recetas y costos).');
    productAssignments.value = await fetchAssignments(props.productId);
    syncFormFromAssignment();
  } else {
    toast.error(res.error || 'No se pudo desvincular.');
  }
  isSavingAssignment.value = false;
};

const handleApplyPrice = (price: number) => {
  emit('apply-suggested-price', {
    variantId: props.hasVariants ? selectedVariantId.value : null,
    price,
  });
};
</script>

<template>
  <div class="space-y-6 text-left">
    <div v-if="isLoading" class="bg-white rounded-3xl p-10 border border-stone-200 text-center text-sm text-stone-500">
      Cargando recetas y configuración de costos...
    </div>

    <template v-else>
      <!-- Selector de Variante cuando el producto tiene variantes -->
      <div v-if="hasVariants" class="bg-white rounded-3xl p-5 border border-stone-200 shadow-card space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 class="font-serif text-base font-bold text-brand-chocolate">Selecciona un tamaño / variante</h3>
            <p class="text-xs text-stone-500">
              Cada variante puede tener su propia receta independiente o compartir una receta con factor de ingredientes y costos específicos.
            </p>
          </div>
        </div>

        <div v-if="persistedVariants.length === 0" class="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
          Guarda primero el producto en la pestaña "Información del producto" para que las variantes nuevas queden registradas antes de asociarles una receta.
        </div>

        <div v-else class="flex flex-wrap gap-2">
          <button
            v-for="v in persistedVariants"
            :key="v.id"
            type="button"
            @click="selectedVariantId = v.id || null"
            class="px-4 py-2 rounded-2xl text-xs font-semibold border transition-all flex items-center gap-2"
            :class="
              selectedVariantId === v.id
                ? 'bg-brand-pink text-white border-brand-pink shadow-soft'
                : 'bg-stone-50 text-brand-chocolate border-stone-200 hover:border-brand-pink-pastel'
            "
          >
            <span>{{ v.name }}</span>
            <span class="opacity-80">({{ formatCLP(v.price) }})</span>
          </button>
        </div>
      </div>

      <!-- Contenido Principal: Configuración + Calculadora -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Columna izquierda: asociación y detalle -->
        <div class="lg:col-span-7 space-y-6">
          <div class="bg-white rounded-3xl p-6 border border-stone-200 shadow-card space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <BookOpen :size="18" class="text-brand-pink" />
                <h3 class="font-serif text-lg font-bold text-brand-chocolate">Receta asociada</h3>
              </div>
              <BaseBadge v-if="!currentAssignment" variant="neutral" size="sm">
                Sin costos configurados
              </BaseBadge>
              <BaseBadge v-else variant="success" size="sm">
                Receta vinculada
              </BaseBadge>
            </div>

            <!-- Selector de Receta -->
            <div class="space-y-2">
              <label class="block text-xs font-semibold text-brand-chocolate uppercase tracking-wider">
                Elegir receta existente
              </label>
              <div class="flex flex-col sm:flex-row gap-2">
                <select
                  v-model="selectedRecipeId"
                  class="flex-1 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-pink"
                >
                  <option value="">— Sin receta asociada —</option>
                  <option v-for="r in recipes" :key="r.id" :value="r.id">
                    {{ r.name }} (rinde {{ r.yield_quantity }} {{ r.yield_unit }})
                  </option>
                </select>

                <NuxtLink
                  :to="`/admin/costos/recetas/nueva?productId=${productId}${hasVariants && selectedVariantId ? `&variantId=${selectedVariantId}` : ''}`"
                >
                  <BaseButton type="button" variant="outline" size="md" class="inline-flex items-center gap-1.5 whitespace-nowrap">
                    <Plus :size="15" />
                    <span>Crear receta</span>
                  </BaseButton>
                </NuxtLink>
              </div>
            </div>

            <!-- Parámetros de presentación / variante compartida -->
            <div v-if="selectedRecipe" class="space-y-4 pt-3 border-t border-stone-100">
              <!-- Modalidad de precio y actualización automática -->
              <div class="rounded-2xl bg-brand-vanilla/60 border border-brand-pink-pastel/70 p-4 space-y-3">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span class="text-xs font-semibold uppercase tracking-wider text-brand-chocolate">
                    Modalidad de precio
                  </span>
                  <div class="inline-flex rounded-xl bg-white p-1 border border-stone-200 self-start">
                    <button
                      type="button"
                      @click="pricingMode = 'manual'; autoUpdatePrice = false"
                      class="px-3 py-1 rounded-lg text-xs font-semibold transition-all"
                      :class="pricingMode === 'manual' ? 'bg-brand-pink text-white' : 'text-stone-600'"
                    >
                      Precio manual
                    </button>
                    <button
                      type="button"
                      @click="pricingMode = 'recipe'"
                      class="px-3 py-1 rounded-lg text-xs font-semibold transition-all"
                      :class="pricingMode === 'recipe' ? 'bg-brand-pink text-white' : 'text-stone-600'"
                    >
                      Calculado por receta
                    </button>
                  </div>
                </div>

                <div v-if="pricingMode === 'recipe'" class="pt-2 border-t border-brand-pink-pastel/50 space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <BaseSwitch
                      v-model="autoUpdatePrice"
                      label="Actualizar automáticamente el precio cuando cambien los costos de la receta"
                    />
                    <BaseBadge v-if="autoUpdatePrice" variant="pink" size="sm" class="shrink-0">
                      <RefreshCw :size="11" /> Auto
                    </BaseBadge>
                  </div>
                  <div
                    v-if="!autoUpdatePrice && livePricing && livePricing.recommendedPrice > 0 && livePricing.recommendedPrice !== currentSalePrice"
                    class="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-800 flex items-center gap-1.5"
                  >
                    <AlertTriangle :size="13" class="text-amber-600 shrink-0" />
                    <span>
                      Hay diferencia entre el precio publicado ({{ formatCLP(currentSalePrice) }}) y el sugerido ({{ formatCLP(livePricing.recommendedPrice) }}).
                    </span>
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <BaseInput
                  v-model="portionQuantity"
                  type="number"
                  label="Unidades que incluye esta venta"
                  hint="Ej: 1 torta, o 6 si vendes una caja de 6 brownies."
                />
                <BaseInput
                  v-model="quantityFactor"
                  type="number"
                  label="Factor de ingredientes"
                  hint="1.0 = receta tal cual. Ej: 1.6 si esta variante usa 60% más masa."
                />
              </div>

              <!-- Ajustes independientes opcionales -->
              <div class="rounded-2xl bg-stone-50 border border-stone-200 p-4 space-y-3">
                <button
                  type="button"
                  @click="showOverrides = !showOverrides"
                  class="w-full flex items-center justify-between text-xs font-semibold text-brand-chocolate"
                >
                  <span class="inline-flex items-center gap-1.5">
                    <SlidersHorizontal :size="14" class="text-brand-pink" />
                    <span>Ajustes específicos de esta presentación (opcional)</span>
                  </span>
                  <span class="text-brand-pink">{{ showOverrides ? 'Ocultar' : 'Personalizar' }}</span>
                </button>

                <div v-if="showOverrides" class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-stone-200">
                  <BaseInput
                    v-model="overrideWorkMinutes"
                    type="number"
                    label="Mano de obra (minutos)"
                    placeholder="Usa valor de receta"
                  />
                  <BaseInput
                    v-model="overridePackagingCost"
                    type="number"
                    label="Empaque específico (CLP)"
                    placeholder="Usa valor de receta"
                  />
                  <BaseInput
                    v-model="overrideEnergyCost"
                    type="number"
                    label="Electricidad y gas (CLP)"
                    placeholder="Usa valor de receta"
                  />
                  <BaseInput
                    v-model="overrideOtherCost"
                    type="number"
                    label="Otros costos extra (CLP)"
                    placeholder="0"
                  />
                </div>
              </div>

              <!-- Acciones de asociación -->
              <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div class="flex items-center gap-2">
                  <NuxtLink
                    :to="`/admin/costos/recetas/${selectedRecipe.id}`"
                    class="inline-flex items-center gap-1 text-xs font-semibold text-brand-pink hover:underline"
                  >
                    <span>Editar receta completa</span>
                    <ExternalLink :size="12" />
                  </NuxtLink>
                </div>

                <div class="flex items-center gap-2">
                  <BaseButton
                    v-if="currentAssignment"
                    type="button"
                    variant="ghost"
                    size="sm"
                    :disabled="isSavingAssignment"
                    @click="handleUnlink"
                    class="inline-flex items-center gap-1 text-stone-500 hover:text-rose-600"
                  >
                    <Unlink :size="14" />
                    <span>Desvincular</span>
                  </BaseButton>

                  <BaseButton
                    type="button"
                    variant="primary"
                    size="sm"
                    :loading="isSavingAssignment"
                    @click="handleSaveAssignment"
                    class="inline-flex items-center gap-1.5"
                  >
                    <Save :size="14" />
                    <span>Guardar asociación</span>
                  </BaseButton>
                </div>
              </div>
            </div>
          </div>

          <!-- Ingredientes de la receta asociada -->
          <div v-if="selectedRecipe && liveBreakdown" class="bg-white rounded-3xl p-6 border border-stone-200 shadow-card space-y-3">
            <h4 class="font-serif text-base font-bold text-brand-chocolate">
              Ingredientes utilizados ({{ liveBreakdown.lines.length }})
            </h4>
            <div v-if="liveBreakdown.lines.length === 0" class="text-xs text-stone-500">
              Esta receta aún no tiene ingredientes registrados.
            </div>
            <div v-else class="divide-y divide-stone-100 text-xs">
              <div
                v-for="(line, idx) in liveBreakdown.lines"
                :key="idx"
                class="py-2 flex items-center justify-between"
              >
                <div>
                  <span class="font-medium text-brand-chocolate">{{ line.name }}</span>
                  <span class="text-stone-400 ml-2">{{ Number(line.quantity.toFixed(2)) }} {{ getUnitShortLabel(line.unit) }}</span>
                </div>
                <span class="font-semibold text-brand-chocolate">{{ formatCLP(line.totalCost) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Columna derecha: Calculadora interactiva -->
        <div class="lg:col-span-5">
          <CostCalculatorCard
            v-if="liveBreakdown && livePricing"
            :breakdown="liveBreakdown"
            :pricing="livePricing"
            :target-margin="interactiveMargin"
            :current-sale-price="currentSalePrice"
            show-apply-button
            apply-button-label="Utilizar precio sugerido"
            @update:target-margin="interactiveMargin = $event"
            @select-method="interactiveMethod = $event"
            @apply-price="handleApplyPrice"
          />
          <div v-else class="bg-white rounded-3xl p-8 border border-dashed border-stone-300 text-center space-y-2">
            <p class="font-serif text-base font-bold text-brand-chocolate">Sin costos configurados</p>
            <p class="text-xs text-stone-500 leading-relaxed">
              Asocia una receta existente o crea una nueva para calcular el costo real, margen y precio sugerido de este producto.
            </p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
