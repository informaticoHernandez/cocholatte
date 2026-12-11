import type { MeasurementUnit, RawMaterial, RawMaterialPriceHistory } from '~/types';

export interface RawMaterialUsage {
  recipeId: string;
  recipeName: string;
  quantity: number;
  unit: MeasurementUnit;
}

export const useRawMaterials = () => {
  const supabase = useSupabaseClient<any>();
  const rawMaterials = useState<RawMaterial[]>('raw_materials', () => []);
  const recipeUsageMap = useState<Record<string, RawMaterialUsage[]>>('raw_materials_usage_map', () => ({}));
  const isLoading = useState<boolean>('raw_materials_loading', () => false);
  const error = useState<string | null>('raw_materials_error', () => null);

  const fetchRawMaterials = async (includeInactive = true) => {
    isLoading.value = true;
    error.value = null;
    try {
      let query = supabase
        .from('raw_materials')
        .select('*')
        .order('name', { ascending: true });

      if (!includeInactive) {
        query = query.eq('is_active', true);
      }

      const [materialsRes, usageRes] = await Promise.all([
        query,
        supabase
          .from('recipe_ingredients')
          .select('raw_material_id, quantity, unit, recipe:recipes(id, name)'),
      ]);

      if (materialsRes.error) throw materialsRes.error;

      rawMaterials.value = (materialsRes.data || []).map((m: any) => ({
        ...m,
        purchase_quantity: Number(m.purchase_quantity),
        purchase_price: Number(m.purchase_price),
      })) as RawMaterial[];

      const map: Record<string, RawMaterialUsage[]> = {};
      if (!usageRes.error && usageRes.data) {
        for (const row of usageRes.data as any[]) {
          if (!row.raw_material_id || !row.recipe) continue;
          const bucket = map[row.raw_material_id] ?? (map[row.raw_material_id] = []);
          bucket.push({
            recipeId: row.recipe.id,
            recipeName: row.recipe.name,
            quantity: Number(row.quantity),
            unit: row.unit,
          });
        }
      }
      recipeUsageMap.value = map;
    } catch (err: any) {
      error.value = err.message || 'Error al cargar materias primas';
    } finally {
      isLoading.value = false;
    }
  };

  const getUsageCount = (rawMaterialId: string): number => {
    const usages = recipeUsageMap.value[rawMaterialId] || [];
    return new Set(usages.map((u) => u.recipeId)).size;
  };

  const getUsages = (rawMaterialId: string): RawMaterialUsage[] => {
    return recipeUsageMap.value[rawMaterialId] || [];
  };

  const createRawMaterial = async (payload: {
    name: string;
    category: string;
    brand?: string | null;
    supplier?: string | null;
    purchase_quantity: number;
    purchase_unit: MeasurementUnit;
    purchase_price: number;
    notes?: string | null;
    is_active?: boolean;
  }) => {
    isLoading.value = true;
    try {
      const { data, error: sbError } = await supabase
        .from('raw_materials')
        .insert({
          name: payload.name.trim(),
          category: payload.category.trim() || 'Otros',
          brand: payload.brand?.trim() || null,
          supplier: payload.supplier?.trim() || null,
          purchase_quantity: Number(payload.purchase_quantity),
          purchase_unit: payload.purchase_unit,
          purchase_price: Math.max(0, Math.round(Number(payload.purchase_price))),
          notes: payload.notes?.trim() || null,
          is_active: payload.is_active !== false,
        })
        .select()
        .single();

      if (sbError) throw sbError;
      await fetchRawMaterials(true);
      return { success: true, data: data as RawMaterial };
    } catch (err: any) {
      return { success: false, error: err.message || 'No se pudo crear la materia prima' };
    } finally {
      isLoading.value = false;
    }
  };

  const updateRawMaterial = async (
    id: string,
    payload: Partial<{
      name: string;
      category: string;
      brand: string | null;
      supplier: string | null;
      purchase_quantity: number;
      purchase_unit: MeasurementUnit;
      purchase_price: number;
      notes: string | null;
      is_active: boolean;
    }>
  ) => {
    isLoading.value = true;
    try {
      const updatePayload: any = {
        ...payload,
        updated_at: new Date().toISOString(),
      };
      if (payload.name !== undefined) updatePayload.name = payload.name.trim();
      if (payload.category !== undefined) updatePayload.category = payload.category.trim() || 'Otros';
      if (payload.purchase_quantity !== undefined) updatePayload.purchase_quantity = Number(payload.purchase_quantity);
      if (payload.purchase_price !== undefined) updatePayload.purchase_price = Math.max(0, Math.round(Number(payload.purchase_price)));

      const { data, error: sbError } = await supabase
        .from('raw_materials')
        .update(updatePayload)
        .eq('id', id)
        .select()
        .single();

      if (sbError) throw sbError;
      await fetchRawMaterials(true);
      return {
        success: true,
        data: data as RawMaterial,
        affectedRecipesCount: getUsageCount(id),
      };
    } catch (err: any) {
      return { success: false, error: err.message || 'No se pudo actualizar la materia prima' };
    } finally {
      isLoading.value = false;
    }
  };

  const quickUpdatePrice = async (
    id: string,
    newPrice: number,
    newQuantity?: number,
    newUnit?: MeasurementUnit
  ) => {
    const payload: any = {
      purchase_price: Math.max(0, Math.round(Number(newPrice))),
    };
    if (newQuantity !== undefined && newQuantity > 0) {
      payload.purchase_quantity = Number(newQuantity);
    }
    if (newUnit !== undefined) {
      payload.purchase_unit = newUnit;
    }
    return updateRawMaterial(id, payload);
  };

  const deleteRawMaterial = async (id: string) => {
    const count = getUsageCount(id);
    if (count > 0) {
      return {
        success: false,
        error: `No se puede eliminar porque está utilizada en ${count} ${count === 1 ? 'receta' : 'recetas'}. Puedes desactivarla en su lugar.`,
      };
    }

    isLoading.value = true;
    try {
      const { error: sbError } = await supabase
        .from('raw_materials')
        .delete()
        .eq('id', id);

      if (sbError) throw sbError;
      await fetchRawMaterials(true);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'No se pudo eliminar la materia prima' };
    } finally {
      isLoading.value = false;
    }
  };

  const fetchPriceHistory = async (rawMaterialId: string): Promise<RawMaterialPriceHistory[]> => {
    try {
      const { data, error: sbError } = await supabase
        .from('raw_material_price_history')
        .select('*')
        .eq('raw_material_id', rawMaterialId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (sbError) throw sbError;
      return (data || []).map((row: any) => ({
        ...row,
        previous_purchase_price: Number(row.previous_purchase_price),
        new_purchase_price: Number(row.new_purchase_price),
        previous_purchase_quantity: Number(row.previous_purchase_quantity),
        new_purchase_quantity: Number(row.new_purchase_quantity),
        previous_unit_cost: row.previous_unit_cost !== null ? Number(row.previous_unit_cost) : null,
        new_unit_cost: row.new_unit_cost !== null ? Number(row.new_unit_cost) : null,
      })) as RawMaterialPriceHistory[];
    } catch (err) {
      console.error('Error al consultar historial de precios:', err);
      return [];
    }
  };

  return {
    rawMaterials,
    recipeUsageMap,
    isLoading,
    error,
    fetchRawMaterials,
    getUsageCount,
    getUsages,
    createRawMaterial,
    updateRawMaterial,
    quickUpdatePrice,
    deleteRawMaterial,
    fetchPriceHistory,
  };
};
