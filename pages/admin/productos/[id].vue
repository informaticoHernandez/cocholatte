<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { Plus, Trash2 } from 'lucide-vue-next';
import { useProducts } from '~/composables/useProducts';
import { useCategories } from '~/composables/useCategories';
import { useRecipes } from '~/composables/useRecipes';
import { useCostSettings } from '~/composables/useCostSettings';
import { useToast } from '~/composables/useToast';
import { generateSlug } from '~/utils/slugify';
import type { PricingMode, ProductRecipeAssignment, RoundingRule } from '~/types';
import { calculatePricingComparison, calculateRecipeBreakdown } from '~/utils/costCalculator';
import BaseInput from '~/components/base/BaseInput.vue';
import BaseSelect from '~/components/base/BaseSelect.vue';
import BaseTextarea from '~/components/base/BaseTextarea.vue';
import BaseSwitch from '~/components/base/BaseSwitch.vue';
import BaseButton from '~/components/base/BaseButton.vue';
import ImageUploader from '~/components/base/ImageUploader.vue';
import ProductCostTab from '~/components/admin/ProductCostTab.vue';
import ProductPricingSection from '~/components/admin/ProductPricingSection.vue';
import { formatCLP } from '~/utils/currency';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const route = useRoute();
const productId = route.params.id as string;

const { getProductById, updateProduct, uploadProductImage } = useProducts();
const { categories, fetchCategories } = useCategories();
const { recipes, fetchRecipes, fetchAssignments, saveAssignment } = useRecipes();
const { settings: costSettings, fetchCostSettings } = useCostSettings();
const toast = useToast();

const originalProductPrice = ref<number>(0);
const simpleAssignment = ref<ProductRecipeAssignment | null>(null);
const simplePricingMode = ref<PricingMode>('manual');
const simpleAutoUpdatePrice = ref(false);
const simpleRecipeId = ref('');

const form = ref({
  name: '',
  slug: '',
  category_id: '',
  price: 0,
  has_variants: false,
  description: '',
  image_path: '',
  availability: 'available' as 'available' | 'made_to_order' | 'sold_out',
  is_active: true,
  is_featured: false,
  sort_order: 1,
});

export interface FormVariant {
  id?: string;
  name: string;
  price: number;
  availability: 'available' | 'made_to_order' | 'sold_out';
  is_active: boolean;
  sort_order: number;
}

const variants = ref<FormVariant[]>([]);

const selectedFile = ref<File | null>(null);
const isSubmitting = ref(false);
const isLoading = ref(true);
const errors = ref<Record<string, string>>({});
const activeTab = ref<'info' | 'costs'>(route.query.tab === 'costs' ? 'costs' : 'info');

const handleApplySuggestedPrice = (payload: { variantId: string | null; price: number }) => {
  if (payload.variantId && form.value.has_variants) {
    const targetVariant = variants.value.find((v) => v.id === payload.variantId);
    if (targetVariant) {
      targetVariant.price = payload.price;
      toast.info(
        `Precio sugerido (${formatCLP(payload.price)}) aplicado a "${targetVariant.name}". Guarda el producto para publicarlo.`
      );
      activeTab.value = 'info';
    }
  } else {
    form.value.price = payload.price;
    toast.info(
      `Precio sugerido (${formatCLP(payload.price)}) trasladado al formulario. Guarda el producto para publicarlo.`
    );
    activeTab.value = 'info';
  }
};

onMounted(async () => {
  await Promise.all([
    fetchCategories(true),
    fetchRecipes(),
    fetchCostSettings(),
  ]);
  const [existing, existingAssignments] = await Promise.all([
    getProductById(productId),
    fetchAssignments(productId),
  ]);
  if (existing) {
    originalProductPrice.value = existing.price;
    const foundSimple = existingAssignments.find((a) => a.variant_id === null) || null;
    simpleAssignment.value = foundSimple;
    if (foundSimple) {
      simpleRecipeId.value = foundSimple.recipe_id;
      simplePricingMode.value = foundSimple.pricing_mode || 'manual';
      simpleAutoUpdatePrice.value = !!foundSimple.auto_update_price;
    }

    form.value = {
      name: existing.name,
      slug: existing.slug,
      category_id: existing.category_id,
      price: existing.price,
      has_variants: !!existing.has_variants,
      description: existing.description,
      image_path: existing.image_path || '',
      availability: existing.availability,
      is_active: existing.is_active,
      is_featured: existing.is_featured,
      sort_order: existing.sort_order,
    };

    if (existing.variants && existing.variants.length > 0) {
      variants.value = existing.variants.map((v) => ({
        id: v.id,
        name: v.name,
        price: v.price,
        availability: v.availability,
        is_active: v.is_active !== false,
        sort_order: v.sort_order,
      }));
    } else if (form.value.has_variants) {
      variants.value = [
        { name: 'Estándar', price: existing.price, availability: 'available', is_active: true, sort_order: 1 }
      ];
    }
  } else {
    toast.error('Producto no encontrado');
    navigateTo('/admin/productos');
  }
  isLoading.value = false;
});

