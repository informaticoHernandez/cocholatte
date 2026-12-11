-- ==============================================================================
-- Migración incremental: Módulo de Costos, Materias Primas, Recetas y Rentabilidad
-- Fecha: 2026-12-11
-- Descripción:
--   1. Crea tablas privadas del negocio:
--      - raw_materials
--      - raw_material_price_history
--      - recipes
--      - recipe_ingredients
--      - recipe_additional_costs
--      - product_recipe_assignments
--      - cost_settings
--   2. Agrega restricciones de integridad, índices y triggers de validación
--      (compatibilidad de unidades, pertenencia de variante a producto, historial automático).
--   3. Habilita RLS estricto con is_admin() en todas las tablas nuevas.
--   4. Otorga permisos GRANT explícitos SOLO a authenticated y service_role (NUNCA a anon).
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. TABLA: raw_materials (Materias primas e insumos)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.raw_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL,
  category VARCHAR(80) NOT NULL DEFAULT 'Otros',
  brand VARCHAR(100),
  supplier VARCHAR(150),
  purchase_quantity NUMERIC(14, 4) NOT NULL CHECK (purchase_quantity > 0),
  purchase_unit VARCHAR(20) NOT NULL CHECK (purchase_unit IN ('kg', 'g', 'mg', 'L', 'ml', 'unit')),
  purchase_price INTEGER NOT NULL CHECK (purchase_price >= 0),
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_raw_materials_name ON public.raw_materials(LOWER(name));
CREATE INDEX IF NOT EXISTS idx_raw_materials_category ON public.raw_materials(category);
CREATE INDEX IF NOT EXISTS idx_raw_materials_is_active ON public.raw_materials(is_active);

DROP TRIGGER IF EXISTS update_raw_materials_updated_at ON public.raw_materials;
CREATE TRIGGER update_raw_materials_updated_at
  BEFORE UPDATE ON public.raw_materials
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ------------------------------------------------------------------------------
-- 2. TABLA: raw_material_price_history (Historial automático de precios)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.raw_material_price_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  raw_material_id UUID NOT NULL REFERENCES public.raw_materials(id) ON DELETE CASCADE,
  previous_purchase_price INTEGER NOT NULL CHECK (previous_purchase_price >= 0),
  new_purchase_price INTEGER NOT NULL CHECK (new_purchase_price >= 0),
  previous_purchase_quantity NUMERIC(14, 4) NOT NULL CHECK (previous_purchase_quantity > 0),
  new_purchase_quantity NUMERIC(14, 4) NOT NULL CHECK (new_purchase_quantity > 0),
  previous_purchase_unit VARCHAR(20) NOT NULL CHECK (previous_purchase_unit IN ('kg', 'g', 'mg', 'L', 'ml', 'unit')),
  new_purchase_unit VARCHAR(20) NOT NULL CHECK (new_purchase_unit IN ('kg', 'g', 'mg', 'L', 'ml', 'unit')),
  previous_unit_cost NUMERIC(14, 6),
  new_unit_cost NUMERIC(14, 6),
  changed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_raw_material_price_history_material_date
  ON public.raw_material_price_history(raw_material_id, created_at DESC);

-- Función auxiliar para normalizar unidad a unidad base (g, ml, unit) y calcular costo unitario
CREATE OR REPLACE FUNCTION public.calculate_base_unit_cost(
  p_price INTEGER,
  p_quantity NUMERIC,
  p_unit VARCHAR
)
RETURNS NUMERIC AS $$
DECLARE
  v_base_qty NUMERIC;
BEGIN
  IF p_quantity IS NULL OR p_quantity <= 0 THEN
    RETURN NULL;
  END IF;

  v_base_qty := CASE p_unit
    WHEN 'kg' THEN p_quantity * 1000
    WHEN 'g'  THEN p_quantity
    WHEN 'mg' THEN p_quantity / 1000
    WHEN 'L'  THEN p_quantity * 1000
    WHEN 'ml' THEN p_quantity
    WHEN 'unit' THEN p_quantity
    ELSE NULL
  END;

  IF v_base_qty IS NULL OR v_base_qty <= 0 THEN
    RETURN NULL;
  END IF;

  RETURN ROUND((p_price::NUMERIC / v_base_qty), 6);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Trigger que registra automáticamente cambios de precio, cantidad o unidad de compra
