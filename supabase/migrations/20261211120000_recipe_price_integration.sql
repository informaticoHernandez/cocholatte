-- ==============================================================================
-- Migración incremental: Integración de recetas y costos con precios del catálogo
-- Fecha: 2026-12-11
-- Descripción:
--   1. Agrega pricing_mode ('manual' | 'recipe') y auto_update_price (boolean)
--      a product_recipe_assignments (por defecto 'manual' y false, preservando
--      todos los precios actuales sin modificarlos).
--   2. Crea tabla privada product_price_history para auditar cambios de precio
--      comercial realizados desde el módulo de costos o actualización automática.
--   3. Implementa motor SQL centralizado calculate_assignment_suggested_price()
--      y sync_auto_price_for_assignment() + triggers transaccionales sobre
--      raw_materials, recipes, recipe_ingredients, recipe_additional_costs,
--      cost_settings y product_recipe_assignments.
--   4. Expone RPC administrativa apply_product_price_from_recipe() con validación
--      estricta is_admin().
--   5. RLS estricto y GRANT explícitos SOLO a authenticated y service_role.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Nuevas columnas en product_recipe_assignments
-- ------------------------------------------------------------------------------
ALTER TABLE public.product_recipe_assignments
  ADD COLUMN IF NOT EXISTS pricing_mode VARCHAR(20) NOT NULL DEFAULT 'manual'
    CHECK (pricing_mode IN ('manual', 'recipe')),
  ADD COLUMN IF NOT EXISTS auto_update_price BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_pra_auto_update
  ON public.product_recipe_assignments(pricing_mode, auto_update_price)
  WHERE pricing_mode = 'recipe' AND auto_update_price = true;

-- ------------------------------------------------------------------------------
-- 2. Tabla privada: product_price_history
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_price_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE CASCADE,
  previous_price INTEGER NOT NULL CHECK (previous_price >= 0),
  new_price INTEGER NOT NULL CHECK (new_price > 0),
  source VARCHAR(30) NOT NULL DEFAULT 'manual_apply'
    CHECK (source IN ('manual_apply', 'recipe_save', 'auto_update')),
  recipe_id UUID REFERENCES public.recipes(id) ON DELETE SET NULL,
  changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_price_history_product_date
  ON public.product_price_history(product_id, created_at DESC);

ALTER TABLE public.product_price_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins only on product_price_history" ON public.product_price_history;
CREATE POLICY "Admins only on product_price_history"
  ON public.product_price_history FOR ALL TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

REVOKE ALL ON TABLE public.product_price_history FROM anon, PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.product_price_history TO authenticated;
GRANT ALL ON TABLE public.product_price_history TO service_role;

-- ------------------------------------------------------------------------------
-- 3. Motor SQL centralizado de cálculo de precio sugerido por asignación
--    Retorna NULL si la receta está incompleta/inválida (nunca retorna 0)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.calculate_assignment_suggested_price(
  p_assignment_id UUID
)
RETURNS INTEGER AS $$
DECLARE
  v_assign RECORD;
  v_recipe RECORD;
  v_settings RECORD;
  v_ing RECORD;
  v_ing_count INTEGER := 0;
  v_unit_cost NUMERIC;
  v_eff_qty NUMERIC;
  v_base_qty NUMERIC;
  v_line_cost NUMERIC;
  v_ingredients_cost NUMERIC := 0;
  v_packaging_ing_cost NUMERIC := 0;
  v_is_packaging BOOLEAN;
  v_waste_pct NUMERIC;
  v_waste_cost NUMERIC;
  v_work_minutes INTEGER;
  v_labor_rate NUMERIC;
  v_labor_cost NUMERIC;
  v_energy_cost NUMERIC;
  v_batch_add NUMERIC := 0;
  v_pres_add NUMERIC := 0;
  v_direct_pack NUMERIC := 0;
  v_total_batch NUMERIC;
  v_unit_elab NUMERIC;
  v_pres_ing NUMERIC;
  v_pres_total NUMERIC;
  v_target_margin NUMERIC;
  v_multiplier NUMERIC;
  v_method VARCHAR(30);
  v_rounding INTEGER;
  v_raw_price NUMERIC;
  v_final_price INTEGER;
