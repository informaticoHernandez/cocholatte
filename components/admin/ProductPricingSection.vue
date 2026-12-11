<script setup lang="ts">
import { computed } from 'vue';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  ExternalLink,
  RefreshCw,
  Sparkles,
} from 'lucide-vue-next';
import type { CostSettings, PricingMode, ProductRecipeAssignment, Recipe, RoundingRule } from '~/types';
import { formatCLP } from '~/utils/currency';
import { formatPercentage, formatSignedCLP } from '~/utils/units';
import { calculatePricingComparison, calculateRecipeBreakdown } from '~/utils/costCalculator';
import BaseInput from '~/components/base/BaseInput.vue';
import BaseSwitch from '~/components/base/BaseSwitch.vue';
import BaseButton from '~/components/base/BaseButton.vue';
import BaseBadge from '~/components/base/BaseBadge.vue';

interface Props {
  price: number;
  originalPrice?: number | null;
  pricingMode: PricingMode;
  autoUpdatePrice: boolean;
  recipeId: string;
  recipes: Recipe[];
  settings: CostSettings;
  assignment?: Partial<ProductRecipeAssignment> | null;
  error?: string;
  label?: string;
}

const props = withDefaults(defineProps<Props>(), {
  originalPrice: null,
  assignment: null,
  error: '',
  label: 'Precio de venta',
});

const emit = defineEmits<{
  (e: 'update:price', value: number): void;
  (e: 'update:pricingMode', value: PricingMode): void;
  (e: 'update:autoUpdatePrice', value: boolean): void;
  (e: 'update:recipeId', value: string): void;
}>();

const selectedRecipe = computed<Recipe | null>(() => {
  if (!props.recipeId) return null;
  return props.recipes.find((r) => r.id === props.recipeId) || null;
});

const breakdown = computed(() => {
  if (!selectedRecipe.value) return null;
  return calculateRecipeBreakdown(selectedRecipe.value, props.settings, props.assignment);
});

const pricing = computed(() => {
  if (!breakdown.value || !selectedRecipe.value) return null;
  return calculatePricingComparison(
    breakdown.value.presentationTotalCost,
    breakdown.value.presentationIngredientsCost,
    {
      targetMargin: selectedRecipe.value.target_margin,
      multiplier: selectedRecipe.value.pricing_multiplier,
      roundingRule: (selectedRecipe.value.rounding_rule || props.settings.default_rounding_rule) as RoundingRule,
      selectedMethod: selectedRecipe.value.pricing_method || props.settings.default_pricing_method,
    },
    props.settings
  );
});

const methodLabel = computed(() => {
  const m = pricing.value?.selectedMethod;
  if (m === 'markup') return 'Recargo sobre costo';
  if (m === 'multiplier') return 'Multiplicador de ingredientes';
  return 'Margen sobre venta';
});

const suggestedPrice = computed(() => pricing.value?.recommendedPrice ?? 0);
const hasValidSuggested = computed(() => !!selectedRecipe.value && !!breakdown.value && breakdown.value.presentationTotalCost > 0 && suggestedPrice.value > 0);
const priceDiffers = computed(() => hasValidSuggested.value && Number(props.price) !== suggestedPrice.value);

const referenceOriginalPrice = computed(() => {
  return props.originalPrice !== null && props.originalPrice !== undefined ? props.originalPrice : props.price;
});

const handleApplySuggested = () => {
  if (!hasValidSuggested.value) return;
  emit('update:price', suggestedPrice.value);
};

const onModeChange = (mode: PricingMode) => {
  emit('update:pricingMode', mode);
  if (mode === 'manual') {
    emit('update:autoUpdatePrice', false);
  }
};
</script>

