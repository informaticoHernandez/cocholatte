<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { Plus, Trash2, Search, Info, Save, ChevronDown, Check } from 'lucide-vue-next';
import type {
  AdditionalCostScope,
  MeasurementUnit,
  PricingMethod,
  RawMaterial,
  Recipe,
  RoundingRule,
} from '~/types';
import type { RecipeFormPayload } from '~/composables/useRecipes';
import { useRawMaterials } from '~/composables/useRawMaterials';
import { useCostSettings } from '~/composables/useCostSettings';
import { useToast } from '~/composables/useToast';
import { formatCLP } from '~/utils/currency';
import {
  calculateBaseUnitCost,
  formatUnitCost,
  getBaseUnit,
  getCompatibleUnits,
  getUnitShortLabel,
  toBaseQuantity,
} from '~/utils/units';
import { calculatePricingComparison, calculateRecipeBreakdown } from '~/utils/costCalculator';
import BaseInput from '~/components/base/BaseInput.vue';
import BaseTextarea from '~/components/base/BaseTextarea.vue';
import BaseSelect from '~/components/base/BaseSelect.vue';
import BaseSwitch from '~/components/base/BaseSwitch.vue';
import BaseButton from '~/components/base/BaseButton.vue';
import CostCalculatorCard from '~/components/admin/CostCalculatorCard.vue';

interface Props {
  initialRecipe?: Recipe | null;
  isSubmitting?: boolean;
  submitLabel?: string;
}

const props = withDefaults(defineProps<Props>(), {
  initialRecipe: null,
  isSubmitting: false,
  submitLabel: 'Guardar receta',
});

const emit = defineEmits<{
  (e: 'submit', payload: RecipeFormPayload): void;
}>();

const { rawMaterials, fetchRawMaterials } = useRawMaterials();
const { settings, fetchCostSettings } = useCostSettings();
const toast = useToast();

interface EditableIngredient {
  raw_material_id: string;
  quantity: number;
  unit: MeasurementUnit;
}

interface EditableAdditionalCost {
  name: string;
  amount: number;
  cost_scope: AdditionalCostScope;
}

const name = ref('');
const description = ref('');
const yieldQuantity = ref(1);
const yieldUnit = ref('unidades');
const workHours = ref(0);
const workMinutes = ref(0);
const useDefaultLaborRate = ref(true);
const customHourlyLaborRate = ref(4000);

const hasEnergyCost = ref(false);
const energyCost = ref(0);

const hasPackagingCost = ref(false);
const packagingCost = ref(0);

const wastePercentage = ref(5);
const targetMargin = ref(30);
const pricingMethod = ref<PricingMethod>('margin');
const pricingMultiplier = ref(3);
const roundingRule = ref<RoundingRule>(500);
const notes = ref('');
const isActive = ref(true);

const ingredients = ref<EditableIngredient[]>([]);
const additionalCosts = ref<EditableAdditionalCost[]>([]);
const materialSearch = ref('');
const isDropdownOpen = ref(false);
const highlightedIndex = ref(-1);
const comboboxRef = ref<HTMLElement | null>(null);
const searchInputRef = ref<HTMLInputElement | null>(null);

const loadFromRecipe = (rec: Recipe) => {
  name.value = rec.name;
  description.value = rec.description || '';
  yieldQuantity.value = rec.yield_quantity || 1;
  yieldUnit.value = rec.yield_unit || 'unidades';

  const totalMin = rec.active_work_minutes || 0;
  workHours.value = Math.floor(totalMin / 60);
  workMinutes.value = totalMin % 60;

  if (rec.hourly_labor_rate !== null && rec.hourly_labor_rate !== undefined) {
    useDefaultLaborRate.value = false;
    customHourlyLaborRate.value = rec.hourly_labor_rate;
  } else {
    useDefaultLaborRate.value = true;
    customHourlyLaborRate.value = settings.value.default_hourly_labor_rate;
  }

  hasEnergyCost.value = rec.energy_cost !== null && rec.energy_cost !== undefined;
  energyCost.value = rec.energy_cost ?? 0;

  hasPackagingCost.value = rec.packaging_cost !== null && rec.packaging_cost !== undefined;
  packagingCost.value = rec.packaging_cost ?? 0;

  wastePercentage.value = rec.waste_percentage ?? settings.value.default_waste_percentage;
  targetMargin.value = rec.target_margin ?? settings.value.default_target_margin;
  pricingMethod.value = rec.pricing_method || settings.value.default_pricing_method;
  pricingMultiplier.value = rec.pricing_multiplier ?? settings.value.default_pricing_multiplier;
  roundingRule.value = (rec.rounding_rule || settings.value.default_rounding_rule) as RoundingRule;
  notes.value = rec.notes || '';
  isActive.value = rec.is_active !== false;

  ingredients.value = (rec.ingredients || []).map((i) => ({
    raw_material_id: i.raw_material_id,
    quantity: i.quantity,
    unit: i.unit,
  }));

  additionalCosts.value = (rec.additional_costs || []).map((c) => ({
    name: c.name,
    amount: c.amount,
    cost_scope: c.cost_scope,
  }));
};