BEGIN
  SELECT * INTO v_assign
  FROM public.product_recipe_assignments
  WHERE id = p_assignment_id;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_recipe
  FROM public.recipes
  WHERE id = v_assign.recipe_id AND is_active = true;

  IF NOT FOUND OR v_recipe.yield_quantity IS NULL OR v_recipe.yield_quantity <= 0 THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_settings
  FROM public.cost_settings
  LIMIT 1;

  -- Sumar ingredientes con precios vigentes
  FOR v_ing IN
    SELECT ri.quantity, ri.unit, rm.purchase_price, rm.purchase_quantity, rm.purchase_unit, rm.category
    FROM public.recipe_ingredients ri
    JOIN public.raw_materials rm ON rm.id = ri.raw_material_id
    WHERE ri.recipe_id = v_recipe.id
  LOOP
    v_ing_count := v_ing_count + 1;
    v_unit_cost := public.calculate_base_unit_cost(
      v_ing.purchase_price,
      v_ing.purchase_quantity,
      v_ing.purchase_unit
    );
    IF v_unit_cost IS NULL THEN
      RETURN NULL;
    END IF;

    v_is_packaging := LOWER(TRIM(COALESCE(v_ing.category, ''))) = 'empaques';
    v_eff_qty := v_ing.quantity * (CASE WHEN v_is_packaging THEN 1 ELSE COALESCE(v_assign.quantity_factor, 1) END);

    v_base_qty := CASE v_ing.unit
      WHEN 'kg' THEN v_eff_qty * 1000
      WHEN 'g'  THEN v_eff_qty
      WHEN 'mg' THEN v_eff_qty / 1000
      WHEN 'L'  THEN v_eff_qty * 1000
      WHEN 'ml' THEN v_eff_qty
      WHEN 'unit' THEN v_eff_qty
      ELSE NULL
    END;

    IF v_base_qty IS NULL THEN
      RETURN NULL;
    END IF;

    v_line_cost := v_base_qty * v_unit_cost;
    v_ingredients_cost := v_ingredients_cost + v_line_cost;
    IF v_is_packaging THEN
      v_packaging_ing_cost := v_packaging_ing_cost + v_line_cost;
    END IF;
  END LOOP;

  -- Si la receta no tiene ingredientes, no es válida para auto-actualizar precio
  IF v_ing_count = 0 THEN
    RETURN NULL;
  END IF;

  -- Merma (solo sobre ingredientes no-empaque)
  v_waste_pct := COALESCE(v_recipe.waste_percentage, v_settings.default_waste_percentage, 0);
  v_waste_cost := GREATEST(0, v_ingredients_cost - v_packaging_ing_cost) * (v_waste_pct / 100.0);

  -- Mano de obra
  v_work_minutes := COALESCE(v_assign.override_active_work_minutes, v_recipe.active_work_minutes, 0);
  v_labor_rate := COALESCE(v_recipe.hourly_labor_rate, v_settings.default_hourly_labor_rate, 0);
  v_labor_cost := (GREATEST(0, v_work_minutes)::NUMERIC / 60.0) * GREATEST(0, v_labor_rate);

  -- Energía
  v_energy_cost := GREATEST(0, COALESCE(v_assign.override_energy_cost, v_recipe.energy_cost, 0));

  -- Costos adicionales
  SELECT
    COALESCE(SUM(CASE WHEN cost_scope = 'batch' THEN amount ELSE 0 END), 0),
    COALESCE(SUM(CASE WHEN cost_scope = 'presentation' THEN amount ELSE 0 END), 0)
  INTO v_batch_add, v_pres_add
  FROM public.recipe_additional_costs
  WHERE recipe_id = v_recipe.id;

  v_pres_add := v_pres_add + GREATEST(0, COALESCE(v_assign.override_other_cost, 0));
  v_direct_pack := GREATEST(0, COALESCE(v_assign.override_packaging_cost, v_recipe.packaging_cost, 0));

  v_total_batch := v_ingredients_cost + v_waste_cost + v_labor_cost + v_energy_cost + v_batch_add;
  v_unit_elab := v_total_batch / v_recipe.yield_quantity;
  v_pres_ing := (v_ingredients_cost / v_recipe.yield_quantity) * COALESCE(v_assign.portion_quantity, 1);
  v_pres_total := (v_unit_elab * COALESCE(v_assign.portion_quantity, 1)) + v_direct_pack + v_pres_add;

  IF v_pres_total <= 0 THEN
    RETURN NULL;
  END IF;

  -- Método de fijación de precio
  v_method := COALESCE(v_recipe.pricing_method, v_settings.default_pricing_method, 'margin');
  v_target_margin := LEAST(99, GREATEST(0, COALESCE(v_recipe.target_margin, v_settings.default_target_margin, 30)));
  v_multiplier := GREATEST(0.1, COALESCE(v_recipe.pricing_multiplier, v_settings.default_pricing_multiplier, 3));
  v_rounding := COALESCE(v_recipe.rounding_rule, v_settings.default_rounding_rule, 500);

  IF v_method = 'markup' THEN
    v_raw_price := v_pres_total * (1.0 + v_target_margin / 100.0);
  ELSIF v_method = 'multiplier' THEN
    v_raw_price := v_pres_ing * v_multiplier;
  ELSE
    -- 'margin' (predeterminado)
    v_raw_price := v_pres_total / (1.0 - v_target_margin / 100.0);
  END IF;

  IF v_raw_price IS NULL OR v_raw_price <= 0 THEN
    RETURN NULL;
  END IF;

  -- Redondeo comercial hacia arriba
  IF v_rounding <= 1 THEN
    v_final_price := ROUND(v_raw_price)::INTEGER;
  ELSE
    v_final_price := (CEIL(v_raw_price / v_rounding::NUMERIC) * v_rounding)::INTEGER;
  END IF;

  IF v_final_price <= 0 THEN
    RETURN NULL;
  END IF;

  RETURN v_final_price;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ------------------------------------------------------------------------------
