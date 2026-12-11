<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import {
  Wheat,
  Plus,
  Search,
  Pencil,
  Trash2,
  History,
  DollarSign,
  Power,
  BookOpen,
  AlertTriangle,
} from 'lucide-vue-next';
import { RAW_MATERIAL_CATEGORIES } from '~/types';
import type { MeasurementUnit, RawMaterial, RawMaterialPriceHistory } from '~/types';
import { useRawMaterials } from '~/composables/useRawMaterials';
import { useToast } from '~/composables/useToast';
import { formatCLP } from '~/utils/currency';
import {
  ALL_UNITS,
  calculateBaseUnitCost,
  formatUnitCost,
  getBaseUnit,
  getUnitShortLabel,
} from '~/utils/units';
import BaseButton from '~/components/base/BaseButton.vue';
import BaseInput from '~/components/base/BaseInput.vue';
import BaseSelect from '~/components/base/BaseSelect.vue';
import BaseTextarea from '~/components/base/BaseTextarea.vue';
import BaseSwitch from '~/components/base/BaseSwitch.vue';
import BaseBadge from '~/components/base/BaseBadge.vue';
import BaseModal from '~/components/base/BaseModal.vue';
import BaseConfirmDialog from '~/components/base/BaseConfirmDialog.vue';

definePageMeta({
  layout: 'admin',
  middleware: 'admin-auth',
});

const {
  rawMaterials,
  isLoading,
  fetchRawMaterials,
  getUsageCount,
  getUsages,
  createRawMaterial,
  updateRawMaterial,
  quickUpdatePrice,
  deleteRawMaterial,
  fetchPriceHistory,
} = useRawMaterials();
const toast = useToast();

const searchQuery = ref('');
const selectedCategory = ref('');
const statusFilter = ref<'all' | 'active' | 'inactive'>('active');

onMounted(async () => {
  await fetchRawMaterials(true);
});

const allCategories = computed(() => {
  const set = new Set<string>(RAW_MATERIAL_CATEGORIES);
  rawMaterials.value.forEach((m) => {
    if (m.category) set.add(m.category);
  });
  return Array.from(set);
});

const unitOptions = ALL_UNITS.map((u) => ({
  label: u.label,
  value: u.unit,
}));

const filteredMaterials = computed(() => {
  return rawMaterials.value.filter((m) => {
    if (statusFilter.value === 'active' && !m.is_active) return false;
    if (statusFilter.value === 'inactive' && m.is_active) return false;
    if (selectedCategory.value && m.category !== selectedCategory.value) return false;
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase().trim();
      const matchName = m.name.toLowerCase().includes(q);
      const matchBrand = (m.brand || '').toLowerCase().includes(q);
      const matchSupplier = (m.supplier || '').toLowerCase().includes(q);
      if (!matchName && !matchBrand && !matchSupplier) return false;
    }
    return true;
  });
});

// Modal Crear / Editar
const isFormOpen = ref(false);
const isSaving = ref(false);
const editingId = ref<string | null>(null);
const customCategory = ref('');
const form = ref({
  name: '',
  category: 'Harinas',
  brand: '',
  supplier: '',
  purchase_quantity: 1,
  purchase_unit: 'kg' as MeasurementUnit,
  purchase_price: 0,
  notes: '',
  is_active: true,
});

const previewUnitCost = computed(() => {
  const cost = calculateBaseUnitCost(form.value.purchase_price, form.value.purchase_quantity, form.value.purchase_unit);
  return formatUnitCost(cost, getBaseUnit(form.value.purchase_unit));
});

const openCreateModal = () => {
  editingId.value = null;
  customCategory.value = '';
  form.value = {
    name: '',
    category: 'Harinas',
    brand: '',
    supplier: '',
    purchase_quantity: 1,
    purchase_unit: 'kg',
    purchase_price: 0,
    notes: '',
    is_active: true,
  };
  isFormOpen.value = true;
};