onMounted(async () => {
  await Promise.all([fetchRawMaterials(true), fetchCostSettings()]);
  if (props.initialRecipe) {
    loadFromRecipe(props.initialRecipe);
  } else {
    customHourlyLaborRate.value = settings.value.default_hourly_labor_rate;
    wastePercentage.value = settings.value.default_waste_percentage;
    targetMargin.value = settings.value.default_target_margin;
    pricingMethod.value = settings.value.default_pricing_method;
    pricingMultiplier.value = settings.value.default_pricing_multiplier;
    roundingRule.value = settings.value.default_rounding_rule;
    if (settings.value.default_energy_cost > 0) {
      hasEnergyCost.value = true;
      energyCost.value = settings.value.default_energy_cost;
    }
  }
});

watch(
  () => props.initialRecipe,
  (rec) => {
    if (rec) loadFromRecipe(rec);
  }
);

const materialsById = computed(() => {
  const map: Record<string, RawMaterial> = {};
  rawMaterials.value.forEach((m) => {
    map[m.id] = m;
  });
  return map;
});

const normalizeText = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const addedMaterialIds = computed(() => new Set(ingredients.value.map((i) => i.raw_material_id)));

const searchableMaterials = computed(() => {
  const q = normalizeText(materialSearch.value.trim());
  return rawMaterials.value
    .filter((m) => m.is_active)
    .filter((m) => !q || normalizeText(m.name).includes(q))
    .sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
});

const openDropdown = () => {
  isDropdownOpen.value = true;
};

const toggleDropdown = () => {
  isDropdownOpen.value = !isDropdownOpen.value;
  if (isDropdownOpen.value) {
    searchInputRef.value?.focus();
  }
};

const closeDropdown = () => {
  isDropdownOpen.value = false;
  highlightedIndex.value = -1;
};

const handleClickOutside = (event: MouseEvent) => {
  if (comboboxRef.value && !comboboxRef.value.contains(event.target as Node)) {
    closeDropdown();
  }
};

const handleComboboxKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    if (isDropdownOpen.value) {
      event.preventDefault();
      closeDropdown();
    }
    return;
  }

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    if (!isDropdownOpen.value) {
      openDropdown();
    }
    const list = searchableMaterials.value;
    if (list.length === 0) return;
    highlightedIndex.value = (highlightedIndex.value + 1) % list.length;
    return;
  }

  if (event.key === 'ArrowUp') {
    event.preventDefault();
    if (!isDropdownOpen.value) {
      openDropdown();
    }
    const list = searchableMaterials.value;
    if (list.length === 0) return;
    highlightedIndex.value = highlightedIndex.value <= 0 ? list.length - 1 : highlightedIndex.value - 1;
    return;
  }

  if (event.key === 'Enter' && isDropdownOpen.value && highlightedIndex.value >= 0) {
    event.preventDefault();
    const target = searchableMaterials.value[highlightedIndex.value];
    if (target && !addedMaterialIds.value.has(target.id)) {
      addIngredientFromMaterial(target);
    }
  }
};

watch(materialSearch, () => {
  highlightedIndex.value = -1;
});

onMounted(() => {
  if (typeof document !== 'undefined') {
    document.addEventListener('mousedown', handleClickOutside);
  }
});