-- 4. Sincronización transaccional de precio automático por asignación
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sync_auto_price_for_assignment(
  p_assignment_id UUID,
  p_source VARCHAR DEFAULT 'auto_update'
)
RETURNS BOOLEAN AS $$
DECLARE
  v_assign RECORD;
  v_new_price INTEGER;
  v_current_price INTEGER;
BEGIN
  SELECT * INTO v_assign
  FROM public.product_recipe_assignments
  WHERE id = p_assignment_id;

  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  IF v_assign.pricing_mode <> 'recipe' OR v_assign.auto_update_price IS NOT TRUE THEN
    RETURN FALSE;
  END IF;

  v_new_price := public.calculate_assignment_suggested_price(p_assignment_id);

  -- Seguridad: nunca sobrescribir con NULL ni <= 0 si la receta quedó inválida
  IF v_new_price IS NULL OR v_new_price <= 0 THEN
    RETURN FALSE;
  END IF;

  IF v_assign.variant_id IS NOT NULL THEN
    SELECT price INTO v_current_price
    FROM public.product_variants
    WHERE id = v_assign.variant_id AND product_id = v_assign.product_id;

    IF v_current_price IS NOT NULL AND v_current_price <> v_new_price THEN
      UPDATE public.product_variants
      SET price = v_new_price, updated_at = NOW()
      WHERE id = v_assign.variant_id AND product_id = v_assign.product_id;

      INSERT INTO public.product_price_history (
        product_id, variant_id, previous_price, new_price, source, recipe_id, changed_by
      ) VALUES (
        v_assign.product_id, v_assign.variant_id, v_current_price, v_new_price, p_source, v_assign.recipe_id, auth.uid()
      );
      RETURN TRUE;
    END IF;
  ELSE
    SELECT price INTO v_current_price
    FROM public.products
    WHERE id = v_assign.product_id;

    IF v_current_price IS NOT NULL AND v_current_price <> v_new_price THEN
      UPDATE public.products
      SET price = v_new_price, updated_at = NOW()
      WHERE id = v_assign.product_id;

      INSERT INTO public.product_price_history (
        product_id, variant_id, previous_price, new_price, source, recipe_id, changed_by
      ) VALUES (
        v_assign.product_id, NULL, v_current_price, v_new_price, p_source, v_assign.recipe_id, auth.uid()
      );
      RETURN TRUE;
    END IF;
  END IF;

  RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ------------------------------------------------------------------------------