const categoryOptions = computed(() => {
  return categories.value.map((c) => ({
    label: c.name,
    value: c.id,
  }));
});

const availabilityOptions = [
  { label: 'Disponible', value: 'available' },
  { label: 'Por encargo', value: 'made_to_order' },
  { label: 'Agotado', value: 'sold_out' },
];

const addVariant = () => {
  variants.value.push({
    name: '',
    price: 0,
    availability: 'available',
    is_active: true,
    sort_order: variants.value.length + 1,
  });
};

const removeVariant = (index: number) => {
  if (variants.value.length <= 1) {
    toast.warning('Debe haber al menos una variante configurada.');
    return;
  }
  variants.value.splice(index, 1);
};

const validateForm = () => {
  errors.value = {};
  if (!form.value.name.trim()) errors.value.name = 'El nombre es obligatorio.';
  if (!form.value.category_id) errors.value.category_id = 'Debes seleccionar una categoría.';
  if (!form.value.description.trim()) errors.value.description = 'La descripción es obligatoria.';

  if (form.value.has_variants) {
    if (!variants.value || variants.value.length === 0) {
      errors.value.variants = 'Debes agregar al menos un tamaño o variante.';
      return false;
    }

    const seenNames = new Set<string>();
    for (let i = 0; i < variants.value.length; i++) {
      const v = variants.value[i];
      const normalized = v.name.trim().toLowerCase();
      if (!normalized) {
        errors.value.variants = `El nombre de la variante #${i + 1} es obligatorio.`;
        return false;
      }
      if (seenNames.has(normalized)) {
        errors.value.variants = `No puede haber tamaños con nombres duplicados ("${v.name}").`;
        return false;
      }
      seenNames.add(normalized);

      if (!v.price || v.price <= 0) {
        errors.value.variants = `El precio de la variante "${v.name}" debe ser un número entero mayor que 0.`;
        return false;
      }
    }
  } else {
    if (!form.value.price || form.value.price <= 0) {
      errors.value.price = 'El precio debe ser un número entero mayor que 0.';
    }
  }

  return Object.keys(errors.value).length === 0;
};

const resolvedSimpleRecipePrice = computed<number | null>(() => {
  if (form.value.has_variants || simplePricingMode.value !== 'recipe' || !simpleRecipeId.value) return null;
  const rec = recipes.value.find((r) => r.id === simpleRecipeId.value);
  if (!rec) return null;
  const breakdown = calculateRecipeBreakdown(rec, costSettings.value, simpleAssignment.value);
  if (breakdown.presentationTotalCost <= 0) return null;
  const pricing = calculatePricingComparison(
    breakdown.presentationTotalCost,
    breakdown.presentationIngredientsCost,
    {
      targetMargin: rec.target_margin,
      multiplier: rec.pricing_multiplier,
      roundingRule: (rec.rounding_rule || costSettings.value.default_rounding_rule) as RoundingRule,
      selectedMethod: rec.pricing_method || costSettings.value.default_pricing_method,
    },
    costSettings.value
  );
  return pricing.recommendedPrice > 0 ? pricing.recommendedPrice : null;
});