onUnmounted(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('mousedown', handleClickOutside);
  }
});

const addIngredientFromMaterial = (mat: RawMaterial) => {
  if (addedMaterialIds.value.has(mat.id)) return;
  const defaultUnit: MeasurementUnit =
    mat.purchase_unit === 'kg' ? 'g' : mat.purchase_unit === 'L' ? 'ml' : mat.purchase_unit;

  ingredients.value.push({
    raw_material_id: mat.id,
    quantity: defaultUnit === 'unit' ? 1 : 100,
    unit: defaultUnit,
  });
  materialSearch.value = '';
  isDropdownOpen.value = true;
  highlightedIndex.value = -1;
  searchInputRef.value?.focus();
};

const removeIngredient = (idx: number) => {
  ingredients.value.splice(idx, 1);
};

const addAdditionalCost = () => {
  additionalCosts.value.push({
    name: '',
    amount: 0,
    cost_scope: 'batch',
  });
};

const removeAdditionalCost = (idx: number) => {
  additionalCosts.value.splice(idx, 1);
};

const getIngredientLineCost = (ing: EditableIngredient): number => {
  const mat = materialsById.value[ing.raw_material_id];
  if (!mat) return 0;
  const unitCost = calculateBaseUnitCost(mat.purchase_price, mat.purchase_quantity, mat.purchase_unit);
  return toBaseQuantity(ing.quantity, ing.unit) * unitCost;
};

const totalActiveMinutes = computed(() => {
  return Math.max(0, Math.round(Number(workHours.value || 0) * 60 + Number(workMinutes.value || 0)));
});

// Objeto Recipe virtual para alimentar el motor centralizado en tiempo real
const liveRecipe = computed<Recipe>(() => ({
  id: props.initialRecipe?.id || 'draft',
  name: name.value || 'Borrador',
  description: description.value || null,
  yield_quantity: Number(yieldQuantity.value) || 0,
  yield_unit: yieldUnit.value || 'unidades',
  active_work_minutes: totalActiveMinutes.value,
  hourly_labor_rate: useDefaultLaborRate.value ? null : Number(customHourlyLaborRate.value || 0),
  energy_cost: hasEnergyCost.value ? Number(energyCost.value || 0) : null,
  packaging_cost: hasPackagingCost.value ? Number(packagingCost.value || 0) : null,
  waste_percentage: Number(wastePercentage.value || 0),
  target_margin: Number(targetMargin.value || 0),
  pricing_method: pricingMethod.value,
  pricing_multiplier: Number(pricingMultiplier.value || 3),
  rounding_rule: Number(roundingRule.value || 500) as RoundingRule,
  notes: notes.value || null,
  is_active: isActive.value,
  created_at: '',
  updated_at: '',
  ingredients: ingredients.value.map((ing, idx) => ({
    id: `draft-${idx}`,
    recipe_id: 'draft',
    raw_material_id: ing.raw_material_id,
    quantity: Number(ing.quantity) || 0,
    unit: ing.unit,
    sort_order: idx,
    raw_material: materialsById.value[ing.raw_material_id],
  })),
  additional_costs: additionalCosts.value
    .filter((c) => c.name.trim() !== '')
    .map((c, idx) => ({
      id: `draft-c-${idx}`,
      recipe_id: 'draft',
      name: c.name,
      amount: Number(c.amount) || 0,
      cost_scope: c.cost_scope,
    })),
}));

const liveBreakdown = computed(() => calculateRecipeBreakdown(liveRecipe.value, settings.value));

const livePricing = computed(() =>
  calculatePricingComparison(
    liveBreakdown.value.presentationTotalCost,
    liveBreakdown.value.presentationIngredientsCost,
    {
      targetMargin: targetMargin.value,
      markupPercentage: targetMargin.value,
      multiplier: pricingMultiplier.value,
      roundingRule: Number(roundingRule.value) as RoundingRule,
      selectedMethod: pricingMethod.value,
    },
    settings.value
  )
);

const roundingOptions = [
  { label: 'Sin redondeo (pesos enteros)', value: 1 },
  { label: 'Múltiplos de $100', value: 100 },
  { label: 'Múltiplos de $500', value: 500 },
  { label: 'Múltiplos de $1.000', value: 1000 },
];

