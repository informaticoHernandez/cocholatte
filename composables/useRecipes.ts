import type {
  AdditionalCostScope,
  MeasurementUnit,
  PricingMethod,
  PricingMode,
  ProductRecipeAssignment,
  Recipe,
  RoundingRule,
} from '~/types';

export interface RecipeIngredientInput {
  raw_material_id: string;
  quantity: number;
  unit: MeasurementUnit;
  sort_order?: number;
}

export interface RecipeAdditionalCostInput {
  name: string;
  amount: number;
  cost_scope: AdditionalCostScope;
}

export interface RecipeFormPayload {
  name: string;
  description?: string | null;
  yield_quantity: number;
  yield_unit: string;
  active_work_minutes: number;
  hourly_labor_rate: number | null;
  energy_cost: number | null;
  packaging_cost: number | null;
  waste_percentage: number | null;
  target_margin: number | null;
  pricing_method: PricingMethod;
  pricing_multiplier: number | null;
  rounding_rule: RoundingRule;
  notes?: string | null;
  is_active?: boolean;
  ingredients: RecipeIngredientInput[];
  additional_costs: RecipeAdditionalCostInput[];
}

export const useRecipes = () => {
  const supabase = useSupabaseClient<any>();
  const recipes = useState<Recipe[]>('recipes', () => []);
  const assignments = useState<ProductRecipeAssignment[]>('product_recipe_assignments', () => []);
  const isLoading = useState<boolean>('recipes_loading', () => false);
  const error = useState<string | null>('recipes_error', () => null);

  const normalizeRecipe = (row: any): Recipe => ({
    ...row,
    yield_quantity: Number(row.yield_quantity),
    active_work_minutes: Number(row.active_work_minutes || 0),
    hourly_labor_rate: row.hourly_labor_rate !== null && row.hourly_labor_rate !== undefined ? Number(row.hourly_labor_rate) : null,
    energy_cost: row.energy_cost !== null && row.energy_cost !== undefined ? Number(row.energy_cost) : null,
    packaging_cost: row.packaging_cost !== null && row.packaging_cost !== undefined ? Number(row.packaging_cost) : null,
    waste_percentage: row.waste_percentage !== null && row.waste_percentage !== undefined ? Number(row.waste_percentage) : null,
    target_margin: row.target_margin !== null && row.target_margin !== undefined ? Number(row.target_margin) : null,
    pricing_multiplier: row.pricing_multiplier !== null && row.pricing_multiplier !== undefined ? Number(row.pricing_multiplier) : null,
    rounding_rule: Number(row.rounding_rule || 500) as RoundingRule,
    ingredients: (row.ingredients || [])
      .map((ing: any) => ({
        ...ing,
        quantity: Number(ing.quantity),
        raw_material: ing.raw_material
          ? {
              ...ing.raw_material,
              purchase_quantity: Number(ing.raw_material.purchase_quantity),
              purchase_price: Number(ing.raw_material.purchase_price),
            }
          : undefined,
      }))
      .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
    additional_costs: (row.additional_costs || []).map((c: any) => ({
      ...c,
      amount: Number(c.amount),
    })),
  });

  const fetchRecipes = async () => {
    isLoading.value = true;
    error.value = null;
    try {
      const { data, error: sbError } = await supabase
        .from('recipes')
        .select(`
          *,
          ingredients:recipe_ingredients(
            *,
            raw_material:raw_materials(*)
          ),
          additional_costs:recipe_additional_costs(*)
        `)
        .order('name', { ascending: true });

      if (sbError) throw sbError;
      recipes.value = (data || []).map(normalizeRecipe);
    } catch (err: any) {
      error.value = err.message || 'Error al cargar recetas';
    } finally {
      isLoading.value = false;
    }
  };

  const getRecipeById = async (id: string): Promise<Recipe | null> => {
    try {
      const { data, error: sbError } = await supabase
        .from('recipes')
        .select(`
          *,
          ingredients:recipe_ingredients(
            *,
            raw_material:raw_materials(*)
          ),
          additional_costs:recipe_additional_costs(*)
        `)
        .eq('id', id)
        .maybeSingle();

      if (sbError || !data) return null;
      return normalizeRecipe(data);
    } catch {
      return null;
    }
  };

  const createRecipe = async (payload: RecipeFormPayload) => {
    isLoading.value = true;
    try {
      const { ingredients, additional_costs, ...recipeData } = payload;

      const { data: created, error: recError } = await supabase
        .from('recipes')
        .insert({
          name: recipeData.name.trim(),
          description: recipeData.description?.trim() || null,
          yield_quantity: Number(recipeData.yield_quantity) || 1,
          yield_unit: recipeData.yield_unit?.trim() || 'unidades',
          active_work_minutes: Math.max(0, Math.round(Number(recipeData.active_work_minutes || 0))),
          hourly_labor_rate: recipeData.hourly_labor_rate !== null ? Math.max(0, Math.round(Number(recipeData.hourly_labor_rate))) : null,
          energy_cost: recipeData.energy_cost !== null ? Math.max(0, Math.round(Number(recipeData.energy_cost))) : null,
          packaging_cost: recipeData.packaging_cost !== null ? Math.max(0, Math.round(Number(recipeData.packaging_cost))) : null,
          waste_percentage: recipeData.waste_percentage !== null ? Number(recipeData.waste_percentage) : null,
          target_margin: recipeData.target_margin !== null ? Number(recipeData.target_margin) : null,
          pricing_method: recipeData.pricing_method || 'margin',
          pricing_multiplier: recipeData.pricing_multiplier !== null ? Number(recipeData.pricing_multiplier) : null,
          rounding_rule: Number(recipeData.rounding_rule || 500),
          notes: recipeData.notes?.trim() || null,
          is_active: recipeData.is_active !== false,
        })
        .select()
        .single();

      if (recError) throw recError;

      if (ingredients.length > 0) {
        const { error: ingError } = await supabase.from('recipe_ingredients').insert(
          ingredients.map((ing, idx) => ({
            recipe_id: created.id,
            raw_material_id: ing.raw_material_id,
            quantity: Number(ing.quantity),
            unit: ing.unit,
            sort_order: ing.sort_order ?? idx,
          }))
        );
        if (ingError) throw ingError;
      }

      if (additional_costs.length > 0) {
        const { error: costError } = await supabase.from('recipe_additional_costs').insert(
          additional_costs.map((c) => ({
            recipe_id: created.id,
            name: c.name.trim(),
            amount: Math.max(0, Math.round(Number(c.amount))),
            cost_scope: c.cost_scope || 'batch',
          }))
        );
        if (costError) throw costError;
      }

      await fetchRecipes();
      return { success: true, data: created as Recipe };
    } catch (err: any) {
      return { success: false, error: err.message || 'No se pudo crear la receta' };
    } finally {
      isLoading.value = false;
    }
  };

  const updateRecipe = async (id: string, payload: RecipeFormPayload) => {
    isLoading.value = true;
    try {
      const { ingredients, additional_costs, ...recipeData } = payload;

      const { error: recError } = await supabase
        .from('recipes')
        .update({
          name: recipeData.name.trim(),
          description: recipeData.description?.trim() || null,
          yield_quantity: Number(recipeData.yield_quantity) || 1,
          yield_unit: recipeData.yield_unit?.trim() || 'unidades',
          active_work_minutes: Math.max(0, Math.round(Number(recipeData.active_work_minutes || 0))),
          hourly_labor_rate: recipeData.hourly_labor_rate !== null ? Math.max(0, Math.round(Number(recipeData.hourly_labor_rate))) : null,
          energy_cost: recipeData.energy_cost !== null ? Math.max(0, Math.round(Number(recipeData.energy_cost))) : null,
          packaging_cost: recipeData.packaging_cost !== null ? Math.max(0, Math.round(Number(recipeData.packaging_cost))) : null,
          waste_percentage: recipeData.waste_percentage !== null ? Number(recipeData.waste_percentage) : null,
          target_margin: recipeData.target_margin !== null ? Number(recipeData.target_margin) : null,
          pricing_method: recipeData.pricing_method || 'margin',
          pricing_multiplier: recipeData.pricing_multiplier !== null ? Number(recipeData.pricing_multiplier) : null,
          rounding_rule: Number(recipeData.rounding_rule || 500),
          notes: recipeData.notes?.trim() || null,
          is_active: recipeData.is_active !== false,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (recError) throw recError;

      // Reemplazar ingredientes y costos adicionales de la receta
      const { error: delIngErr } = await supabase.from('recipe_ingredients').delete().eq('recipe_id', id);
      if (delIngErr) throw delIngErr;

      if (ingredients.length > 0) {
        const { error: insIngErr } = await supabase.from('recipe_ingredients').insert(
          ingredients.map((ing, idx) => ({
            recipe_id: id,
            raw_material_id: ing.raw_material_id,
            quantity: Number(ing.quantity),
            unit: ing.unit,
            sort_order: ing.sort_order ?? idx,
          }))
        );
        if (insIngErr) throw insIngErr;
      }

      const { error: delCostErr } = await supabase.from('recipe_additional_costs').delete().eq('recipe_id', id);
      if (delCostErr) throw delCostErr;

      if (additional_costs.length > 0) {
        const { error: insCostErr } = await supabase.from('recipe_additional_costs').insert(
          additional_costs.map((c) => ({
            recipe_id: id,
            name: c.name.trim(),
            amount: Math.max(0, Math.round(Number(c.amount))),
            cost_scope: c.cost_scope || 'batch',
          }))
        );
        if (insCostErr) throw insCostErr;
      }

      await fetchRecipes();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'No se pudo actualizar la receta' };
    } finally {
      isLoading.value = false;
    }
  };

  const deleteRecipe = async (id: string) => {
    isLoading.value = true;
    try {
      const { error: sbError } = await supabase.from('recipes').delete().eq('id', id);
      if (sbError) throw sbError;
      await Promise.all([fetchRecipes(), fetchAssignments()]);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'No se pudo eliminar la receta' };
    } finally {
      isLoading.value = false;
    }
  };

  const fetchAssignments = async (productId?: string) => {
    try {
      let query = supabase.from('product_recipe_assignments').select('*');
      if (productId) {
        query = query.eq('product_id', productId);
      }

      const { data, error: sbError } = await query;
      if (sbError) throw sbError;

      const normalized = (data || []).map((a: any) => ({
        ...a,
        pricing_mode: (a.pricing_mode === 'recipe' ? 'recipe' : 'manual') as PricingMode,
        auto_update_price: !!a.auto_update_price,
        portion_quantity: Number(a.portion_quantity ?? 1),
        quantity_factor: Number(a.quantity_factor ?? 1),
        override_active_work_minutes: a.override_active_work_minutes !== null ? Number(a.override_active_work_minutes) : null,
        override_energy_cost: a.override_energy_cost !== null ? Number(a.override_energy_cost) : null,
        override_packaging_cost: a.override_packaging_cost !== null ? Number(a.override_packaging_cost) : null,
        override_other_cost: a.override_other_cost !== null ? Number(a.override_other_cost) : null,
      })) as ProductRecipeAssignment[];

      if (!productId) {
        assignments.value = normalized;
      }
      return normalized;
    } catch (err) {
      console.error('Error al cargar asignaciones de recetas:', err);
      return [];
    }
  };

  const saveAssignment = async (payload: {
    id?: string;
    product_id: string;
    variant_id?: string | null;
    recipe_id: string;
    pricing_mode?: PricingMode;
    auto_update_price?: boolean;
    portion_quantity?: number;
    quantity_factor?: number;
    override_active_work_minutes?: number | null;
    override_energy_cost?: number | null;
    override_packaging_cost?: number | null;
    override_other_cost?: number | null;
  }) => {
    try {
      const pricingMode: PricingMode = payload.pricing_mode === 'recipe' ? 'recipe' : 'manual';
      const record = {
        product_id: payload.product_id,
        variant_id: payload.variant_id || null,
        recipe_id: payload.recipe_id,
        pricing_mode: pricingMode,
        auto_update_price: pricingMode === 'recipe' ? !!payload.auto_update_price : false,
        portion_quantity: Number(payload.portion_quantity ?? 1) || 1,
        quantity_factor: Number(payload.quantity_factor ?? 1) || 1,
        override_active_work_minutes:
          payload.override_active_work_minutes !== undefined && payload.override_active_work_minutes !== null
            ? Math.max(0, Math.round(Number(payload.override_active_work_minutes)))
            : null,
        override_energy_cost:
          payload.override_energy_cost !== undefined && payload.override_energy_cost !== null
            ? Math.max(0, Math.round(Number(payload.override_energy_cost)))
            : null,
        override_packaging_cost:
          payload.override_packaging_cost !== undefined && payload.override_packaging_cost !== null
            ? Math.max(0, Math.round(Number(payload.override_packaging_cost)))
            : null,
        override_other_cost:
          payload.override_other_cost !== undefined && payload.override_other_cost !== null
            ? Math.max(0, Math.round(Number(payload.override_other_cost)))
            : null,
        updated_at: new Date().toISOString(),
      };

      // Buscar si ya existe asignación para este producto/variante
      let existingId = payload.id;
      if (!existingId) {
        let findQuery = supabase
          .from('product_recipe_assignments')
          .select('id')
          .eq('product_id', payload.product_id);
        if (record.variant_id) {
          findQuery = findQuery.eq('variant_id', record.variant_id);
        } else {
          findQuery = findQuery.is('variant_id', null);
        }
        const { data: existing } = await findQuery.maybeSingle();
        if (existing) existingId = existing.id;
      }

      let res;
      if (existingId) {
        res = await supabase
          .from('product_recipe_assignments')
          .update(record)
          .eq('id', existingId)
          .select()
          .single();
      } else {
        res = await supabase
          .from('product_recipe_assignments')
          .insert(record)
          .select()
          .single();
      }

      if (res.error) throw res.error;
      await fetchAssignments();
      return { success: true, data: res.data as ProductRecipeAssignment };
    } catch (err: any) {
      return { success: false, error: err.message || 'No se pudo asociar la receta' };
    }
  };

  const removeAssignment = async (assignmentId: string) => {
    try {
      const { error: sbError } = await supabase
        .from('product_recipe_assignments')
        .delete()
        .eq('id', assignmentId);
      if (sbError) throw sbError;
      await fetchAssignments();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'No se pudo desvincular la receta' };
    }
  };

  /**
   * Aplica un precio sugerido manualmente a un producto simple o a una variante específica.
   * Usa la RPC atómica apply_product_price_from_recipe (con historial) y hace fallback seguro
   * a actualización directa si la migración RPC aún no fue ejecutada.
   */
  const applySuggestedPrice = async (
    productId: string,
    variantId: string | null,
    newPrice: number,
    recipeId: string | null = null,
    source: 'manual_apply' | 'recipe_save' | 'auto_update' = 'manual_apply'
  ) => {
    const cleanPrice = Math.max(1, Math.round(Number(newPrice)));
    try {
      const { error: rpcError } = await supabase.rpc('apply_product_price_from_recipe', {
        p_product_id: productId,
        p_variant_id: variantId,
        p_new_price: cleanPrice,
        p_recipe_id: recipeId,
        p_source: source,
      });

      if (!rpcError) {
        return { success: true };
      }

      // Fallback si la RPC todavía no está desplegada en el entorno local
      if (variantId) {
        const { error: sbError } = await supabase
          .from('product_variants')
          .update({ price: cleanPrice, updated_at: new Date().toISOString() })
          .eq('id', variantId)
          .eq('product_id', productId);
        if (sbError) throw sbError;
      } else {
        const { error: sbError } = await supabase
          .from('products')
          .update({ price: cleanPrice, updated_at: new Date().toISOString() })
          .eq('id', productId);
        if (sbError) throw sbError;
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'No se pudo actualizar el precio de venta' };
    }
  };

  return {
    recipes,
    assignments,
    isLoading,
    error,
    fetchRecipes,
    getRecipeById,
    createRecipe,
    updateRecipe,
    deleteRecipe,
    fetchAssignments,
    saveAssignment,
    removeAssignment,
    applySuggestedPrice,
  };
};