const handleSave = async () => {
  if (isSubmitting.value) return;

  // Si es producto simple con modalidad "precio por receta", aplicar el precio calculado válido
  if (!form.value.has_variants && simplePricingMode.value === 'recipe') {
    if (!simpleRecipeId.value) {
      toast.error('Selecciona una receta válida o cambia la modalidad a Precio manual.');
      return;
    }
    if (resolvedSimpleRecipePrice.value && resolvedSimpleRecipePrice.value > 0) {
      form.value.price = resolvedSimpleRecipePrice.value;
    } else if (!form.value.price || form.value.price <= 0) {
      toast.error('La receta seleccionada aún no tiene un costo calculable válido.');
      return;
    }
  }

  if (!validateForm()) {
    toast.error(errors.value.variants || 'Revisa los campos obligatorios del formulario.');
    return;
  }

  isSubmitting.value = true;
  try {
    if (selectedFile.value) {
      const uploadRes = await uploadProductImage(selectedFile.value);
      if (uploadRes.success && uploadRes.url) {
        form.value.image_path = uploadRes.url;
      }
    }

    // Calcular menor precio derivado para productos con variantes
    let calculatedPrice = Math.round(Number(form.value.price)) || 0;
    if (form.value.has_variants && variants.value.length > 0) {
      const activeAvail = variants.value.filter(
        (v) => v.is_active && (v.availability === 'available' || v.availability === 'made_to_order')
      );
      if (activeAvail.length > 0) {
        calculatedPrice = Math.min(...activeAvail.map((v) => Math.round(Number(v.price))));
      } else {
        const activeAny = variants.value.filter((v) => v.is_active);
        calculatedPrice = activeAny.length > 0
          ? Math.min(...activeAny.map((v) => Math.round(Number(v.price))))
          : Math.min(...variants.value.map((v) => Math.round(Number(v.price))));
      }
    }

    const res = await updateProduct(
      productId,
      {
        name: form.value.name.trim(),
        slug: form.value.slug || generateSlug(form.value.name),
        category_id: form.value.category_id,
        price: calculatedPrice,
        has_variants: form.value.has_variants,
        description: form.value.description.trim(),
        image_path: form.value.image_path,
        availability: form.value.availability,
        is_active: form.value.is_active,
        is_featured: form.value.is_featured,
        sort_order: Number(form.value.sort_order) || 0,
      },
      form.value.has_variants ? variants.value : undefined
    );

    if (res.success) {
      // Guardar o actualizar modalidad de precio / receta para productos simples
      if (!form.value.has_variants && simpleRecipeId.value) {
        await saveAssignment({
          id: simpleAssignment.value?.id,
          product_id: productId,
          variant_id: null,
          recipe_id: simpleRecipeId.value,
          pricing_mode: simplePricingMode.value,
          auto_update_price: simplePricingMode.value === 'recipe' ? simpleAutoUpdatePrice.value : false,
          portion_quantity: simpleAssignment.value?.portion_quantity ?? 1,
          quantity_factor: simpleAssignment.value?.quantity_factor ?? 1,
          override_active_work_minutes: simpleAssignment.value?.override_active_work_minutes ?? null,
          override_energy_cost: simpleAssignment.value?.override_energy_cost ?? null,
          override_packaging_cost: simpleAssignment.value?.override_packaging_cost ?? null,
          override_other_cost: simpleAssignment.value?.override_other_cost ?? null,
        });
      }
      toast.success('Producto actualizado con éxito');
      navigateTo('/admin/productos');
    } else {
      toast.error(res.error || 'Error al actualizar');
    }
  } catch (err: any) {
    toast.error(err.message);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-6 text-left">
    <div class="flex items-center justify-between">
      <div>
        <NuxtLink to="/admin/productos" class="text-xs text-stone-400 hover:text-brand-chocolate mb-1 block">
          ← Volver a productos
        </NuxtLink>
        <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
          Editar Producto
        </h1>
      </div>
    </div>

    <!-- Pestañas del Producto -->
    <div v-if="!isLoading" class="flex border-b border-stone-200 overflow-x-auto gap-2">
      <button
        type="button"
        @click="activeTab = 'info'"
        class="py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"
        :class="activeTab === 'info' ? 'border-brand-pink text-brand-pink' : 'border-transparent text-stone-500 hover:text-brand-chocolate'"
      >
        Información del producto
      </button>
      <button
        type="button"
        @click="activeTab = 'costs'"
        class="py-3 px-5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap"
        :class="activeTab === 'costs' ? 'border-brand-pink text-brand-pink' : 'border-transparent text-stone-500 hover:text-brand-chocolate'"
      >
        Receta y costos
      </button>
    </div>

    <div v-if="isLoading" class="p-12 text-center text-stone-500">
      Cargando producto...
    </div>

    <ProductCostTab
      v-else-if="activeTab === 'costs'"
      :product-id="productId"
      :has-variants="form.has_variants"
      :product-price="form.price"
      :variants="variants"
      @apply-suggested-price="handleApplySuggestedPrice"
    />

    <form v-else @submit.prevent="handleSave" class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <BaseInput
          v-model="form.name"
          label="Nombre del Producto"
          required
          :error="errors.name"
        />

        <BaseSelect
          v-model="form.category_id"
          label="Categoría"
          :options="categoryOptions"
          required
          :error="errors.category_id"
        />

        <BaseInput
          v-model="form.slug"
          label="Slug único para URL"
          hint="Modificar con precaución para preservar enlaces existentes."
        />

        <BaseInput
          v-model="form.sort_order"
          type="number"
          label="Orden de Visualización"
        />

        <BaseSelect
          v-model="form.availability"
          label="Disponibilidad General"
          :options="availabilityOptions"
        />

      </div>

      <!-- Sección Precio de venta (Solo para productos simples) -->
      <ProductPricingSection
        v-if="!form.has_variants"
        v-model:price="form.price"
        v-model:pricing-mode="simplePricingMode"
        v-model:auto-update-price="simpleAutoUpdatePrice"
        v-model:recipe-id="simpleRecipeId"
        :original-price="originalProductPrice"
        :recipes="recipes"
        :settings="costSettings"
        :assignment="simpleAssignment"
        :error="errors.price"
      />

      <!-- Interruptor de Variantes de Tamaño -->
      <div class="pt-4 border-t border-stone-100">
        <BaseSwitch
          v-model="form.has_variants"
          label="Este producto tiene variantes de tamaño"
          description="Permite definir múltiples opciones de tamaño (e.g. Mediano, Grande, 10 porciones), cada una con su propio precio y disponibilidad."
        />
      </div>

      <!-- Sección Tamaños y Precios (Solo si has_variants = true) -->
      <div v-if="form.has_variants" class="p-5 rounded-2xl bg-brand-pink-pastel/30 border border-brand-pink-pastel space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="font-serif text-lg font-bold text-brand-chocolate">Tamaños y precios</h3>
            <p class="text-xs text-stone-500">Agrega las variantes de tamaño disponibles para este producto.</p>
          </div>
          <BaseButton
            type="button"
            variant="outline"
            size="sm"
            @click="addVariant"
            class="flex items-center gap-1.5"
          >
            <Plus :size="16" />
            <span>Agregar tamaño</span>
          </BaseButton>
        </div>

        <p v-if="errors.variants" class="text-xs text-rose-600 font-medium">
          {{ errors.variants }}
        </p>

        <div class="space-y-3">
          <div
            v-for="(v, index) in variants"
            :key="index"
            class="p-4 rounded-xl bg-white border border-stone-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-3"
          >
            <!-- Nombre de Tamaño -->
            <div class="flex-1 w-full sm:w-auto">
              <label class="block text-[11px] font-semibold text-stone-500 uppercase tracking-wider mb-1">
                Nombre del tamaño
              </label>
              <input
                v-model="v.name"
                type="text"
                placeholder="Ej: Mediana, 10 porciones, 1 kg"
                class="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-pink"
                required
              />
            </div>

            <!-- Precio -->
            <div class="w-full sm:w-36">
              <label class="block text-[11px] font-semibold text-stone-500 uppercase tracking-wider mb-1">
                Precio (CLP)
              </label>
              <input
                v-model.number="v.price"
                type="number"
                placeholder="4000"
                min="1"
                class="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-pink"
                required
              />
            </div>

            <!-- Disponibilidad -->
            <div class="w-full sm:w-36">
              <label class="block text-[11px] font-semibold text-stone-500 uppercase tracking-wider mb-1">
                Disponibilidad
              </label>
              <select
                v-model="v.availability"
                class="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-pink bg-white"
              >
                <option value="available">Disponible</option>
                <option value="made_to_order">Por encargo</option>
                <option value="sold_out">Agotado</option>
              </select>
            </div>

            <!-- Activo / Inactivo -->
            <div class="flex items-center gap-2 pt-4 sm:pt-0">
              <label class="text-xs text-stone-600 flex items-center gap-1 cursor-pointer">
                <input
                  v-model="v.is_active"
                  type="checkbox"
                  class="rounded text-brand-pink focus:ring-brand-pink"
                />
                <span>Activo</span>
              </label>

              <!-- Botón Eliminar Variante -->
              <button
                type="button"
                @click="removeVariant(index)"
                class="p-2 text-stone-400 hover:text-rose-600 transition-colors rounded-lg ml-2"
                title="Eliminar tamaño"
              >
                <Trash2 :size="16" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <BaseTextarea
        v-model="form.description"
        label="Descripción Detallada"
        :rows="4"
        required
        :error="errors.description"
      />

      <div>
        <ImageUploader
          label="Fotografía Principal"
          @file-selected="selectedFile = $event"
          v-model="form.image_path"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-stone-100">
        <BaseSwitch
          v-model="form.is_active"
          label="Visible en el catálogo público"
          description="Si se desactiva, no se mostrará a los clientes."
        />

        <BaseSwitch
          v-model="form.is_featured"
          label="Producto Destacado"
          description="Aparecerá en la sección de favoritos de la portada."
        />
      </div>

      <div class="pt-6 border-t border-stone-100 flex items-center justify-end gap-3">
        <NuxtLink to="/admin/productos">
          <BaseButton variant="ghost" :disabled="isSubmitting">
            Cancelar
          </BaseButton>
        </NuxtLink>

        <BaseButton
          type="submit"
          variant="primary"
          :loading="isSubmitting"
        >
          Guardar Cambios
        </BaseButton>
      </div>
    </form>
  </div>
</template>