const handleSubmit = () => {
  if (!name.value.trim()) {
    toast.error('Ingresa un nombre para la receta.');
    return;
  }
  if (!yieldQuantity.value || Number(yieldQuantity.value) <= 0) {
    toast.error('El rendimiento debe ser mayor que cero.');
    return;
  }
  for (let i = 0; i < ingredients.value.length; i++) {
    const ing = ingredients.value[i];
    if (!ing || !ing.raw_material_id || !ing.quantity || Number(ing.quantity) <= 0) {
      toast.error(`Revisa la cantidad del ingrediente #${i + 1}.`);
      return;
    }
  }

  emit('submit', {
    name: name.value.trim(),
    description: description.value.trim() || null,
    yield_quantity: Number(yieldQuantity.value),
    yield_unit: yieldUnit.value.trim() || 'unidades',
    active_work_minutes: totalActiveMinutes.value,
    hourly_labor_rate: useDefaultLaborRate.value ? null : Number(customHourlyLaborRate.value || 0),
    energy_cost: hasEnergyCost.value ? Number(energyCost.value || 0) : null,
    packaging_cost: hasPackagingCost.value ? Number(packagingCost.value || 0) : null,
    waste_percentage: Number(wastePercentage.value || 0),
    target_margin: Number(targetMargin.value || 0),
    pricing_method: pricingMethod.value,
    pricing_multiplier: Number(pricingMultiplier.value || 3),
    rounding_rule: Number(roundingRule.value || 500) as RoundingRule,
    notes: notes.value.trim() || null,
    is_active: isActive.value,
    ingredients: ingredients.value.map((ing, idx) => ({
      raw_material_id: ing.raw_material_id,
      quantity: Number(ing.quantity),
      unit: ing.unit,
      sort_order: idx,
    })),
    additional_costs: additionalCosts.value
      .filter((c) => c.name.trim() !== '')
      .map((c) => ({
        name: c.name.trim(),
        amount: Math.max(0, Math.round(Number(c.amount || 0))),
        cost_scope: c.cost_scope,
      })),
  });
};
</script>