const openEditModal = (material: RawMaterial) => {
  editingId.value = material.id;
  customCategory.value = '';
  form.value = {
    name: material.name,
    category: material.category || 'Otros',
    brand: material.brand || '',
    supplier: material.supplier || '',
    purchase_quantity: material.purchase_quantity,
    purchase_unit: material.purchase_unit,
    purchase_price: material.purchase_price,
    notes: material.notes || '',
    is_active: material.is_active,
  };
  isFormOpen.value = true;
};

const handleSaveForm = async () => {
  if (!form.value.name.trim()) {
    toast.error('Ingresa el nombre de la materia prima.');
    return;
  }
  if (!form.value.purchase_quantity || Number(form.value.purchase_quantity) <= 0) {
    toast.error('La cantidad del formato de compra debe ser mayor que 0.');
    return;
  }
  if (Number(form.value.purchase_price) < 0) {
    toast.error('El precio de compra no puede ser negativo.');
    return;
  }

  const finalCategory = form.value.category === '__custom__'
    ? customCategory.value.trim() || 'Otros'
    : form.value.category;

  isSaving.value = true;
  if (editingId.value) {
    const res = await updateRawMaterial(editingId.value, {
      ...form.value,
      category: finalCategory,
    });
    if (res.success) {
      const affected = res.affectedRecipesCount || 0;
      const suffix = affected > 0
        ? ` Se recalcularán ${affected} ${affected === 1 ? 'receta' : 'recetas'} asociadas.`
        : '';
      toast.success(`Materia prima actualizada.${suffix}`);
      isFormOpen.value = false;
    } else {
      toast.error(res.error || 'No se pudo actualizar.');
    }
  } else {
    const res = await createRawMaterial({
      ...form.value,
      category: finalCategory,
    });
    if (res.success) {
      toast.success('Materia prima creada correctamente.');
      isFormOpen.value = false;
    } else {
      toast.error(res.error || 'No se pudo crear la materia prima.');
    }
  }
  isSaving.value = false;
};

// Modal Actualización Rápida de Precio
const isQuickPriceOpen = ref(false);
const quickTarget = ref<RawMaterial | null>(null);
const quickPrice = ref(0);
const quickQuantity = ref(1);
const quickUnit = ref<MeasurementUnit>('kg');

const openQuickPriceModal = (material: RawMaterial) => {
  quickTarget.value = material;
  quickPrice.value = material.purchase_price;
  quickQuantity.value = material.purchase_quantity;
  quickUnit.value = material.purchase_unit;
  isQuickPriceOpen.value = true;
};

const quickPreviewUnitCost = computed(() => {
  const cost = calculateBaseUnitCost(quickPrice.value, quickQuantity.value, quickUnit.value);
  return formatUnitCost(cost, getBaseUnit(quickUnit.value));
});

const handleSaveQuickPrice = async () => {
  if (!quickTarget.value) return;
  if (Number(quickQuantity.value) <= 0) {
    toast.error('La cantidad debe ser mayor que 0.');
    return;
  }
  isSaving.value = true;
  const res = await quickUpdatePrice(quickTarget.value.id, quickPrice.value, quickQuantity.value, quickUnit.value);
  if (res.success) {
    const affected = res.affectedRecipesCount || 0;
    toast.success(
      affected > 0
        ? `Precio actualizado. ${affected} ${affected === 1 ? 'receta reflejará' : 'recetas reflejarán'} el nuevo costo automáticamente.`
        : 'Precio actualizado correctamente.'
    );
    isQuickPriceOpen.value = false;
  } else {
    toast.error(res.error || 'Error al actualizar el precio.');
  }
  isSaving.value = false;
};

// Modal Detalle: Historial de precios + Recetas que la usan
const isDetailOpen = ref(false);
const detailTarget = ref<RawMaterial | null>(null);
const priceHistory = ref<RawMaterialPriceHistory[]>([]);
const isLoadingHistory = ref(false);

const openDetailModal = async (material: RawMaterial) => {
  detailTarget.value = material;
  isDetailOpen.value = true;
  isLoadingHistory.value = true;
  priceHistory.value = await fetchPriceHistory(material.id);
  isLoadingHistory.value = false;
};

