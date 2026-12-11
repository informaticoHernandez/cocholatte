<script setup lang="ts">
import { computed } from 'vue';
import { AlertTriangle, CheckCircle2, Info, Sparkles, TrendingDown } from 'lucide-vue-next';
import type { PricingComparison, PricingMethod, RecipeCostBreakdown } from '~/types';
import { formatCLP } from '~/utils/currency';
import { formatPercentage, formatSignedCLP } from '~/utils/units';
import { calculateMarginPercentage, evaluateProfitabilityStatus } from '~/utils/costCalculator';
import BaseButton from '~/components/base/BaseButton.vue';
import BaseBadge from '~/components/base/BaseBadge.vue';

interface Props {
  breakdown: RecipeCostBreakdown;
  pricing: PricingComparison;
  targetMargin: number;
  currentSalePrice?: number | null;
  showApplyButton?: boolean;
  applyButtonLabel?: string;
  compact?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  currentSalePrice: null,
  showApplyButton: false,
  applyButtonLabel: 'Utilizar precio sugerido',
  compact: false,
});

const emit = defineEmits<{
  (e: 'update:targetMargin', value: number): void;
  (e: 'select-method', method: PricingMethod): void;
  (e: 'apply-price', price: number): void;
}>();

const currentProfit = computed(() => {
  if (props.currentSalePrice === null || props.currentSalePrice === undefined) return null;
  return props.currentSalePrice - props.breakdown.presentationTotalCost;
});

const currentMargin = computed(() => {
  if (props.currentSalePrice === null || props.currentSalePrice === undefined || props.currentSalePrice <= 0) return null;
  return calculateMarginPercentage(props.currentSalePrice, props.breakdown.presentationTotalCost);
});

const statusInfo = computed(() => {
  if (props.currentSalePrice === null || props.currentSalePrice === undefined) return null;
  return evaluateProfitabilityStatus(
    props.currentSalePrice,
    props.breakdown.presentationTotalCost,
    props.targetMargin,
    props.breakdown.isComplete
  );
});

const statusBadgeVariant = computed(() => {
  switch (statusInfo.value?.status) {
    case 'target_met': return 'success' as const;
    case 'below_target': return 'warning' as const;
    case 'loss': return 'danger' as const;
    default: return 'neutral' as const;
  }
});

const onMarginInput = (val: string | number) => {
  const num = Number(val);
  if (!Number.isFinite(num)) return;
  emit('update:targetMargin', Math.min(95, Math.max(0, num)));
};
</script>

