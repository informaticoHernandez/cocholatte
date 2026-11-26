-- ============================================================================
-- SCRIPT DE ACTUALIZACIÓN: Corrección de rutas de imágenes demostrativas
-- Cocholatte Repostero
--
-- Propósito:
-- Actualizar exclusivamente las rutas locales demostrativas de formato .jpg a .svg.
-- NO modifica URLs externas ni fotografías cargadas en Supabase Storage (https://...).
-- ============================================================================

-- 1. Actualizar categorías que utilicen imágenes locales de demostración
UPDATE categories
SET 
  image_path = REPLACE(image_path, '.jpg', '.svg'),
  updated_at = NOW()
WHERE 
  image_path LIKE '/images/%' 
  AND image_path LIKE '%.jpg';

-- 2. Actualizar productos que utilicen imágenes locales de demostración
UPDATE products
SET 
  image_path = REPLACE(image_path, '.jpg', '.svg'),
  updated_at = NOW()
WHERE 
  image_path LIKE '/images/%' 
  AND image_path LIKE '%.jpg';

-- 3. Actualizar secciones de contenido institucional (Hero, Nosotros, etc.)
UPDATE site_content
SET 
  image_path = REPLACE(image_path, '.jpg', '.svg'),
  updated_at = NOW()
WHERE 
  image_path LIKE '/images/%' 
  AND image_path LIKE '%.jpg';

-- 4. Actualizar configuración general y SEO
UPDATE site_settings
SET 
  seo_image_path = REPLACE(seo_image_path, '.jpg', '.svg'),
  updated_at = NOW()
WHERE 
  seo_image_path LIKE '/images/%' 
  AND seo_image_path LIKE '%.jpg';