// Toggle estado activo/inactivo
const toggleActive = async (material: RawMaterial) => {
  const res = await updateRawMaterial(material.id, { is_active: !material.is_active });
  if (res.success) {
    toast.success(material.is_active ? 'Materia prima desactivada.' : 'Materia prima reactivada.');
  } else {
    toast.error(res.error || 'No se pudo cambiar el estado.');
  }
};

// Eliminar materia prima
const isDeleteOpen = ref(false);
const deleteTarget = ref<RawMaterial | null>(null);

const requestDelete = (material: RawMaterial) => {
  const count = getUsageCount(material.id);
  if (count > 0) {
    toast.warning(`"${material.name}" se utiliza en ${count} ${count === 1 ? 'receta' : 'recetas'}. Desactívala en lugar de eliminarla.`);
    return;
  }
  deleteTarget.value = material;
  isDeleteOpen.value = true;
};

const confirmDelete = async () => {
  if (!deleteTarget.value) return;
  const res = await deleteRawMaterial(deleteTarget.value.id);
  if (res.success) {
    toast.success('Materia prima eliminada.');
    isDeleteOpen.value = false;
    deleteTarget.value = null;
  } else {
    toast.error(res.error || 'No se pudo eliminar.');
  }
};

const formatDate = (iso: string) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });
};
</script>