-- 5. Triggers automáticos ante cambios de costos, recetas o configuración
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.trigger_sync_prices_on_raw_material()
RETURNS TRIGGER AS $$
DECLARE
  v_aid UUID;
BEGIN
  IF (
    OLD.purchase_price IS DISTINCT FROM NEW.purchase_price OR
    OLD.purchase_quantity IS DISTINCT FROM NEW.purchase_quantity OR
    OLD.purchase_unit IS DISTINCT FROM NEW.purchase_unit
  ) THEN
    FOR v_aid IN
      SELECT DISTINCT pra.id
      FROM public.product_recipe_assignments pra
      JOIN public.recipe_ingredients ri ON ri.recipe_id = pra.recipe_id
      WHERE ri.raw_material_id = NEW.id
        AND pra.pricing_mode = 'recipe'
        AND pra.auto_update_price = true
    LOOP
      PERFORM public.sync_auto_price_for_assignment(v_aid, 'auto_update');
    END LOOP;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trigger_auto_price_on_raw_material ON public.raw_materials;
CREATE TRIGGER trigger_auto_price_on_raw_material
  AFTER UPDATE ON public.raw_materials
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_sync_prices_on_raw_material();

CREATE OR REPLACE FUNCTION public.trigger_sync_prices_on_recipe()
RETURNS TRIGGER AS $$
DECLARE
  v_recipe_id UUID;
  v_aid UUID;
BEGIN
  IF TG_TABLE_NAME = 'recipes' THEN
    v_recipe_id := NEW.id;
  ELSE
    v_recipe_id := COALESCE(NEW.recipe_id, OLD.recipe_id);
  END IF;

  FOR v_aid IN
    SELECT id
    FROM public.product_recipe_assignments
    WHERE recipe_id = v_recipe_id
      AND pricing_mode = 'recipe'
      AND auto_update_price = true
  LOOP
    PERFORM public.sync_auto_price_for_assignment(v_aid, 'auto_update');
  END LOOP;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trigger_auto_price_on_recipe_update ON public.recipes;
CREATE TRIGGER trigger_auto_price_on_recipe_update
  AFTER UPDATE ON public.recipes
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_sync_prices_on_recipe();

DROP TRIGGER IF EXISTS trigger_auto_price_on_recipe_ingredients ON public.recipe_ingredients;
CREATE TRIGGER trigger_auto_price_on_recipe_ingredients
  AFTER INSERT OR UPDATE OR DELETE ON public.recipe_ingredients
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_sync_prices_on_recipe();

DROP TRIGGER IF EXISTS trigger_auto_price_on_recipe_additional_costs ON public.recipe_additional_costs;
CREATE TRIGGER trigger_auto_price_on_recipe_additional_costs
  AFTER INSERT OR UPDATE OR DELETE ON public.recipe_additional_costs
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_sync_prices_on_recipe();

CREATE OR REPLACE FUNCTION public.trigger_sync_prices_on_cost_settings()
RETURNS TRIGGER AS $$
DECLARE
  v_aid UUID;
BEGIN
  FOR v_aid IN
    SELECT id
    FROM public.product_recipe_assignments
    WHERE pricing_mode = 'recipe'
      AND auto_update_price = true
  LOOP
    PERFORM public.sync_auto_price_for_assignment(v_aid, 'auto_update');
  END LOOP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trigger_auto_price_on_cost_settings ON public.cost_settings;