<template>
  <div class="bg-white rounded-3xl border border-brand-pink-pastel/80 shadow-card p-5 sm:p-6 space-y-5 text-left">
    <!-- Encabezado -->
    <div class="flex items-center justify-between gap-2 pb-3 border-b border-stone-100">
      <div>
        <h3 class="font-serif text-lg font-bold text-brand-chocolate">Resumen de costos y precio</h3>
        <p class="text-[11px] text-stone-500">
          Cálculo estimado en tiempo real por presentación
        </p>
      </div>
      <BaseBadge v-if="statusInfo" :variant="statusBadgeVariant" size="sm">
        {{ statusInfo.label }}
      </BaseBadge>
    </div>

    <!-- Desglose de Costos -->
    <div class="space-y-2 text-xs">
      <div class="flex items-center justify-between text-stone-600">
        <span>Materias primas (lote)</span>
        <span class="font-medium text-brand-chocolate">{{ formatCLP(breakdown.ingredientsCost) }}</span>
      </div>
      <div class="flex items-center justify-between text-stone-600">
        <span>Merma ({{ formatPercentage(breakdown.wastePercentage, 1) }})</span>
        <span class="font-medium text-brand-chocolate">{{ formatCLP(breakdown.wasteCost) }}</span>
      </div>
      <div class="flex items-center justify-between text-stone-600">
        <span>Mano de obra ({{ breakdown.activeWorkMinutes }} min)</span>
        <span class="font-medium text-brand-chocolate">{{ formatCLP(breakdown.laborCost) }}</span>
      </div>
      <div class="flex items-center justify-between text-stone-600">
        <span>Electricidad y gas</span>
        <span v-if="breakdown.energyRecorded" class="font-medium text-brand-chocolate">
          {{ formatCLP(breakdown.energyCost) }}
        </span>
        <span v-else class="text-amber-600 font-medium italic">No registrado</span>
      </div>
      <div v-if="breakdown.batchAdditionalCosts > 0" class="flex items-center justify-between text-stone-600">
        <span>Otros costos de preparación</span>
        <span class="font-medium text-brand-chocolate">{{ formatCLP(breakdown.batchAdditionalCosts) }}</span>
      </div>

      <div class="pt-2 mt-2 border-t border-stone-100 flex items-center justify-between text-stone-700 font-medium">
        <span>Costo total preparación ({{ breakdown.yieldQuantity }} un)</span>
        <span>{{ formatCLP(breakdown.totalBatchCost) }}</span>
      </div>
      <div class="flex items-center justify-between text-stone-600">
        <span>Costo unitario elaborado</span>
        <span class="font-medium text-brand-chocolate">{{ formatCLP(breakdown.unitElaborationCost) }}</span>
      </div>

      <div class="flex items-center justify-between text-stone-600">
        <span>Empaque por presentación</span>
        <span v-if="breakdown.packagingRecorded" class="font-medium text-brand-chocolate">
          {{ formatCLP(breakdown.directPackagingCost) }}
        </span>
        <span v-else class="text-amber-600 font-medium italic">No registrado</span>
      </div>
      <div v-if="breakdown.presentationAdditionalCosts > 0" class="flex items-center justify-between text-stone-600">
        <span>Otros costos por presentación</span>
        <span class="font-medium text-brand-chocolate">{{ formatCLP(breakdown.presentationAdditionalCosts) }}</span>
      </div>

      <div class="pt-2.5 mt-2 border-t border-brand-pink-pastel/60 flex items-center justify-between">
        <span class="font-semibold text-brand-chocolate text-sm">
          Costo total estimado
          <span v-if="breakdown.portionQuantity !== 1" class="text-[11px] font-normal text-stone-500">
            ({{ breakdown.portionQuantity }} un)
          </span>
        </span>
        <span class="font-serif text-xl font-bold text-brand-chocolate">
          {{ formatCLP(breakdown.presentationTotalCost) }}
        </span>
      </div>
    </div>

    <!-- Advertencias -->
    <div v-if="breakdown.warnings.length > 0" class="rounded-2xl bg-amber-50 border border-amber-200 p-3 space-y-1">
      <div v-for="(warn, idx) in breakdown.warnings" :key="idx" class="flex items-start gap-2 text-[11px] text-amber-800">
        <AlertTriangle :size="13" class="text-amber-600 shrink-0 mt-0.5" />
        <span>{{ warn }}</span>
      </div>
    </div>

    <!-- Control Interactivo de Margen -->
    <div class="rounded-2xl bg-brand-vanilla/70 border border-brand-pink-pastel/70 p-4 space-y-3">
      <div class="flex items-center justify-between gap-2">
        <label class="text-xs font-semibold text-brand-chocolate uppercase tracking-wider">
          Margen deseado sobre venta
        </label>
        <div class="flex items-center gap-1">
          <input
            type="number"
            :value="targetMargin"
            min="0"
            max="95"
            step="1"
            @input="onMarginInput(($event.target as HTMLInputElement).value)"
            class="w-16 rounded-xl border border-stone-200 bg-white px-2 py-1 text-right text-xs font-bold text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-pink"
          />
          <span class="text-xs font-semibold text-stone-500">%</span>
        </div>
      </div>

      <input
        type="range"
        :value="targetMargin"
        min="5"
        max="80"
        step="1"
        @input="onMarginInput(($event.target as HTMLInputElement).value)"
        class="w-full accent-brand-pink cursor-pointer"
      />
      <p class="text-[11px] text-stone-500 font-light">
        El margen representa qué porcentaje del precio final queda como ganancia estimada (no es lo mismo que recargo).
      </p>
    </div>

    <!-- Comparación de 3 Métodos -->
    <div class="space-y-2">
      <p class="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
        Comparación de métodos de precio
      </p>

      <!-- Método 1: Margen -->
      <button
        type="button"
        @click="emit('select-method', 'margin')"
        class="w-full rounded-2xl border p-3 text-left transition-all"
        :class="pricing.selectedMethod === 'margin' ? 'border-brand-pink bg-brand-pink-pastel/25 ring-1 ring-brand-pink' : 'border-stone-200 hover:border-brand-pink-pastel'"
      >
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-brand-chocolate">
            1. Margen sobre venta ({{ formatPercentage(pricing.marginMethod.targetMargin, 0) }})
          </span>
          <span class="font-serif text-base font-bold text-brand-pink-dark">
            {{ formatCLP(pricing.marginMethod.suggestedPrice) }}
          </span>
        </div>
        <div class="flex items-center justify-between text-[11px] text-stone-500 mt-1">
          <span>Margen efectivo: {{ formatPercentage(pricing.marginMethod.effectiveMargin) }}</span>
          <span>Ganancia est.: {{ formatSignedCLP(pricing.marginMethod.estimatedProfit) }}</span>
        </div>
      </button>

      <!-- Método 2: Recargo -->
      <button
        type="button"
        @click="emit('select-method', 'markup')"
        class="w-full rounded-2xl border p-3 text-left transition-all"
        :class="pricing.selectedMethod === 'markup' ? 'border-brand-pink bg-brand-pink-pastel/25 ring-1 ring-brand-pink' : 'border-stone-200 hover:border-brand-pink-pastel'"
      >
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-brand-chocolate">
            2. Recargo sobre costo (+{{ formatPercentage(pricing.markupMethod.markupPercentage, 0) }})
          </span>
          <span class="font-serif text-base font-bold text-brand-chocolate">
            {{ formatCLP(pricing.markupMethod.suggestedPrice) }}
          </span>
        </div>
        <div class="flex items-center justify-between text-[11px] text-stone-500 mt-1">
          <span>Margen real equiv.: {{ formatPercentage(pricing.markupMethod.effectiveMargin) }}</span>
          <span>Ganancia est.: {{ formatSignedCLP(pricing.markupMethod.estimatedProfit) }}</span>
        </div>
      </button>

      <!-- Método 3: Multiplicador -->
      <button
        type="button"
        @click="emit('select-method', 'multiplier')"
        class="w-full rounded-2xl border p-3 text-left transition-all"
        :class="pricing.selectedMethod === 'multiplier' ? 'border-brand-pink bg-brand-pink-pastel/25 ring-1 ring-brand-pink' : 'border-stone-200 hover:border-brand-pink-pastel'"
      >
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-brand-chocolate">
            3. Multiplicador ingredientes (×{{ pricing.multiplierMethod.multiplier }})
          </span>
          <span class="font-serif text-base font-bold text-brand-chocolate">
            {{ formatCLP(pricing.multiplierMethod.suggestedPrice) }}
          </span>
        </div>
        <div class="flex items-center justify-between text-[11px] mt-1" :class="pricing.multiplierMethod.coversFullCost ? 'text-stone-500' : 'text-rose-600 font-medium'">
          <span v-if="!pricing.multiplierMethod.coversFullCost">No cubre el costo completo</span>
          <span v-else>Margen real: {{ formatPercentage(pricing.multiplierMethod.effectiveMargin) }}</span>
          <span>Ganancia est.: {{ formatSignedCLP(pricing.multiplierMethod.estimatedProfit) }}</span>
        </div>
      </button>
    </div>

    <!-- Precio Sugerido Destacado + Comparativa con Precio Actual -->
    <div class="rounded-2xl bg-brand-chocolate text-brand-vanilla p-4 space-y-2.5">
      <div class="flex items-center justify-between">
        <span class="text-xs uppercase tracking-wider text-brand-pink-light font-semibold">Precio sugerido</span>
        <span class="font-serif text-2xl font-bold text-white">{{ formatCLP(pricing.recommendedPrice) }}</span>
      </div>

      <div v-if="currentSalePrice !== null && currentSalePrice !== undefined" class="pt-2 border-t border-white/15 space-y-1 text-xs">
        <div class="flex items-center justify-between">
          <span class="text-brand-vanilla/80">Precio de venta actual</span>
          <span class="font-semibold text-white">{{ formatCLP(currentSalePrice) }}</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-brand-vanilla/80">Ganancia estimada actual</span>
          <span
            class="font-semibold inline-flex items-center gap-1"
            :class="(currentProfit ?? 0) < 0 ? 'text-rose-300' : 'text-emerald-300'"
          >
            <TrendingDown v-if="(currentProfit ?? 0) < 0" :size="13" />
            <CheckCircle2 v-else :size="13" />
            {{ formatSignedCLP(currentProfit) }} ({{ formatPercentage(currentMargin) }})
          </span>
        </div>
      </div>

      <BaseButton
        v-if="showApplyButton && pricing.recommendedPrice > 0"
        variant="primary"
        size="sm"
        block
        @click="emit('apply-price', pricing.recommendedPrice)"
        class="mt-2 inline-flex items-center justify-center gap-1.5"
      >
        <Sparkles :size="14" />
        <span>{{ applyButtonLabel }} ({{ formatCLP(pricing.recommendedPrice) }})</span>
      </BaseButton>
    </div>

    <!-- Aclaración -->
    <p class="text-[11px] text-stone-400 leading-relaxed flex items-start gap-1.5">
      <Info :size="13" class="shrink-0 mt-0.5" />
      <span>
        Rentabilidad estimada según los costos registrados. Contempla impuestos, comisiones y gastos fijos antes de
        publicar el precio final.
      </span>
    </p>
  </div>
</template>
