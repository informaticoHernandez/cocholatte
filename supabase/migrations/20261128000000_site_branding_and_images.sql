-- ==============================================================================
-- Migración incremental: Identidad visual, logos e imágenes del sitio Cocholatte
-- Fecha: 2026-11-28
-- ==============================================================================

-- 1. Agregar columnas para logo y favicon personalizados en site_settings
ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS logo_path TEXT,
ADD COLUMN IF NOT EXISTS favicon_path TEXT;

-- 2. Asegurar existencia del bucket 'site' en Supabase Storage
INSERT INTO storage.buckets (id, name, public)
VALUES ('site', 'site', true)
ON CONFLICT (id) DO NOTHING;

-- 3. Asegurar permisos DCL requeridos para la API REST (PostgREST)
-- Cuando "Grant API access to new tables automatically" está desactivado,
-- PostgREST necesita permisos explícitos sobre las tablas del esquema public.
GRANT SELECT ON TABLE public.site_settings TO anon;
GRANT SELECT, INSERT, UPDATE ON TABLE public.site_settings TO authenticated;
GRANT ALL ON TABLE public.site_settings TO service_role;

GRANT SELECT ON TABLE public.site_content TO anon;
GRANT SELECT, INSERT, UPDATE ON TABLE public.site_content TO authenticated;
GRANT ALL ON TABLE public.site_content TO service_role;

-- 4. Permisos de Storage para el bucket 'site'
GRANT USAGE ON SCHEMA storage TO anon, authenticated, service_role;
GRANT SELECT ON TABLE storage.buckets TO anon, authenticated, service_role;
GRANT SELECT ON TABLE storage.objects TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE storage.objects TO authenticated;
GRANT ALL ON TABLE storage.objects TO service_role;

-- 5. Políticas RLS para Storage en el bucket site
DROP POLICY IF EXISTS "Public site images viewable" ON storage.objects;
CREATE POLICY "Public site images viewable"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('products', 'categories', 'site'));

DROP POLICY IF EXISTS "Admins can upload site images" ON storage.objects;
CREATE POLICY "Admins can upload site images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id IN ('products', 'categories', 'site') AND is_admin());

DROP POLICY IF EXISTS "Admins can update site images" ON storage.objects;
CREATE POLICY "Admins can update site images"
  ON storage.objects FOR UPDATE
  USING (bucket_id IN ('products', 'categories', 'site') AND is_admin())
  WITH CHECK (bucket_id IN ('products', 'categories', 'site') AND is_admin());

DROP POLICY IF EXISTS "Admins can delete site images" ON storage.objects;
CREATE POLICY "Admins can delete site images"
  ON storage.objects FOR DELETE
  USING (bucket_id IN ('products', 'categories', 'site') AND is_admin());
