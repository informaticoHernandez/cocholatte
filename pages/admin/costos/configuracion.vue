<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Calculator, Info, Save } from 'lucide-vue-next';
import type { PricingMethod, RoundingRule } from '~/types';
import { useCostSettings } from '~/composables/useCostSettings';
import { useToast } from '~/composables/useToast';
import BaseInput from '~/components/base/BaseInput.vue';
import BaseSelect from '~/components/base/BaseSelect.vue';
import BaseButton from '~/components/base/BaseButton.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const { settings, fetchCostSettings, updateCostSettings } = useCostSettings();
const toast = useToast();

const isSaving = ref(false);
const form = ref({
  default_hourly_labor_rate: 4000,
  default_target_margin: 30,
  default_waste_percentage: 5,
  default_energy_cost: 0,
  default_pricing_method: 'margin' as PricingMethod,
  default_pricing_multiplier: 3,
  default_rounding_rule: 500 as RoundingRule,
});

const pricingMethodOptions = [
  { label: 'Costo completo y margen de ganancia (Recomendado)', value: 'margin' },
  { label: 'Recargo sobre el costo', value: 'markup' },
  { label: 'Multiplicador de ingredientes (Referencia rápida)', value: 'multiplier' },
];

const roundingOptions = [
  { label: 'Sin redondeo adicional (pesos enteros)', value: 1 },
  { label: 'Múltiplos de $100 hacia arriba', value: 100 },
  { label: 'Múltiplos de $500 hacia arriba', value: 500 },
  { label: 'Múltiplos de $1.000 hacia arriba', value: 1000 },
];

onMounted(async () => {
  await fetchCostSettings();
  form.value = {
    default_hourly_labor_rate: settings.value.default_hourly_labor_rate,
    default_target_margin: settings.value.default_target_margin,
    default_waste_percentage: settings.value.default_waste_percentage,
    default_energy_cost: settings.value.default_energy_cost,
    default_pricing_method: settings.value.default_pricing_method,
    default_pricing_multiplier: settings.value.default_pricing_multiplier,
    default_rounding_rule: settings.value.default_rounding_rule,
  };
});

const handleSave = async () => {
  if (form.value.default_target_margin < 0 || form.value.default_target_margin >= 100) {
    toast.error('El margen objetivo debe estar entre 0% y menos de 100%.');
    return;
  }
  if (form.value.default_waste_percentage < 0 || form.value.default_waste_percentage >= 100) {
    toast.error('El porcentaje de merma debe estar entre 0% y menos de 100%.');
    return;
  }

  isSaving.value = true;
  const res = await updateCostSettings({
    ...form.value,
    default_rounding_rule: Number(form.value.default_rounding_rule) as RoundingRule,
  });

  if (res.success) {
    toast.success('Configuración de costos guardada correctamente.');
  } else {
    toast.error(res.error || 'No se pudo guardar la configuración.');
  }
  isSaving.value = false;
};
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-6 text-left">
    <!-- Encabezado -->
    <div>
      <div class="flex items-center gap-2.5">
        <div class="w-10 h-10 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center">
          <Calculator :size="20" :stroke-width="1.8" />
        </div>
        <div>
          <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
            Configuración de costos
          </h1>
          <p class="text-xs sm:text-sm text-stone-500">
            Valores predeterminados para el cálculo de recetas y precios sugeridos
          </p>
        </div>
      </div>
    </div>

    <!-- Nota de valores referenciales -->
    <div class="rounded-3xl bg-brand-pink-pastel/40 border border-brand-pink-pastel p-4 sm:p-5 flex items-start gap-3">
      <Info :size="18" class="text-brand-pink-dark shrink-0 mt-0.5" />
      <div class="text-xs text-stone-700 leading-relaxed space-y-1">
        <p class="font-semibold text-brand-chocolate">Ajusta estos valores a la realidad de tu emprendimiento</p>
        <p>
          Los valores iniciales son solo una referencia configurable y no constituyen estándares obligatorios. Puedes
          sobrescribir cualquiera de estos parámetros de forma individual dentro de cada receta.
        </p>
      </div>
    </div>

    <!-- Formulario -->
    <form @submit.prevent="handleSave" class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <BaseInput
          v-model="form.default_hourly_labor_rate"
          type="number"
          label="Valor hora de trabajo (CLP)"
          placeholder="4000"
          hint="Monto estimado por cada hora de trabajo activo en cocina."
          required
        />

        <BaseInput
          v-model="form.default_target_margin"
          type="number"
          label="Margen de ganancia objetivo (%)"
          placeholder="30"
          hint="Porcentaje de ganancia sobre el precio final de venta (entre 0 y 99)."
          required
        />

        <BaseInput
          v-model="form.default_waste_percentage"
          type="number"
          label="Porcentaje de merma predeterminado (%)"
          placeholder="5"
          hint="Desperdicio esperado de ingredientes durante la preparación."
          required
        />

        <BaseInput
          v-model="form.default_energy_cost"
          type="number"
          label="Electricidad y gas por preparación (CLP)"
          placeholder="0"
          hint="Monto estimado de horno, gas y luz por lote (puede ser $0 o ajustarse por receta)."
        />

        <BaseSelect
          v-model="form.default_pricing_method"
          label="Método predeterminado de cálculo"
          :options="pricingMethodOptions"
        />

        <BaseInput
          v-model="form.default_pricing_multiplier"
          type="number"
          label="Multiplicador de ingredientes"
          placeholder="3"
          hint="Referencia rápida sobre costo de ingredientes (ej. 2.5, 3, 3.5)."
        />
      </div>

      <div class="pt-4 border-t border-stone-100">
        <BaseSelect
          v-model="form.default_rounding_rule"
          label="Regla de redondeo comercial hacia arriba"
          :options="roundingOptions"
        />
        <p class="mt-1.5 text-xs text-stone-500">
          Aplica únicamente al precio sugerido; nunca modifica automáticamente tus precios publicados en el catálogo.
        </p>
      </div>

      <!-- Aclaración sobre impuestos y gastos no registrados -->
      <div class="rounded-2xl bg-stone-50 border border-stone-200 p-4 text-xs text-stone-600 leading-relaxed">
        <strong class="text-brand-chocolate">Nota sobre rentabilidad estimada:</strong>
        Los cálculos consideran únicamente los costos registrados en el sistema. Impuestos (como IVA, si corresponde),
        comisiones de medios de pago, despachos y otros gastos fijos deben contemplarse antes de definir el precio
        definitivo de venta.
      </div>

      <div class="flex justify-end pt-2">
        <BaseButton type="submit" variant="primary" size="md" :loading="isSaving" class="inline-flex items-center gap-2">
          <Save :size="16" />
          <span>Guardar configuración</span>
        </BaseButton>
      </div>
    </form>
  </div>
</template>