<template>
  <form @submit.prevent="handleSubmit" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
    <!-- Columna Principal: 5 Secciones -->
    <div class="lg:col-span-8 space-y-6">
      <!-- 1. Información general -->
      <section class="bg-white rounded-3xl p-6 border border-stone-200 shadow-card space-y-4">
        <h2 class="font-serif text-lg font-bold text-brand-chocolate">1. Información general</h2>
        <BaseInput v-model="name" label="Nombre de la receta" placeholder="Ej: Torta de chocolate 15 porciones" required />
        <BaseTextarea v-model="description" label="Descripción (opcional)" :rows="2" placeholder="Detalles clave de la preparación..." />
        <BaseSwitch v-model="isActive" label="Receta activa" />
      </section>

      <!-- 2. Ingredientes -->
      <section class="bg-white rounded-3xl p-6 border border-stone-200 shadow-card space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 class="font-serif text-lg font-bold text-brand-chocolate">2. Ingredientes</h2>
            <p class="text-xs text-stone-500">Busca materias primas registradas para agregarlas y calcular su costo.</p>
          </div>
          <NuxtLink to="/admin/costos/materias-primas" class="text-xs font-semibold text-brand-pink hover:underline">
            Administrar materias primas
          </NuxtLink>
        </div>

        <!-- Selector desplegable con búsqueda integrada (Combobox) -->
        <div ref="comboboxRef" class="relative" @keydown="handleComboboxKeydown">
          <div class="relative flex items-center">
            <Search :size="16" class="absolute left-3.5 text-stone-400 pointer-events-none" />
            <input
              ref="searchInputRef"
              v-model="materialSearch"
              type="text"
              role="combobox"
              :aria-expanded="isDropdownOpen"
              aria-autocomplete="list"
              placeholder="Seleccionar o buscar materia prima..."
              @focus="openDropdown"
              @click="openDropdown"
              class="w-full rounded-2xl border border-stone-200 bg-stone-50 pl-10 pr-10 py-2.5 text-sm text-brand-chocolate focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink transition-colors"
            />
            <button
              type="button"
              @click="toggleDropdown"
              class="absolute right-2 p-1.5 rounded-xl text-stone-400 hover:text-brand-chocolate hover:bg-stone-100 transition-colors"
              :aria-label="isDropdownOpen ? 'Cerrar listado de materias primas' : 'Abrir listado de materias primas'"
            >
              <ChevronDown
                :size="16"
                class="transition-transform duration-200"
                :class="{ 'rotate-180 text-brand-pink': isDropdownOpen }"
              />
            </button>
          </div>

          <div
            v-if="isDropdownOpen"
            role="listbox"
            class="absolute left-0 right-0 z-30 mt-1.5 rounded-2xl border border-brand-pink-pastel bg-white shadow-modal divide-y divide-stone-100 max-h-[300px] overflow-y-auto"
          >
            <div v-if="searchableMaterials.length === 0" class="p-4 text-xs text-stone-500 text-center">
              <span v-if="materialSearch.trim().length > 0">
                No se encontraron materias primas activas con "{{ materialSearch }}".
              </span>
              <span v-else>
                No hay materias primas activas registradas todavía.
              </span>
            </div>

            <button
              v-for="(mat, idx) in searchableMaterials"
              :key="mat.id"
              type="button"
              role="option"
              :aria-selected="addedMaterialIds.has(mat.id)"
              :disabled="addedMaterialIds.has(mat.id)"
              @click="addIngredientFromMaterial(mat)"
              class="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-xs transition-colors text-left"
              :class="[
                addedMaterialIds.has(mat.id)
                  ? 'bg-stone-50 text-stone-400 cursor-not-allowed opacity-70'
                  : idx === highlightedIndex
                  ? 'bg-brand-pink-pastel/40 text-brand-chocolate'
                  : 'hover:bg-brand-pink-pastel/30 text-brand-chocolate'
              ]"
            >
              <div class="min-w-0">
                <span class="font-semibold block truncate" :class="addedMaterialIds.has(mat.id) ? 'text-stone-500' : 'text-brand-chocolate'">
                  {{ mat.name }}
                </span>
                <span class="text-[11px] text-stone-400">
                  Unidad: {{ getUnitShortLabel(mat.purchase_unit) }}
                </span>
              </div>

              <div class="flex items-center gap-2.5 shrink-0">
                <span class="font-mono font-semibold" :class="addedMaterialIds.has(mat.id) ? 'text-stone-400' : 'text-brand-pink-dark'">
                  {{ formatUnitCost(calculateBaseUnitCost(mat.purchase_price, mat.purchase_quantity, mat.purchase_unit), getBaseUnit(mat.purchase_unit)) }}
                </span>
                <span
                  v-if="addedMaterialIds.has(mat.id)"
                  class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-50 text-emerald-600"
                  title="Ya agregada a la receta"
                >
                  <Check :size="14" :stroke-width="2.2" />
                </span>
                <span
                  v-else
                  class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-brand-pink-pastel/60 text-brand-pink"
                  title="Agregar ingrediente"
                >
                  <Plus :size="14" :stroke-width="2.2" />
                </span>
              </div>
            </button>
          </div>
        </div>

        <!-- Tabla de ingredientes agregados -->
        <div v-if="ingredients.length === 0" class="rounded-2xl border border-dashed border-stone-300 p-6 text-center text-xs text-stone-500">
          Todavía no has agregado ingredientes. Selecciona materias primas desde el listado superior.
        </div>

        <div v-else class="space-y-2.5">
          <div
            v-for="(ing, idx) in ingredients"
            :key="idx"
            class="rounded-2xl border border-stone-200 bg-stone-50/50 p-3 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
          >
            <div class="sm:col-span-4 min-w-0">
              <p class="text-sm font-semibold text-brand-chocolate truncate">
                {{ materialsById[ing.raw_material_id]?.name || 'Materia prima' }}
              </p>
              <p v-if="materialsById[ing.raw_material_id]" class="text-[11px] text-stone-400 font-mono">
                {{ formatUnitCost(calculateBaseUnitCost(materialsById[ing.raw_material_id]!.purchase_price, materialsById[ing.raw_material_id]!.purchase_quantity, materialsById[ing.raw_material_id]!.purchase_unit), getBaseUnit(materialsById[ing.raw_material_id]!.purchase_unit)) }}
              </p>
            </div>

            <div class="sm:col-span-3">
              <input
                v-model.number="ing.quantity"
                type="number"
                step="any"
                min="0.001"
                placeholder="Cantidad"
                class="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-pink"
              />
            </div>

            <div class="sm:col-span-2">
              <select
                v-model="ing.unit"
                class="w-full rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-sm text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-pink"
              >
                <option
                  v-for="u in (materialsById[ing.raw_material_id] ? getCompatibleUnits(materialsById[ing.raw_material_id]!.purchase_unit) : [])"
                  :key="u.unit"
                  :value="u.unit"
                >
                  {{ u.shortLabel }}
                </option>
              </select>
            </div>

            <div class="sm:col-span-2 text-right font-semibold text-sm text-brand-chocolate">
              {{ formatCLP(getIngredientLineCost(ing)) }}
            </div>

            <div class="sm:col-span-1 flex justify-end">
              <button
                type="button"
                @click="removeIngredient(idx)"
                class="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Quitar ingrediente"
              >
                <Trash2 :size="16" />
              </button>
            </div>
          </div>

          <div class="flex justify-between items-center pt-2 px-2 text-sm font-bold text-brand-chocolate">
            <span>Subtotal ingredientes</span>
            <span>{{ formatCLP(liveBreakdown.ingredientsCost) }}</span>
          </div>
        </div>
      </section>

      <!-- 3. Rendimiento -->
      <section class="bg-white rounded-3xl p-6 border border-stone-200 shadow-card space-y-4">
        <div>
          <h2 class="font-serif text-lg font-bold text-brand-chocolate">3. Rendimiento de la preparación</h2>
          <p class="text-xs text-stone-500 flex items-center gap-1.5 mt-0.5">
            <Info :size="13" class="text-brand-pink shrink-0" />
            <span>Indica cuántas unidades totales produce esta receta (ej. 1 torta, 12 brownies, 8 hogazas).</span>
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput v-model="yieldQuantity" type="number" label="Cantidad producida" placeholder="1" required />
          <BaseInput v-model="yieldUnit" label="Unidad de rendimiento" placeholder="Ej: brownies, hogazas, torta" required />
        </div>
      </section>

      <!-- 4. Mano de obra y otros costos -->
      <section class="bg-white rounded-3xl p-6 border border-stone-200 shadow-card space-y-5">
        <div>
          <h2 class="font-serif text-lg font-bold text-brand-chocolate">4. Mano de obra y otros costos</h2>
          <p class="text-xs text-stone-500 mt-0.5">
            Registra únicamente el tiempo de trabajo activo (amasado, decoración, armado), excluyendo tiempos de espera u horno sin intervención.
          </p>
        </div>

        <!-- Mano de obra -->
        <div class="rounded-2xl bg-stone-50 border border-stone-200 p-4 space-y-4">
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
            <BaseInput v-model="workHours" type="number" label="Horas activas" placeholder="0" />
            <BaseInput v-model="workMinutes" type="number" label="Minutos activos" placeholder="30" />
            <div class="col-span-2 sm:col-span-1 text-right pb-2">
              <span class="block text-[11px] text-stone-500">Mano de obra</span>
              <span class="font-serif text-lg font-bold text-brand-chocolate">{{ formatCLP(liveBreakdown.laborCost) }}</span>
            </div>
          </div>

          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-stone-200">
            <BaseSwitch
              v-model="useDefaultLaborRate"
              :label="`Usar valor hora general (${formatCLP(settings.default_hourly_labor_rate)}/h)`"
            />
            <div v-if="!useDefaultLaborRate" class="sm:w-48">
              <BaseInput v-model="customHourlyLaborRate" type="number" label="Valor hora receta (CLP)" />
            </div>
          </div>
        </div>

        <!-- Electricidad/gas, empaque y merma -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="rounded-2xl border border-stone-200 p-4 space-y-2.5">
            <BaseSwitch v-model="hasEnergyCost" label="Electricidad y gas" />
            <BaseInput
              v-if="hasEnergyCost"
              v-model="energyCost"
              type="number"
              placeholder="0"
              hint="Por preparación completa. Ingresa 0 si no aplica."
            />
            <p v-else class="text-[11px] text-amber-600 italic">No registrado todavía</p>
          </div>

          <div class="rounded-2xl border border-stone-200 p-4 space-y-2.5">
            <BaseSwitch v-model="hasPackagingCost" label="Empaque directo" />
            <BaseInput
              v-if="hasPackagingCost"
              v-model="packagingCost"
              type="number"
              placeholder="0"
              hint="Por presentación vendida (si no lo agregaste como ingrediente)."
            />
            <p v-else class="text-[11px] text-amber-600 italic">No registrado todavía</p>
          </div>

          <div class="rounded-2xl border border-stone-200 p-4 space-y-2">
            <BaseInput
              v-model="wastePercentage"
              type="number"
              label="Merma (%)"
              placeholder="5"
              hint="Desperdicio esperado sobre ingredientes."
            />
          </div>
        </div>

        <!-- Otros costos adicionales -->
        <div class="space-y-3 pt-2 border-t border-stone-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-brand-chocolate">Otros costos opcionales</p>
              <p class="text-[11px] text-stone-500">Etiquetas, papel mantequilla, bases de torta, decoración extra, etc.</p>
            </div>
            <BaseButton type="button" variant="outline" size="sm" @click="addAdditionalCost" class="inline-flex items-center gap-1">
              <Plus :size="14" />
              <span>Agregar costo</span>
            </BaseButton>
          </div>

          <div v-for="(c, idx) in additionalCosts" :key="idx" class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-stone-50 p-3 rounded-2xl border border-stone-200">
            <div class="sm:col-span-5">
              <input
                v-model="c.name"
                type="text"
                placeholder="Ej: Base de torta, etiqueta..."
                class="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-pink"
              />
            </div>
            <div class="sm:col-span-3">
              <input
                v-model.number="c.amount"
                type="number"
                min="0"
                placeholder="Monto CLP"
                class="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-pink"
              />
            </div>
            <div class="sm:col-span-3">
              <select
                v-model="c.cost_scope"
                class="w-full rounded-xl border border-stone-200 bg-white px-2.5 py-2 text-xs text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-pink"
              >
                <option value="batch">Toda la preparación</option>
                <option value="presentation">Por presentación</option>
              </select>
            </div>
            <div class="sm:col-span-1 flex justify-end">
              <button type="button" @click="removeAdditionalCost(idx)" class="p-1.5 text-stone-400 hover:text-rose-600">
                <Trash2 :size="16" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 5. Precio y rentabilidad -->
      <section class="bg-white rounded-3xl p-6 border border-stone-200 shadow-card space-y-4">
        <h2 class="font-serif text-lg font-bold text-brand-chocolate">5. Reglas de precio sugerido</h2>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BaseInput v-model="targetMargin" type="number" label="Margen objetivo (%)" />
          <BaseInput v-model="pricingMultiplier" type="number" label="Multiplicador ingredientes" />
          <BaseSelect v-model="roundingRule" label="Redondeo comercial" :options="roundingOptions" />
        </div>
        <BaseTextarea v-model="notes" label="Observaciones de la receta (opcional)" :rows="2" />

        <div class="flex justify-end gap-3 pt-4 border-t border-stone-100">
          <NuxtLink to="/admin/costos/recetas">
            <BaseButton type="button" variant="ghost">Cancelar</BaseButton>
          </NuxtLink>
          <BaseButton type="submit" variant="primary" :loading="isSubmitting" class="inline-flex items-center gap-2">
            <Save :size="16" />
            <span>{{ submitLabel }}</span>
          </BaseButton>
        </div>
      </section>
    </div>

    <!-- Columna Lateral Sticky en Desktop / Debajo en Móvil -->
    <div class="lg:col-span-4 lg:sticky lg:top-20">
      <CostCalculatorCard
        :breakdown="liveBreakdown"
        :pricing="livePricing"
        :target-margin="targetMargin"
        @update:target-margin="targetMargin = $event"
        @select-method="pricingMethod = $event"
      />
    </div>
  </form>
</template>