CREATE OR REPLACE FUNCTION public.log_raw_material_price_change()
RETURNS TRIGGER AS $$
BEGIN
  IF (
    OLD.purchase_price IS DISTINCT FROM NEW.purchase_price OR
    OLD.purchase_quantity IS DISTINCT FROM NEW.purchase_quantity OR
    OLD.purchase_unit IS DISTINCT FROM NEW.purchase_unit
  ) THEN
    INSERT INTO public.raw_material_price_history (
      raw_material_id,
      previous_purchase_price,
      new_purchase_price,
      previous_purchase_quantity,
      new_purchase_quantity,
      previous_purchase_unit,
      new_purchase_unit,
      previous_unit_cost,
      new_unit_cost,
      changed_by
    ) VALUES (
      NEW.id,
      OLD.purchase_price,
      NEW.purchase_price,
      OLD.purchase_quantity,
      NEW.purchase_quantity,
      OLD.purchase_unit,
      NEW.purchase_unit,
      public.calculate_base_unit_cost(OLD.purchase_price, OLD.purchase_quantity, OLD.purchase_unit),
      public.calculate_base_unit_cost(NEW.purchase_price, NEW.purchase_quantity, NEW.purchase_unit),
      auth.uid()
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trigger_log_raw_material_price_change ON public.raw_materials;
CREATE TRIGGER trigger_log_raw_material_price_change
  AFTER UPDATE ON public.raw_materials
  FOR EACH ROW
  EXECUTE FUNCTION public.log_raw_material_price_change();

-- ------------------------------------------------------------------------------
-- 3. TABLA: recipes (Recetas y parámetros de costeo)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(180) NOT NULL,
  description TEXT,
  yield_quantity NUMERIC(12, 4) NOT NULL DEFAULT 1 CHECK (yield_quantity > 0),
  yield_unit VARCHAR(60) NOT NULL DEFAULT 'unidades',
  active_work_minutes INTEGER NOT NULL DEFAULT 0 CHECK (active_work_minutes >= 0),
  hourly_labor_rate INTEGER CHECK (hourly_labor_rate IS NULL OR hourly_labor_rate >= 0),
  energy_cost INTEGER CHECK (energy_cost IS NULL OR energy_cost >= 0),
  packaging_cost INTEGER CHECK (packaging_cost IS NULL OR packaging_cost >= 0),
  waste_percentage NUMERIC(5, 2) CHECK (waste_percentage IS NULL OR (waste_percentage >= 0 AND waste_percentage < 100)),
  target_margin NUMERIC(5, 2) CHECK (target_margin IS NULL OR (target_margin >= 0 AND target_margin < 100)),
  pricing_method VARCHAR(30) NOT NULL DEFAULT 'margin' CHECK (pricing_method IN ('margin', 'markup', 'multiplier')),
  pricing_multiplier NUMERIC(6, 2) CHECK (pricing_multiplier IS NULL OR pricing_multiplier > 0),
  rounding_rule INTEGER NOT NULL DEFAULT 500 CHECK (rounding_rule IN (1, 100, 500, 1000)),
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recipes_name ON public.recipes(LOWER(name));
CREATE INDEX IF NOT EXISTS idx_recipes_is_active ON public.recipes(is_active);

DROP TRIGGER IF EXISTS update_recipes_updated_at ON public.recipes;
CREATE TRIGGER update_recipes_updated_at
  BEFORE UPDATE ON public.recipes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ------------------------------------------------------------------------------
-- 4. TABLA: recipe_ingredients (Ingredientes utilizados en cada receta)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.recipe_ingredients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id UUID NOT NULL REFERENCES public.recipes(id) ON DELETE CASCADE,
  raw_material_id UUID NOT NULL REFERENCES public.raw_materials(id) ON DELETE RESTRICT,
  quantity NUMERIC(14, 4) NOT NULL CHECK (quantity > 0),
  unit VARCHAR(20) NOT NULL CHECK (unit IN ('kg', 'g', 'mg', 'L', 'ml', 'unit')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_recipe_id ON public.recipe_ingredients(recipe_id);
CREATE INDEX IF NOT EXISTS idx_recipe_ingredients_raw_material_id ON public.recipe_ingredients(raw_material_id);

DROP TRIGGER IF EXISTS update_recipe_ingredients_updated_at ON public.recipe_ingredients;
CREATE TRIGGER update_recipe_ingredients_updated_at
  BEFORE UPDATE ON public.recipe_ingredients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Validación de compatibilidad de unidades (peso con peso, volumen con volumen, unit con unit)
CREATE OR REPLACE FUNCTION public.validate_recipe_ingredient_unit()
RETURNS TRIGGER AS $$
DECLARE
  v_material_unit VARCHAR(20);
  v_material_group VARCHAR(20);
  v_ingredient_group VARCHAR(20);
BEGIN
  SELECT purchase_unit INTO v_material_unit
  FROM public.raw_materials
  WHERE id = NEW.raw_material_id;

  IF v_material_unit IS NULL THEN
    RAISE EXCEPTION 'La materia prima seleccionada no existe.';
  END IF;

  v_material_group := CASE
    WHEN v_material_unit IN ('kg', 'g', 'mg') THEN 'weight'
    WHEN v_material_unit IN ('L', 'ml') THEN 'volume'
    ELSE 'unit'
  END;

  v_ingredient_group := CASE
    WHEN NEW.unit IN ('kg', 'g', 'mg') THEN 'weight'
    WHEN NEW.unit IN ('L', 'ml') THEN 'volume'
    ELSE 'unit'
  END;

  IF v_material_group <> v_ingredient_group THEN
    RAISE EXCEPTION 'Unidad incompatible: el ingrediente usa "%" (%) pero la materia prima se compra en "%" (%).',
      NEW.unit, v_ingredient_group, v_material_unit, v_material_group;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_validate_recipe_ingredient_unit ON public.recipe_ingredients;
CREATE TRIGGER trigger_validate_recipe_ingredient_unit
  BEFORE INSERT OR UPDATE ON public.recipe_ingredients
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_recipe_ingredient_unit();

-- ------------------------------------------------------------------------------
-- 5. TABLA: recipe_additional_costs (Otros costos adicionales por receta)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.recipe_additional_costs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id UUID NOT NULL REFERENCES public.recipes(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  amount INTEGER NOT NULL CHECK (amount >= 0),
  cost_scope VARCHAR(20) NOT NULL DEFAULT 'batch' CHECK (cost_scope IN ('batch', 'presentation')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recipe_additional_costs_recipe_id ON public.recipe_additional_costs(recipe_id);

DROP TRIGGER IF EXISTS update_recipe_additional_costs_updated_at ON public.recipe_additional_costs;
CREATE TRIGGER update_recipe_additional_costs_updated_at
  BEFORE UPDATE ON public.recipe_additional_costs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ------------------------------------------------------------------------------
-- 6. TABLA: product_recipe_assignments (Asociación producto / variante <-> receta)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_recipe_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE CASCADE,
  recipe_id UUID NOT NULL REFERENCES public.recipes(id) ON DELETE CASCADE,
  portion_quantity NUMERIC(10, 4) NOT NULL DEFAULT 1 CHECK (portion_quantity > 0),
  quantity_factor NUMERIC(10, 4) NOT NULL DEFAULT 1 CHECK (quantity_factor > 0),
  override_active_work_minutes INTEGER CHECK (override_active_work_minutes IS NULL OR override_active_work_minutes >= 0),
  override_energy_cost INTEGER CHECK (override_energy_cost IS NULL OR override_energy_cost >= 0),
  override_packaging_cost INTEGER CHECK (override_packaging_cost IS NULL OR override_packaging_cost >= 0),
  override_other_cost INTEGER CHECK (override_other_cost IS NULL OR override_other_cost >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prevenir asociaciones duplicadas para el mismo producto simple o la misma variante
CREATE UNIQUE INDEX IF NOT EXISTS idx_pra_unique_product_simple
  ON public.product_recipe_assignments(product_id)
  WHERE variant_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_pra_unique_product_variant
  ON public.product_recipe_assignments(product_id, variant_id)
  WHERE variant_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_pra_recipe_id ON public.product_recipe_assignments(recipe_id);
CREATE INDEX IF NOT EXISTS idx_pra_product_id ON public.product_recipe_assignments(product_id);
CREATE INDEX IF NOT EXISTS idx_pra_variant_id ON public.product_recipe_assignments(variant_id);

DROP TRIGGER IF EXISTS update_pra_updated_at ON public.product_recipe_assignments;
CREATE TRIGGER update_pra_updated_at
  BEFORE UPDATE ON public.product_recipe_assignments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Validar que si variant_id está informado, pertenezca al product_id indicado
CREATE OR REPLACE FUNCTION public.validate_assignment_variant_ownership()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.variant_id IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.product_variants pv
      WHERE pv.id = NEW.variant_id AND pv.product_id = NEW.product_id
    ) THEN
      RAISE EXCEPTION 'La variante seleccionada no pertenece al producto especificado.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_validate_assignment_variant_ownership ON public.product_recipe_assignments;
CREATE TRIGGER trigger_validate_assignment_variant_ownership
  BEFORE INSERT OR UPDATE ON public.product_recipe_assignments
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_assignment_variant_ownership();

-- ------------------------------------------------------------------------------
-- 7. TABLA: cost_settings (Configuración general de costos)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cost_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  default_hourly_labor_rate INTEGER NOT NULL DEFAULT 4000 CHECK (default_hourly_labor_rate >= 0),
  default_target_margin NUMERIC(5, 2) NOT NULL DEFAULT 30 CHECK (default_target_margin >= 0 AND default_target_margin < 100),
  default_waste_percentage NUMERIC(5, 2) NOT NULL DEFAULT 5 CHECK (default_waste_percentage >= 0 AND default_waste_percentage < 100),
  default_energy_cost INTEGER NOT NULL DEFAULT 0 CHECK (default_energy_cost >= 0),
  default_pricing_method VARCHAR(30) NOT NULL DEFAULT 'margin' CHECK (default_pricing_method IN ('margin', 'markup', 'multiplier')),
  default_pricing_multiplier NUMERIC(6, 2) NOT NULL DEFAULT 3 CHECK (default_pricing_multiplier > 0),
  default_rounding_rule INTEGER NOT NULL DEFAULT 500 CHECK (default_rounding_rule IN (1, 100, 500, 1000)),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS update_cost_settings_updated_at ON public.cost_settings;
CREATE TRIGGER update_cost_settings_updated_at
  BEFORE UPDATE ON public.cost_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insertar configuración inicial de referencia solo si la tabla está vacía
INSERT INTO public.cost_settings (
  default_hourly_labor_rate,
  default_target_margin,
  default_waste_percentage,
  default_energy_cost,
  default_pricing_method,
  default_pricing_multiplier,
  default_rounding_rule
)
SELECT 4000, 30, 5, 0, 'margin', 3, 500
WHERE NOT EXISTS (SELECT 1 FROM public.cost_settings);

-- ------------------------------------------------------------------------------
-- 8. SEGURIDAD: ROW LEVEL SECURITY (RLS) ESTRICTO (SOLO ADMINISTRADORES)
-- ------------------------------------------------------------------------------
ALTER TABLE public.raw_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.raw_material_price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipe_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recipe_additional_costs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_recipe_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cost_settings ENABLE ROW LEVEL SECURITY;

-- Políticas exclusivas para administradores autenticados
DROP POLICY IF EXISTS "Admins only on raw_materials" ON public.raw_materials;
CREATE POLICY "Admins only on raw_materials"
  ON public.raw_materials FOR ALL TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins only on raw_material_price_history" ON public.raw_material_price_history;
CREATE POLICY "Admins only on raw_material_price_history"
  ON public.raw_material_price_history FOR ALL TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins only on recipes" ON public.recipes;
CREATE POLICY "Admins only on recipes"
  ON public.recipes FOR ALL TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins only on recipe_ingredients" ON public.recipe_ingredients;
CREATE POLICY "Admins only on recipe_ingredients"
  ON public.recipe_ingredients FOR ALL TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins only on recipe_additional_costs" ON public.recipe_additional_costs;
CREATE POLICY "Admins only on recipe_additional_costs"
  ON public.recipe_additional_costs FOR ALL TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins only on product_recipe_assignments" ON public.product_recipe_assignments;
CREATE POLICY "Admins only on product_recipe_assignments"
  ON public.product_recipe_assignments FOR ALL TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins only on cost_settings" ON public.cost_settings;
CREATE POLICY "Admins only on cost_settings"
  ON public.cost_settings FOR ALL TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());

-- ------------------------------------------------------------------------------
-- 9. PERMISOS DCL (GRANTS EXPLÍCITOS PARA POSTGREST — CERO ACCESO A ANON)
-- ------------------------------------------------------------------------------
REVOKE ALL ON TABLE public.raw_materials FROM anon, PUBLIC;
REVOKE ALL ON TABLE public.raw_material_price_history FROM anon, PUBLIC;
REVOKE ALL ON TABLE public.recipes FROM anon, PUBLIC;
REVOKE ALL ON TABLE public.recipe_ingredients FROM anon, PUBLIC;
REVOKE ALL ON TABLE public.recipe_additional_costs FROM anon, PUBLIC;
REVOKE ALL ON TABLE public.product_recipe_assignments FROM anon, PUBLIC;
REVOKE ALL ON TABLE public.cost_settings FROM anon, PUBLIC;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.raw_materials TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.raw_material_price_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.recipes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.recipe_ingredients TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.recipe_additional_costs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.product_recipe_assignments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cost_settings TO authenticated;

GRANT ALL ON TABLE public.raw_materials TO service_role;
GRANT ALL ON TABLE public.raw_material_price_history TO service_role;
GRANT ALL ON TABLE public.recipes TO service_role;
GRANT ALL ON TABLE public.recipe_ingredients TO service_role;
GRANT ALL ON TABLE public.recipe_additional_costs TO service_role;
GRANT ALL ON TABLE public.product_recipe_assignments TO service_role;
GRANT ALL ON TABLE public.cost_settings TO service_role;

-- Restringir permisos de ejecución en funciones nuevas
REVOKE ALL ON FUNCTION public.calculate_base_unit_cost(INTEGER, NUMERIC, VARCHAR) FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.log_raw_material_price_change() FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.validate_recipe_ingredient_unit() FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.validate_assignment_variant_ownership() FROM anon, PUBLIC;

GRANT EXECUTE ON FUNCTION public.calculate_base_unit_cost(INTEGER, NUMERIC, VARCHAR) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.log_raw_material_price_change() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.validate_recipe_ingredient_unit() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.validate_assignment_variant_ownership() TO authenticated, service_role;