<template>
  <div class="space-y-6 text-left">
    <!-- Encabezado -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-2xl bg-brand-pink-pastel text-brand-pink flex items-center justify-center shrink-0">
          <Wheat :size="20" :stroke-width="1.8" />
        </div>
        <div>
          <h1 class="font-serif text-2xl sm:text-3xl font-bold text-brand-chocolate">
            Materias primas
          </h1>
          <p class="text-xs sm:text-sm text-stone-500">
            Registra tus ingredientes, formatos de compra y precios vigentes
          </p>
        </div>
      </div>

      <BaseButton variant="primary" size="md" @click="openCreateModal" class="inline-flex items-center gap-1.5">
        <Plus :size="16" />
        <span>Nueva materia prima</span>
      </BaseButton>
    </div>

    <!-- Filtros -->
    <div class="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200 shadow-card grid grid-cols-1 sm:grid-cols-12 gap-3">
      <div class="sm:col-span-5 relative">
        <Search :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar por nombre, marca o proveedor..."
          class="w-full rounded-2xl border border-stone-200 bg-stone-50 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"
        />
      </div>

      <div class="sm:col-span-4">
        <select
          v-model="selectedCategory"
          class="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"
        >
          <option value="">Todas las categorías</option>
          <option v-for="cat in allCategories" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>
      </div>

      <div class="sm:col-span-3">
        <select
          v-model="statusFilter"
          class="w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs sm:text-sm text-brand-chocolate focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"
        >
          <option value="active">Activas</option>
          <option value="inactive">Inactivas</option>
          <option value="all">Todas</option>
        </select>
      </div>
    </div>

    <!-- Tabla / Listado -->
    <div class="bg-white rounded-3xl border border-stone-200 shadow-card overflow-hidden">
      <div v-if="isLoading && rawMaterials.length === 0" class="p-12 text-center text-sm text-stone-500">
        Cargando materias primas...
      </div>

      <div v-else-if="filteredMaterials.length === 0" class="p-12 text-center space-y-3">
        <p class="text-sm font-medium text-brand-chocolate">No hay materias primas registradas con estos filtros</p>
        <p class="text-xs text-stone-500">Agrega harina, azúcar, mantequilla, huevos o empaques para empezar a calcular tus recetas.</p>
        <BaseButton variant="outline" size="sm" @click="openCreateModal" class="inline-flex items-center gap-1.5">
          <Plus :size="14" />
          <span>Registrar primera materia prima</span>
        </BaseButton>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-stone-100 text-sm">
          <thead class="bg-stone-50/80 text-[11px] uppercase tracking-wider text-stone-500 font-semibold">
            <tr>
              <th class="px-5 py-3.5 text-left">Materia prima</th>
              <th class="px-4 py-3.5 text-left">Categoría</th>
              <th class="px-4 py-3.5 text-left">Formato</th>
              <th class="px-4 py-3.5 text-right">Precio compra</th>
              <th class="px-4 py-3.5 text-right">Costo unitario</th>
              <th class="px-4 py-3.5 text-center">Recetas</th>
              <th class="px-4 py-3.5 text-left">Actualizado</th>
              <th class="px-5 py-3.5 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-100">
            <tr
              v-for="m in filteredMaterials"
              :key="m.id"
              class="hover:bg-brand-vanilla/40 transition-colors"
              :class="{ 'opacity-60': !m.is_active }"
            >
              <td class="px-5 py-3.5">
                <div class="font-semibold text-brand-chocolate flex items-center gap-2">
                  <span>{{ m.name }}</span>
                  <BaseBadge v-if="!m.is_active" variant="neutral" size="sm">Inactiva</BaseBadge>
                </div>
                <p v-if="m.brand || m.supplier" class="text-[11px] text-stone-400 mt-0.5">
                  {{ [m.brand, m.supplier].filter(Boolean).join(' · ') }}
                </p>
              </td>
              <td class="px-4 py-3.5">
                <BaseBadge variant="pink" size="sm">{{ m.category }}</BaseBadge>
              </td>
              <td class="px-4 py-3.5 text-stone-600 whitespace-nowrap">
                {{ m.purchase_quantity }} {{ getUnitShortLabel(m.purchase_unit) }}
              </td>
              <td class="px-4 py-3.5 text-right font-semibold text-brand-chocolate whitespace-nowrap">
                {{ formatCLP(m.purchase_price) }}
              </td>
              <td class="px-4 py-3.5 text-right font-mono text-xs text-brand-pink-dark font-semibold whitespace-nowrap">
                {{ formatUnitCost(calculateBaseUnitCost(m.purchase_price, m.purchase_quantity, m.purchase_unit), getBaseUnit(m.purchase_unit)) }}
              </td>
              <td class="px-4 py-3.5 text-center">
                <button
                  type="button"
                  @click="openDetailModal(m)"
                  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-700 hover:bg-brand-pink-pastel hover:text-brand-pink-dark transition-colors"
                  title="Ver recetas e historial"
                >
                  <BookOpen :size="12" />
                  <span>{{ getUsageCount(m.id) }}</span>
                </button>
              </td>
              <td class="px-4 py-3.5 text-xs text-stone-500 whitespace-nowrap">
                {{ formatDate(m.updated_at) }}
              </td>
              <td class="px-5 py-3.5">
                <div class="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    @click="openQuickPriceModal(m)"
                    class="p-2 rounded-xl text-emerald-700 hover:bg-emerald-50 transition-colors"
                    title="Actualizar precio rápido"
                  >
                    <DollarSign :size="16" />
                  </button>
                  <button
                    type="button"
                    @click="openDetailModal(m)"
                    class="p-2 rounded-xl text-stone-500 hover:bg-stone-100 hover:text-brand-chocolate transition-colors"
                    title="Historial de precios y recetas"
                  >
                    <History :size="16" />
                  </button>
                  <button
                    type="button"
                    @click="openEditModal(m)"
                    class="p-2 rounded-xl text-stone-500 hover:bg-brand-pink-pastel/60 hover:text-brand-pink-dark transition-colors"
                    title="Editar"
                  >
                    <Pencil :size="16" />
                  </button>
                  <button
                    type="button"
                    @click="toggleActive(m)"
                    class="p-2 rounded-xl text-stone-400 hover:bg-amber-50 hover:text-amber-700 transition-colors"
                    :title="m.is_active ? 'Desactivar' : 'Reactivar'"
                  >
                    <Power :size="16" />
                  </button>
                  <button
                    type="button"
                    @click="requestDelete(m)"
                    class="p-2 rounded-xl text-stone-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                    title="Eliminar"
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

    <!-- Modal Crear / Editar Materia Prima -->
    <BaseModal v-model="isFormOpen" :title="editingId ? 'Editar materia prima' : 'Nueva materia prima'" max-width="lg">
      <div class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput v-model="form.name" label="Nombre" placeholder="Ej: Harina sin polvos" required />

          <div>
            <label class="block text-xs font-semibold text-brand-chocolate uppercase tracking-wider mb-1.5">
              Categoría <span class="text-brand-pink">*</span>
            </label>
            <select
              v-model="form.category"
              class="block w-full rounded-2xl border border-stone-200 px-4 py-3 text-sm text-brand-chocolate bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"
            >
              <option v-for="cat in allCategories" :key="cat" :value="cat">{{ cat }}</option>
              <option value="__custom__">+ Nueva categoría...</option>
            </select>
          </div>
        </div>

        <BaseInput
          v-if="form.category === '__custom__'"
          v-model="customCategory"
          label="Nombre de la nueva categoría"
          placeholder="Ej: Esencias y colorantes"
          required
        />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseInput v-model="form.brand" label="Marca (opcional)" placeholder="Ej: Selecta, Colún..." />
          <BaseInput v-model="form.supplier" label="Proveedor (opcional)" placeholder="Ej: Distribuidora local" />
        </div>

        <!-- Formato de compra y precio -->
        <div class="rounded-2xl bg-brand-vanilla/70 border border-brand-pink-pastel/70 p-4 space-y-4">
          <p class="text-xs font-semibold uppercase tracking-wider text-brand-chocolate">
            Formato de compra y costo
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <BaseInput
              v-model="form.purchase_quantity"
              type="number"
              label="Cantidad"
              placeholder="1"
              required
            />
            <BaseSelect
              v-model="form.purchase_unit"
              label="Unidad"
              :options="unitOptions"
              required
            />
            <BaseInput
              v-model="form.purchase_price"
              type="number"
              label="Precio total (CLP)"
              placeholder="1500"
              required
            />
          </div>

          <div class="flex items-center justify-between pt-2 border-t border-brand-pink-pastel/50 text-xs">
            <span class="text-stone-600">Costo unitario calculado automáticamente:</span>
            <span class="font-mono font-bold text-sm text-brand-pink-dark">{{ previewUnitCost }}</span>
          </div>
        </div>

        <BaseTextarea v-model="form.notes" label="Observaciones (opcional)" :rows="2" placeholder="Notas de calidad, formato o lugar de compra..." />

        <BaseSwitch v-model="form.is_active" label="Materia prima activa" />
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isFormOpen = false">Cancelar</BaseButton>
        <BaseButton variant="primary" size="sm" :loading="isSaving" @click="handleSaveForm">
          {{ editingId ? 'Guardar cambios' : 'Crear materia prima' }}
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Modal Actualización Rápida de Precio -->
    <BaseModal v-model="isQuickPriceOpen" title="Actualizar precio de compra" max-width="md">
      <div v-if="quickTarget" class="space-y-4">
        <div class="rounded-2xl bg-stone-50 border border-stone-200 p-3.5 text-xs">
          <p class="font-semibold text-brand-chocolate text-sm">{{ quickTarget.name }}</p>
          <p class="text-stone-500 mt-0.5">
            Actual: {{ quickTarget.purchase_quantity }} {{ getUnitShortLabel(quickTarget.purchase_unit) }} por
            <strong>{{ formatCLP(quickTarget.purchase_price) }}</strong>
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <BaseInput v-model="quickQuantity" type="number" label="Cantidad" required />
          <BaseSelect v-model="quickUnit" label="Unidad" :options="unitOptions" required />
          <BaseInput v-model="quickPrice" type="number" label="Nuevo precio (CLP)" required />
        </div>

        <div class="flex items-center justify-between rounded-2xl bg-brand-pink-pastel/30 border border-brand-pink-pastel px-4 py-3 text-xs">
          <span class="text-stone-600">Nuevo costo unitario:</span>
          <span class="font-mono font-bold text-sm text-brand-pink-dark">{{ quickPreviewUnitCost }}</span>
        </div>

        <div
          v-if="getUsageCount(quickTarget.id) > 0"
          class="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-xs text-amber-900"
        >
          <AlertTriangle :size="16" class="text-amber-600 shrink-0 mt-0.5" />
          <p>
            Este cambio recalculará automáticamente el costo de
            <strong>{{ getUsageCount(quickTarget.id) }} {{ getUsageCount(quickTarget.id) === 1 ? 'receta' : 'recetas' }}</strong>.
            Los precios de venta publicados en tu catálogo no se modificarán automáticamente.
          </p>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="ghost" size="sm" @click="isQuickPriceOpen = false">Cancelar</BaseButton>
        <BaseButton variant="primary" size="sm" :loading="isSaving" @click="handleSaveQuickPrice">
          Guardar nuevo precio
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Modal Detalle: Recetas asociadas e Historial de precios -->
    <BaseModal v-model="isDetailOpen" :title="detailTarget ? detailTarget.name : 'Detalle'" max-width="lg">
      <div v-if="detailTarget" class="space-y-6">
        <!-- Recetas que utilizan este insumo -->
        <div class="space-y-2">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-brand-chocolate">
            Recetas que utilizan esta materia prima ({{ getUsageCount(detailTarget.id) }})
          </h4>
          <div v-if="getUsages(detailTarget.id).length === 0" class="text-xs text-stone-500 bg-stone-50 rounded-2xl p-3">
            Ninguna receta utiliza esta materia prima todavía.
          </div>
          <div v-else class="divide-y divide-stone-100 border border-stone-200 rounded-2xl overflow-hidden">
            <div
              v-for="(u, idx) in getUsages(detailTarget.id)"
              :key="idx"
              class="px-4 py-2.5 flex items-center justify-between text-xs bg-white"
            >
              <NuxtLink :to="`/admin/costos/recetas/${u.recipeId}`" class="font-medium text-brand-chocolate hover:text-brand-pink">
                {{ u.recipeName }}
              </NuxtLink>
              <span class="text-stone-500">{{ u.quantity }} {{ getUnitShortLabel(u.unit) }}</span>
            </div>
          </div>
        </div>

        <!-- Historial de cambios de precio -->
        <div class="space-y-2">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-brand-chocolate">
            Historial de precios de compra
          </h4>
          <div v-if="isLoadingHistory" class="text-xs text-stone-500 py-4 text-center">Cargando historial...</div>
          <div v-else-if="priceHistory.length === 0" class="text-xs text-stone-500 bg-stone-50 rounded-2xl p-3">
            Aún no hay cambios de precio registrados para esta materia prima.
          </div>
          <div v-else class="divide-y divide-stone-100 border border-stone-200 rounded-2xl overflow-hidden max-h-64 overflow-y-auto">
            <div v-for="h in priceHistory" :key="h.id" class="px-4 py-3 text-xs bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
              <div>
                <span class="text-stone-400 line-through mr-2">
                  {{ formatCLP(h.previous_purchase_price) }} ({{ h.previous_purchase_quantity }} {{ getUnitShortLabel(h.previous_purchase_unit) }})
                </span>
                <span class="font-semibold text-brand-chocolate">
                  → {{ formatCLP(h.new_purchase_price) }} ({{ h.new_purchase_quantity }} {{ getUnitShortLabel(h.new_purchase_unit) }})
                </span>
              </div>
              <span class="text-[11px] text-stone-400">{{ formatDate(h.created_at) }}</span>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <BaseButton variant="primary" size="sm" @click="isDetailOpen = false">Cerrar</BaseButton>
      </template>
    </BaseModal>

    <!-- Confirmación de eliminación -->
    <BaseConfirmDialog
      v-model="isDeleteOpen"
      title="¿Eliminar materia prima?"
      :message="`¿Estás seguro de que deseas eliminar '${deleteTarget?.name}'? Esta acción no se puede deshacer.`"
      confirm-text="Eliminar"
      variant="danger"
      @confirm="confirmDelete"
    />
  </div>
</template>