CREATE TRIGGER trigger_auto_price_on_cost_settings
  AFTER UPDATE ON public.cost_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_sync_prices_on_cost_settings();

CREATE OR REPLACE FUNCTION public.trigger_sync_price_on_assignment()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.pricing_mode = 'recipe' AND NEW.auto_update_price = true THEN
    PERFORM public.sync_auto_price_for_assignment(NEW.id, 'auto_update');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trigger_auto_price_on_assignment ON public.product_recipe_assignments;
CREATE TRIGGER trigger_auto_price_on_assignment
  AFTER INSERT OR UPDATE ON public.product_recipe_assignments
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_sync_price_on_assignment();

-- ------------------------------------------------------------------------------
-- 6. RPC administrativa para aplicar precio sugerido con historial atómico
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.apply_product_price_from_recipe(
  p_product_id UUID,
  p_variant_id UUID,
  p_new_price INTEGER,
  p_recipe_id UUID DEFAULT NULL,
  p_source VARCHAR DEFAULT 'manual_apply'
)
RETURNS VOID AS $$
DECLARE
  v_current_price INTEGER;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Permisos insuficientes: se requiere rol de administrador.';
  END IF;

  IF p_new_price IS NULL OR p_new_price <= 0 THEN
    RAISE EXCEPTION 'El nuevo precio debe ser un entero mayor que cero.';
  END IF;

  IF p_variant_id IS NOT NULL THEN
    SELECT price INTO v_current_price
    FROM public.product_variants
    WHERE id = p_variant_id AND product_id = p_product_id;

    IF v_current_price IS NULL THEN
      RAISE EXCEPTION 'Variante no encontrada para el producto indicado.';
    END IF;

    UPDATE public.product_variants
    SET price = p_new_price, updated_at = NOW()
    WHERE id = p_variant_id AND product_id = p_product_id;

    IF v_current_price <> p_new_price THEN
      INSERT INTO public.product_price_history (
        product_id, variant_id, previous_price, new_price, source, recipe_id, changed_by
      ) VALUES (
        p_product_id, p_variant_id, v_current_price, p_new_price, p_source, p_recipe_id, auth.uid()
      );
    END IF;
  ELSE
    SELECT price INTO v_current_price
    FROM public.products
    WHERE id = p_product_id;

    IF v_current_price IS NULL THEN
      RAISE EXCEPTION 'Producto no encontrado.';
    END IF;

    UPDATE public.products
    SET price = p_new_price, updated_at = NOW()
    WHERE id = p_product_id;

    IF v_current_price <> p_new_price THEN
      INSERT INTO public.product_price_history (
        product_id, variant_id, previous_price, new_price, source, recipe_id, changed_by
      ) VALUES (
        p_product_id, NULL, v_current_price, p_new_price, p_source, p_recipe_id, auth.uid()
      );
    END IF;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ------------------------------------------------------------------------------
-- 7. Permisos sobre funciones nuevas (NUNCA a anon/PUBLIC)
-- ------------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.calculate_assignment_suggested_price(UUID) FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.sync_auto_price_for_assignment(UUID, VARCHAR) FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.trigger_sync_prices_on_raw_material() FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.trigger_sync_prices_on_recipe() FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.trigger_sync_prices_on_cost_settings() FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.trigger_sync_price_on_assignment() FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.apply_product_price_from_recipe(UUID, UUID, INTEGER, UUID, VARCHAR) FROM anon, PUBLIC;

GRANT EXECUTE ON FUNCTION public.calculate_assignment_suggested_price(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.sync_auto_price_for_assignment(UUID, VARCHAR) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.trigger_sync_prices_on_raw_material() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.trigger_sync_prices_on_recipe() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.trigger_sync_prices_on_cost_settings() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.trigger_sync_price_on_assignment() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.apply_product_price_from_recipe(UUID, UUID, INTEGER, UUID, VARCHAR) TO authenticated, service_role;
