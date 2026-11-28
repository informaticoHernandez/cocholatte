-- Migración Incremental: Variantes de Tamaño y Precio para Productos (product_variants)
-- Fecha: 2026-11-27
-- Descripción:
-- 1. Añade columna has_variants a la tabla products (por defecto false).
-- 2. Crea la tabla product_variants con llaves foráneas, restricciones, índices y trigger updated_at.
-- 3. Trigger para mantener sincronizado products.price con el menor precio de variantes disponibles cuando has_variants = true.
-- 4. Habilita RLS en product_variants con políticas de lectura pública y escritura exclusiva para administradores (is_admin()).
-- 5. Otorga explícitamente los permisos GRANT necesarios para roles anon y authenticated.

-- 1. Agregar campo has_variants a la tabla products
ALTER TABLE products 
  ADD COLUMN IF NOT EXISTS has_variants BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_products_has_variants ON products(has_variants);

-- 2. Crear tabla product_variants
CREATE TABLE IF NOT EXISTS product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  price INTEGER NOT NULL CHECK (price > 0),
  availability VARCHAR(20) NOT NULL DEFAULT 'available' CHECK (availability IN ('available', 'made_to_order', 'sold_out')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Restricción de nombres únicos por producto (normalizado: minúsculas y sin espacios laterales)
CREATE UNIQUE INDEX IF NOT EXISTS idx_product_variants_unique_name 
  ON product_variants(product_id, LOWER(TRIM(name)));

-- Índices de consulta rápida
CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_is_active ON product_variants(is_active);
CREATE INDEX IF NOT EXISTS idx_product_variants_sort_order ON product_variants(sort_order);

-- 3. Trigger de updated_at para product_variants
CREATE TRIGGER update_product_variants_updated_at
  BEFORE UPDATE ON product_variants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 4. Función y Trigger para mantener sincronizado products.price con el menor precio de variante disponible
CREATE OR REPLACE FUNCTION sync_product_price_from_variants()
RETURNS TRIGGER AS $$
DECLARE
  target_product_id UUID;
  min_variant_price INTEGER;
BEGIN
  IF TG_OP = 'DELETE' THEN
    target_product_id := OLD.product_id;
  ELSE
    target_product_id := NEW.product_id;
  END IF;

  -- Solo actualizamos si el producto tiene variantes activadas
  IF EXISTS (SELECT 1 FROM products WHERE id = target_product_id AND has_variants = true) THEN
    -- Obtenemos el menor precio de variantes activas y disponibles / por encargo
    SELECT MIN(price) INTO min_variant_price
    FROM product_variants
    WHERE product_id = target_product_id
      AND is_active = true
      AND availability IN ('available', 'made_to_order');

    -- Si no hay variantes disponibles, tomamos el menor precio de cualquier variante activa
    IF min_variant_price IS NULL THEN
      SELECT MIN(price) INTO min_variant_price
      FROM product_variants
      WHERE product_id = target_product_id
        AND is_active = true;
    END IF;

    -- Si se encontró un precio, actualizar products.price
    IF min_variant_price IS NOT NULL AND min_variant_price > 0 THEN
      UPDATE products 
      SET price = min_variant_price,
          updated_at = NOW()
      WHERE id = target_product_id;
    END IF;
  END IF;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_sync_product_price_from_variants
  AFTER INSERT OR UPDATE OR DELETE ON product_variants
  FOR EACH ROW
  EXECUTE FUNCTION sync_product_price_from_variants();

-- 5. Habilitar Row Level Security (RLS) en product_variants
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;

-- Política de lectura pública:
-- Cualquier usuario puede ver variantes activas de productos activos cuyas categorías estén activas (o administradores)
CREATE POLICY "Public product variants are viewable by everyone"
  ON product_variants FOR SELECT
  USING (
    (
      is_active = true AND EXISTS (
        SELECT 1 FROM products p
        JOIN categories c ON c.id = p.category_id
        WHERE p.id = product_variants.product_id
          AND p.is_active = true
          AND c.is_active = true
      )
    )
    OR is_admin()
  );

-- Política de administración:
-- Administradores autenticados tienen acceso total para insertar, actualizar y eliminar
CREATE POLICY "Admins have full access to product variants"
  ON product_variants FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

-- 6. Concesión de privilegios (GRANTS) requeridos para PostgREST API
GRANT SELECT ON TABLE product_variants TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE product_variants TO authenticated;
GRANT ALL ON TABLE product_variants TO service_role;
