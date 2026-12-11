<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { Plus, Trash2 } from 'lucide-vue-next';
import { useProducts } from '~/composables/useProducts';
import { useCategories } from '~/composables/useCategories';
import { useRecipes } from '~/composables/useRecipes';
import { useCostSettings } from '~/composables/useCostSettings';
import { useToast } from '~/composables/useToast';
import { generateSlug } from '~/utils/slugify';
import type { PricingMode, RoundingRule } from '~/types';
import { calculatePricingComparison, calculateRecipeBreakdown } from '~/utils/costCalculator';
import BaseInput from '~/components/base/BaseInput.vue';
import BaseSelect from '~/components/base/BaseSelect.vue';
import BaseTextarea from '~/components/base/BaseTextarea.vue';
import BaseSwitch from '~/components/base/BaseSwitch.vue';
import BaseButton from '~/components/base/BaseButton.vue';
import ImageUploader from '~/components/base/ImageUploader.vue';
import ProductPricingSection from '~/components/admin/ProductPricingSection.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const { createProduct, uploadProductImage } = useProducts();
const { categories, fetchCategories } = useCategories();
const { recipes, fetchRecipes, saveAssignment } = useRecipes();
const { settings: costSettings, fetchCostSettings } = useCostSettings();
const toast = useToast();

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
  name: string;
  price: number;
  availability: 'available' | 'made_to_order' | 'sold_out';
  is_active: boolean;
  sort_order: number;
}

const variants = ref<FormVariant[]>([
  { name: '', price: 0, availability: 'available', is_active: true, sort_order: 1 },
]);

const selectedFile = ref<File | null>(null);
const isSubmitting = ref(false);
const errors = ref<Record<string, string>>({});

onMounted(async () => {
  await Promise.all([
    fetchCategories(true),
    fetchRecipes(),
    fetchCostSettings(),
  ]);
  if (categories.value.length > 0 && categories.value[0]) {
    form.value.category_id = categories.value[0].id;
  }
});

// Auto-generación de slug a partir del nombre
watch(
  () => form.value.name,
  (newName) => {
    form.value.slug = generateSlug(newName);
  }
);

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
  if (form.value.is_active && !form.value.image_path && !selectedFile.value) {
    errors.value.image = 'Se requiere una imagen principal para publicar el producto en el catálogo.';
  }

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
  const breakdown = calculateRecipeBreakdown(rec, costSettings.value);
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

    if (!form.value.image_path) {
      form.value.image_path = '/images/seed/torta-chocolate.svg';
    }

    // Calcular precio base derivado para productos con variantes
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

    const res = await createProduct(
      {
        name: form.value.name.trim(),
        slug: form.value.slug || generateSlug(form.value.name),
        category_id: form.value.category_id,
        price: calculatedPrice,
        has_variants: form.value.has_variants,
        description: form.value.description.trim(),
        image_path: form.value.image_path,
        additional_images: [],
        availability: form.value.availability,
        is_active: form.value.is_active,
        is_featured: form.value.is_featured,
        sort_order: Number(form.value.sort_order) || 0,
      },
      form.value.has_variants ? variants.value : undefined
    );

    if (res.success) {
      if (!form.value.has_variants && simpleRecipeId.value && (res as any).data?.id) {
        await saveAssignment({
          product_id: (res as any).data.id,
          variant_id: null,
          recipe_id: simpleRecipeId.value,
          pricing_mode: simplePricingMode.value,
          auto_update_price: simplePricingMode.value === 'recipe' ? simpleAutoUpdatePrice.value : false,
          portion_quantity: 1,
          quantity_factor: 1,
        });
      }
      toast.success('Producto creado con éxito');
      navigateTo('/admin/productos');
    } else {
      toast.error(res.error || 'Error al guardar el producto');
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
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <NuxtLink to="/admin/productos" class="text-xs text-stone-400 hover:text-brand-chocolate mb-1 block">
          ← Volver a productos
        </NuxtLink>
        <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
          Nuevo Producto
        </h1>
      </div>
    </div>

    <!-- Formulario -->
    <form @submit.prevent="handleSave" class="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-card space-y-6">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <!-- Nombre -->
        <BaseInput
          v-model="form.name"
          label="Nombre del Producto"
          placeholder="Ej: Hogaza de Masa Madre"
          required
          :error="errors.name"
        />

        <!-- Categoría -->
        <BaseSelect
          v-model="form.category_id"
          label="Categoría"
          :options="categoryOptions"
          required
          :error="errors.category_id"
        />

        <!-- Slug (Auto o manual) -->
        <BaseInput
          v-model="form.slug"
          label="Slug único para URL"
          placeholder="hogaza-masa-madre"
          hint="Se genera automáticamente a partir del nombre."
        />

        <!-- Orden de Visualización -->
        <BaseInput
          v-model="form.sort_order"
          type="number"
          label="Orden de Visualización"
          placeholder="1"
          hint="Número menor aparece primero en el catálogo."
        />

        <!-- Disponibilidad general -->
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
        :recipes="recipes"
        :settings="costSettings"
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

      <!-- Descripción -->
      <BaseTextarea
        v-model="form.description"
        label="Descripción Detallada"
        placeholder="Describe los ingredientes, capas, rellenos y características especiales del producto..."
        :rows="4"
        required
        :error="errors.description"
      />

      <!-- Uploader de Fotografía Principal -->
      <div>
        <ImageUploader
          label="Fotografía Principal"
          @file-selected="selectedFile = $event"
          v-model="form.image_path"
        />
        <p v-if="errors.image" class="mt-1.5 text-xs text-rose-500 font-medium">
          {{ errors.image }}
        </p>
      </div>

      <!-- Switches de Publicación y Destacado -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-stone-100">
        <BaseSwitch
          v-model="form.is_active"
          label="Visible en el catálogo público"
          description="Si se desactiva, se guardará como borrador oculto."
        />

        <BaseSwitch
          v-model="form.is_featured"
          label="Producto Destacado"
          description="Aparecerá en la sección de favoritos de la portada."
        />
      </div>

      <!-- Botones de Acción -->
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
          Guardar Producto
        </BaseButton>
      </div>
    </form>
  </div>
</template>