<template>
  <div class="rounded-3xl border border-brand-pink-pastel/80 bg-brand-vanilla/40 p-5 space-y-4 text-left">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
      <div>
        <h3 class="font-serif text-lg font-bold text-brand-chocolate">{{ label }}</h3>
        <p class="text-xs text-stone-500">
          Elige si estableces el precio manualmente o calculado desde una receta.
        </p>
      </div>

      <!-- Selector de modalidad -->
      <div class="inline-flex rounded-2xl bg-white p-1 border border-stone-200 self-start">
        <button
          type="button"
          @click="onModeChange('manual')"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all"
          :class="pricingMode === 'manual' ? 'bg-brand-pink text-white shadow-xs' : 'text-stone-600 hover:text-brand-chocolate'"
        >
          Precio manual
        </button>
        <button
          type="button"
          @click="onModeChange('recipe')"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all"
          :class="pricingMode === 'recipe' ? 'bg-brand-pink text-white shadow-xs' : 'text-stone-600 hover:text-brand-chocolate'"
        >
          Precio por receta
        </button>
      </div>
    </div>

    <!-- Modalidad 1: Precio Manual -->
    <div v-if="pricingMode === 'manual'" class="space-y-3">
      <BaseInput
        :model-value="price"
        @update:model-value="emit('update:price', Number($event) || 0)"
        type="number"
        label="Precio en Pesos Chilenos (CLP)"
        placeholder="24990"
        required
        hint="Ingresa solo números enteros sin puntos ni comas."
        :error="error"
      />

      <div
        v-if="selectedRecipe && hasValidSuggested && priceDiffers"
        class="rounded-2xl bg-white border border-stone-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
      >
        <span class="text-stone-600">
          Receta asociada <strong>{{ selectedRecipe.name }}</strong> sugiere
          <strong class="text-brand-pink-dark">{{ formatCLP(suggestedPrice) }}</strong>.
        </span>
        <BaseButton type="button" variant="outline" size="sm" @click="handleApplySuggested" class="inline-flex items-center gap-1 shrink-0">
          <Sparkles :size="13" />
          <span>Aplicar precio sugerido</span>
        </BaseButton>
      </div>
    </div>

    <!-- Modalidad 2: Precio Calculado por Receta -->
    <div v-else class="space-y-4">
      <div class="space-y-1.5">
        <div class="flex items-center justify-between">
          <label class="block text-xs font-semibold text-brand-chocolate uppercase tracking-wider">
            Receta asociada <span class="text-brand-pink">*</span>
          </label>
          <NuxtLink
            v-if="selectedRecipe"
            :to="`/admin/costos/recetas/${selectedRecipe.id}`"
            class="inline-flex items-center gap-1 text-xs font-semibold text-brand-pink hover:underline"
          >
            <span>Editar receta</span>
            <ExternalLink :size="12" />
          </NuxtLink>
        </div>

        <select
          :value="recipeId"
          @change="emit('update:recipeId', ($event.target as HTMLSelectElement).value)"
          class="block w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-pink"
        >
          <option value="">— Selecciona una receta —</option>
          <option v-for="r in recipes" :key="r.id" :value="r.id">
            {{ r.name }} (rinde {{ r.yield_quantity }} {{ r.yield_unit }})
          </option>
        </select>
      </div>

      <!-- Sin receta seleccionada -->
      <div v-if="!selectedRecipe" class="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-800 flex items-start gap-2">
        <BookOpen :size="15" class="text-amber-600 shrink-0 mt-0.5" />
        <span>Selecciona una receta válida para calcular el precio de venta, o cambia a modalidad "Precio manual".</span>
      </div>

      <!-- Con receta seleccionada -->
      <template v-else-if="breakdown && pricing">
        <!-- Advertencia si la receta es inválida / sin costo calculable -->
        <div
          v-if="!hasValidSuggested"
          class="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-800 flex items-start gap-2"
        >
          <AlertTriangle :size="15" class="text-rose-600 shrink-0 mt-0.5" />
          <span>
            La receta seleccionada no tiene ingredientes o un costo calculable válido. Se conservará el último precio válido ({{ formatCLP(price) }}) hasta que completes la receta.
          </span>
        </div>

        <!-- Resumen de costos y precio sugerido -->
        <div v-else class="rounded-2xl bg-white border border-stone-200 p-4 space-y-3">
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span class="text-stone-400 block">Materias primas</span>
              <span class="font-semibold text-brand-chocolate">{{ formatCLP(breakdown.presentationIngredientsCost) }}</span>
            </div>
            <div>
              <span class="text-stone-400 block">Costo elaboración</span>
              <span class="font-semibold text-brand-chocolate">{{ formatCLP(breakdown.presentationTotalCost) }}</span>
            </div>
            <div>
              <span class="text-stone-400 block">Método</span>
              <span class="font-semibold text-brand-chocolate">{{ methodLabel }}</span>
            </div>
            <div>
              <span class="text-stone-400 block">Margen objetivo</span>
              <span class="font-semibold text-brand-chocolate">{{ formatPercentage(pricing.marginMethod.targetMargin, 0) }}</span>
            </div>
          </div>

          <div class="pt-3 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <div class="text-xs">
              <span class="text-stone-400 block">Precio actual → Nuevo precio</span>
              <div class="flex items-center gap-1.5 mt-0.5">
                <span class="text-stone-500 font-medium" :class="{ 'line-through': referenceOriginalPrice !== suggestedPrice }">
                  {{ formatCLP(referenceOriginalPrice) }}
                </span>
                <ArrowRight :size="12" class="text-stone-400" />
                <span class="font-serif text-lg font-bold text-brand-pink-dark">
                  {{ formatCLP(suggestedPrice) }}
                </span>
              </div>
            </div>

            <div class="text-xs">
              <span class="text-stone-400 block">Ganancia est. / Margen efectivo</span>
              <span class="font-semibold text-emerald-700">
                {{ formatSignedCLP(pricing.recommendedEstimatedProfit) }} ({{ formatPercentage(pricing.recommendedEffectiveMargin) }})
              </span>
            </div>

            <div class="flex sm:justify-end">
              <BaseButton
                type="button"
                variant="outline"
                size="sm"
                @click="handleApplySuggested"
                :disabled="!priceDiffers"
                class="inline-flex items-center gap-1.5"
              >
                <Sparkles :size="14" />
                <span>{{ priceDiffers ? 'Aplicar precio sugerido' : 'Precio aplicado' }}</span>
              </BaseButton>
            </div>
          </div>

          <!-- Advertencia si auto-actualización está apagada y hay diferencia -->
          <div
            v-if="!autoUpdatePrice && priceDiffers"
            class="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] text-amber-800 flex items-center gap-2"
          >
            <AlertTriangle :size="14" class="text-amber-600 shrink-0" />
            <span>
              Al guardar el producto se publicará el precio calculado de <strong>{{ formatCLP(suggestedPrice) }}</strong>.
            </span>
          </div>
        </div>

        <!-- Interruptor de actualización automática opcional -->
        <div class="rounded-2xl bg-white border border-stone-200 p-4 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <BaseSwitch
              :model-value="autoUpdatePrice"
              @update:model-value="emit('update:autoUpdatePrice', $event)"
              label="Actualizar automáticamente el precio cuando cambien los costos de la receta"
            />
            <BaseBadge v-if="autoUpdatePrice" variant="pink" size="sm" class="shrink-0">
              <RefreshCw :size="11" />
              Auto
            </BaseBadge>
          </div>
          <p class="text-[11px] text-stone-500 leading-relaxed">
            {{
              autoUpdatePrice
                ? 'Activado: si cambia el precio de una materia prima, el rendimiento o el margen de la receta, el precio publicado en Supabase se actualizará automáticamente.'
                : 'Desactivado (recomendado si prefieres revisar cada cambio): los costos se recalculan pero el precio publicado permanece fijo hasta que lo apliques manualmente.'
            }}
          </p>
        </div>
      </template>
    </div>
  </div>
</template>
